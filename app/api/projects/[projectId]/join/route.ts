import { auth, checkProjectAccess } from '@/lib/auth';
import { apiErrors, successResponse } from '@/lib/api-response';
import { db } from '@/lib/db';
import { logError } from '@/lib/logger';

export async function POST(request: Request, { params }: { params: Promise<{ projectId: string }> }) {
    try {
        const userId = (await auth())?.user?.id;
        if (!userId) return apiErrors.unauthorized();
        const { projectId } = await params;
        const project = await db.project.findUnique({
            where: { id: projectId },
            select: { id: true, workspaceId: true, ownerId: true, visibility: true },
        });
        if (!project || project.visibility !== 'WORKSPACE') return apiErrors.notFound('Project');

        const access = await checkProjectAccess(project, userId, { intent: 'manage' });
        if (!access.hasAccess || !access.isWorkspaceMember || access.isOwner) {
            return apiErrors.forbidden('無法加入此專案');
        }

        return await db.$transaction(async tx => {
            // Lock both eligibility records so removal or closing enrollment cannot race a join.
            const eligible = await tx.$queryRaw<{ id: string }[]>`
                SELECT p.id FROM projects p JOIN workspace_members m ON m."workspaceId" = p."workspaceId"
                WHERE p.id = ${projectId} AND p."workspaceId" = ${project.workspaceId}
                  AND p.visibility = 'WORKSPACE' AND p."ownerId" <> ${userId} AND m."userId" = ${userId}
                FOR SHARE OF p, m`;
            if (!eligible.length) return apiErrors.forbidden('無法加入此專案');
            // Never overwrite a role explicitly assigned to an existing member.
            await tx.projectMember.createMany({
                data: [{ projectId, userId, role: 'ADMIN' }],
                skipDuplicates: true,
            });
            const member = await tx.projectMember.findUnique({
                where: { projectId_userId: { projectId, userId } },
                select: { role: true },
            });
            if (member?.role !== 'ADMIN') return apiErrors.forbidden('請聯絡專案管理員調整權限');
            return successResponse(member);
        });
    } catch (error) {
        logError('Error joining project:', error);
        return apiErrors.internalError('無法加入專案');
    }
}
