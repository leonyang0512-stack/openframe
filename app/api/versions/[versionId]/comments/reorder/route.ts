import { NextRequest, NextResponse } from 'next/server';
import { logError } from '@/lib/logger';
import { db } from '@/lib/db';
import { auth, computeProjectAccess, projectAccessInclude } from '@/lib/auth';
import { validateShareLinkAccess } from '@/lib/share-links';
import { getShareSessionFromRequest } from '@/lib/share-session';
import { rateLimit } from '@/lib/rate-limit';

type RouteParams = { params: Promise<{ versionId: string }> };

export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const limited = await rateLimit(request, 'comment-reorder', { windowMs: 60_000, maxRequests: 60 });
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

    const reorder = () => db.$transaction(async (tx) => {
      const comments = await tx.comment.findMany({
        where: { versionId, parentId: null },
        select: { id: true, sortOrder: true },
        orderBy: [{ sortOrder: { sort: 'asc', nulls: 'last' } }, { createdAt: 'asc' }, { id: 'asc' }],
      });
      if (comments.length > 5000) return 'too-many' as const;
      const ids = comments.map((comment) => comment.id);
      const from = ids.indexOf(commentId);
      const to = ids.indexOf(targetId);
      if (from < 0 || to < 0) return null;
      if (from !== to) {
        ids.splice(from, 1);
        ids.splice(to, 0, commentId);
        const previous = new Map(comments.map((comment) => [comment.id, comment.sortOrder]));
        const changes = ids.flatMap((id, sortOrder) =>
          previous.get(id) === sortOrder ? [] : [{ id, sortOrder }]
        );
        for (let offset = 0; offset < changes.length; offset += 100) {
          await Promise.all(changes.slice(offset, offset + 100).map(({ id, sortOrder }) =>
            tx.comment.update({ where: { id }, data: { sortOrder } })
          ));
        }
      }
      return ids;
    }, { isolationLevel: 'Serializable', maxWait: 10_000, timeout: 60_000 });

    let result: Awaited<ReturnType<typeof reorder>>;
    for (let attempt = 0; ; attempt++) {
      try {
        result = await reorder();
        break;
      } catch (error) {
        if (attempt < 2 && typeof error === 'object' && error !== null &&
            'code' in error && error.code === 'P2034') continue;
        throw error;
      }
    }
    if (result === 'too-many') return NextResponse.json({ error: 'Too many comments' }, { status: 400 });
    if (!result) return NextResponse.json({ error: 'Comment not found' }, { status: 404 });
    return NextResponse.json({ success: true, order: result });
  } catch (error) {
    logError('Unable to reorder comments:', error);
    return NextResponse.json({ error: 'Unable to reorder comments' }, { status: 500 });
  }
}
