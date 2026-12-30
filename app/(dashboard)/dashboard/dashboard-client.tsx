'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ProjectFilter } from './project-filter';
import { VideoDragDropUploader } from '@/components/video-drag-drop-uploader';

interface SerializedProject {
  id: string;
  name: string;
  description: string | null;
  visibility: string;
  updatedAt: string;
  workspaceId: string | null;
  workspaceName: string | null;
  memberCount: number;
  videoCount: number;
}

interface DashboardClientProps {
  joinable: { id: string; name: string; workspace: { name: string } }[];
  serializedProjects: SerializedProject[];
  workspaces: { id: string; name: string }[];
  totalPages: number;
  canCreateProjects: boolean;
  canUploadVideos: boolean;
  bunnyUploadsEnabled: boolean;
}

export function DashboardClient({
  joinable,
  serializedProjects,
  workspaces,
  totalPages,
  canCreateProjects,
  canUploadVideos,
  bunnyUploadsEnabled,
}: DashboardClientProps) {
  const router = useRouter();
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');

  async function join(id: string) {
    setPending(id);
    setError('');
    try {
      const response = await fetch(`/api/projects/${id}/join`, { method: 'POST' });
      if (!response.ok || response.redirected) throw new Error();
      router.refresh();
      router.push(`/projects/${id}`);
    } catch {
      setError('無法加入專案，請重新整理後確認權限並重試。');
    } finally {
      setPending('');
    }
  }

  return (
    <div className="px-6 lg:px-8 py-8 w-full">
      <VideoDragDropUploader canUpload={canUploadVideos && bunnyUploadsEnabled} />
      {joinable.length > 0 && (
        <section className="mb-8 border p-5">
          <h2 className="text-lg font-semibold">可加入的專案</h2>
          <p className="text-sm text-muted-foreground mb-3">加入後，你將成為專案管理員，可管理影片、成員與專案設定。</p>
          {joinable.map(project => (
            <div key={project.id} className="flex items-center justify-between gap-4 border-t py-3">
              <div className="min-w-0 break-words">
                <p className="text-sm text-muted-foreground">{project.workspace.name}</p>
                {project.name}
              </div>
              <Button disabled={!!pending} onClick={() => join(project.id)}>
                {pending === project.id ? '加入中…' : '加入專案'}
              </Button>
            </div>
          ))}
          {error && <p role="alert" className="text-destructive">{error}</p>}
        </section>
      )}
      <ProjectFilter
        projects={serializedProjects}
        workspaces={workspaces}
        totalPages={totalPages}
        canCreateProjects={canCreateProjects}
      />
    </div>
  );
}
