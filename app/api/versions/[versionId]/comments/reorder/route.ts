import { NextRequest, NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { db } from '@/lib/db';
import { auth, computeProjectAccess, projectAccessInclude } from '@/lib/auth';
import { validateShareLinkAccess } from '@/lib/share-links';
import { getShareSessionFromRequest } from '@/lib/share-session';
import { rateLimit } from '@/lib/rate-limit';

type RouteParams = { params: Promise<{ versionId: string }> };

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const limited = await rateLimit(request, 'comment');
    if (limited) return limited;

    const { versionId } = await params;
    const session = await auth();
    const userId = session?.user?.id;
    const version = await db.videoVersion.findUnique({
      where: { id: versionId },
      include: { video: { include: { project: { include: projectAccessInclude(userId) } } } },
    });
    if (!version) return NextResponse.json({ error: 'Version not found' }, { status: 404 });

    const access = computeProjectAccess(version.video.project, userId);
    const share = getShareSessionFromRequest(request, version.video.id);
    const shareAccess = share
      ? await validateShareLinkAccess({
          token: share.token,
          projectId: version.video.project.id,
          videoId: version.video.id,
          requiredPermission: 'COMMENT',
          passwordVerified: share.passwordVerified,
        })
      : null;
    if (!access.hasAccess && !(shareAccess?.canComment && (userId || shareAccess.allowGuests))) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    const body = await request.json();
    const { commentId, targetId } = body;
    if (typeof commentId !== 'string' || typeof targetId !== 'string' ||
        !commentId || !targetId || commentId.length > 200 || targetId.length > 200) {
      return NextResponse.json({ error: 'Invalid comment IDs' }, { status: 400 });
    }

    const result = await db.$transaction(async (tx) => {
      // Serialize reorder operations for this version.
      await tx.$queryRaw`SELECT id FROM video_versions WHERE id = ${versionId} FOR UPDATE`;
      const comments = await tx.comment.findMany({
        where: { versionId, parentId: null },
        select: { id: true },
        orderBy: [{ sortOrder: { sort: 'asc', nulls: 'last' } }, { timestamp: 'asc' }, { id: 'asc' }],
      });
      if (comments.length > 5000) return 'too-many' as const;
      const ids = comments.map((comment) => comment.id);
      const from = ids.indexOf(commentId);
      const to = ids.indexOf(targetId);
      if (from < 0 || to < 0) return null;
      if (from === to) return true;
      ids.splice(from, 1);
      ids.splice(to, 0, commentId);
      const values = Prisma.join(ids.map((id, index) => Prisma.sql`(${id}::text, ${index}::integer)`));
      await tx.$executeRaw`
        UPDATE comments AS c
        SET "sortOrder" = v.position, "updatedAt" = NOW()
        FROM (VALUES ${values}) AS v(id, position)
        WHERE c.id = v.id AND c."versionId" = ${versionId} AND c."sortOrder" IS DISTINCT FROM v.position
      `;
      return true;
    });
    if (result === 'too-many') return NextResponse.json({ error: 'Too many comments' }, { status: 400 });
    if (!result) return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Unable to reorder comments' }, { status: 500 });
  }
}
