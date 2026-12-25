import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth, checkProjectAccess } from '@/lib/auth';
import { validateShareLinkAccess } from '@/lib/share-links';
import { getShareSessionFromRequest } from '@/lib/share-session';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteParams = { params: Promise<{ versionId: string }> };
const FILE_ID = /^[a-zA-Z0-9_-]{10,}$/;

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { versionId } = await params;
    const session = await auth();
    const version = await db.videoVersion.findUnique({
      where: { id: versionId },
      include: { video: { include: { project: true } } },
    });
    if (!version || version.providerId !== 'google-drive' || !FILE_ID.test(version.videoId)) {
      return new NextResponse(null, { status: 404 });
    }

    const access = await checkProjectAccess(version.video.project, session?.user?.id);
    const shareSession = getShareSessionFromRequest(request, version.video.id);
    const shareAccess = shareSession
      ? await validateShareLinkAccess({
          token: shareSession.token,
          projectId: version.video.projectId,
          videoId: version.video.id,
          requiredPermission: 'VIEW',
          passwordVerified: shareSession.passwordVerified,
        })
      : { hasAccess: false };
    if (!access.hasAccess && !shareAccess.hasAccess) {
      return new NextResponse(null, { status: 403 });
    }

    const range = request.headers.get('range');
    if (range && !/^bytes=(?:[0-9]+-[0-9]*|-[0-9]+)$/.test(range)) {
      return new NextResponse(null, { status: 416 });
    }
    const query = new URLSearchParams({
      id: version.videoId,
      export: 'download',
      confirm: 't',
    });
    try {
      const resourceKey = new URL(version.originalUrl).searchParams.get('resourcekey');
      if (resourceKey && resourceKey.length <= 512) query.set('resourcekey', resourceKey);
    } catch {
      // The stored URL need not contain a resource key.
    }

    const upstream = await fetch('https://drive.usercontent.google.com/download?' + query.toString(), {
      headers: { 'Accept-Encoding': 'identity', ...(range ? { Range: range } : {}) },
      cache: 'no-store',
      signal: request.signal,
      redirect: 'follow',
    });
    if (upstream.status === 416) {
      const headers = new Headers();
      const contentRange = upstream.headers.get('content-range');
      if (contentRange) headers.set('Content-Range', contentRange);
      await upstream.body?.cancel();
      return new NextResponse(null, { status: 416, headers });
    }
    const contentType = (upstream.headers.get('content-type') || '').split(';')[0].toLowerCase();
    if (!upstream.ok || !upstream.body || !contentType.startsWith('video/') ||
        (range && upstream.status !== 206)) {
      await upstream.body?.cancel();
      return NextResponse.json({ error: 'Google Drive video stream unavailable' }, { status: 502 });
    }

    const headers = new Headers({
      'Content-Type': contentType,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    });
    for (const name of ['content-length', 'content-range']) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new NextResponse(upstream.body, { status: upstream.status, headers });
  } catch {
    return NextResponse.json({ error: 'Google Drive video stream unavailable' }, { status: 502 });
  }
}
