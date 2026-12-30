import { test, expect, mock } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';

mock.module('next/navigation', () => ({
  useRouter: () => ({}),
  useSearchParams: () => new URLSearchParams(),
}));
mock.module('@/components/video-drag-drop-uploader', () => ({ VideoDragDropUploader: () => null }));
mock.module('@/components/video-card', () => ({ VideoCard: () => null }));
const { ProjectContentClient } = await import('../app/(dashboard)/projects/[projectId]/project-content-client');

function render(workspaceRole, role, canEdit = false, visibility = 'WORKSPACE') {
  return renderToStaticMarkup(<ProjectContentClient projectId="p" videos={[]} totalPages={1}
    currentPage={1} workspaceRole={workspaceRole} canEdit={canEdit} isOwner={false}
    project={{ name: 'Test', visibility, members: role ? [{ role }] : [] }} />);
}

test('workspace member can join from the project toolbar', () => {
  expect(render('COMMENTATOR', null)).toContain('加入專案並新增影片');
});
test('admin can add directly', () => {
  expect(render('COMMENTATOR', 'ADMIN', true)).toContain('/projects/p/videos/new');
});
test('commentator sees instructions without elevation', () => {
  const html = render('COMMENTATOR', 'COMMENTATOR');
  expect(html).toContain('你目前是留言者');
  expect(html).not.toContain('加入專案並新增影片');
});
test('no join shortcut outside the workspace or on invite-only projects', () => {
  expect(render(null, null)).not.toContain('加入專案並新增影片');
  expect(render('COMMENTATOR', null, false, 'INVITE')).not.toContain('加入專案並新增影片');
});
