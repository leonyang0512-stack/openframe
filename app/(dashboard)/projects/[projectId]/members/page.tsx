import { MembersManagementPage } from '@/components/members-management-page';
import { requireProjectAccessOrRedirect } from '@/lib/route-access';

interface ProjectMembersPageProps {
  params: Promise<{ projectId: string }>;
}

export default async function ProjectMembersPage({ params }: ProjectMembersPageProps) {
  const { projectId } = await params;

  await requireProjectAccessOrRedirect({
    projectId,
    intent: 'manage',
  });

  return (
    <MembersManagementPage
      apiBasePath={`/api/projects/${projectId}`}
      backHref={`/projects/${projectId}`}
      backLabel="返回專案"
      title="專案成員"
      subtitle="管理可以存取此專案的人員。管理員可以管理設定與刪除內容；留言者只能檢視內容並留下留言。"
      membersDescription={
        <>
          <strong>管理員</strong>：可以管理專案設定、成員及刪除內容。{' '}
          <strong>留言者</strong>：只能檢視內容和留言。
        </>
      }
    />
  );
}
