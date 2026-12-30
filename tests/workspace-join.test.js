import { beforeEach, expect, mock, test } from 'bun:test';

let userId, visibility, access, role, eligible;
const tx = {
  $queryRaw: async () => eligible ? [{ id: 'p' }] : [],
  projectMember: {
    createMany: async ({ data, skipDuplicates }) => {
      expect(data).toEqual([{ projectId: 'p', userId: 'assistant', role: 'ADMIN' }]);
      expect(skipDuplicates).toBe(true);
      role ??= data[0].role;
    },
    findUnique: async () => ({ role }),
  },
};
mock.module('@/lib/db', () => ({ db: {
  project: { findUnique: async () => ({ id: 'p', workspaceId: 'w', ownerId: 'owner', visibility }) },
  $transaction: async fn => fn(tx),
} }));
mock.module('@/lib/auth', () => ({
  auth: async () => ({ user: { id: userId } }),
  checkProjectAccess: async () => access,
}));
const { POST } = await import('../app/api/projects/[projectId]/join/route');
const join = async () => (await POST(new Request('https://example.org', { method: 'POST' }),
  { params: Promise.resolve({ projectId: 'p' }) })).status;

beforeEach(() => {
  userId = 'assistant';
  visibility = 'WORKSPACE';
  access = { isWorkspaceMember: true, hasAccess: true, isOwner: false };
  eligible = true;
  role = undefined;
});

test('join grants admin and retries are idempotent', async () => {
  expect(await join()).toBe(200);
  expect(role).toBe('ADMIN');
  expect(await join()).toBe(200);
});
test('existing commentator cannot elevate privileges', async () => {
  role = 'COMMENTATOR';
  expect(await join()).toBe(403);
  expect(role).toBe('COMMENTATOR');
});
test('requires login', async () => {
  userId = undefined;
  expect(await join()).toBe(401);
});
for (const mode of ['PRIVATE', 'PUBLIC', 'INVITE']) {
  test('rejects ' + mode, async () => {
    visibility = mode;
    expect(await join()).toBe(404);
    expect(role).toBeUndefined();
  });
}
for (const denial of [{ isWorkspaceMember: false }, { hasAccess: false }, { isOwner: true }]) {
  test('denies ' + JSON.stringify(denial), async () => {
    Object.assign(access, denial);
    expect(await join()).toBe(403);
    expect(role).toBeUndefined();
  });
}
test('rechecks eligibility before writing', async () => {
  eligible = false;
  expect(await join()).toBe(403);
  expect(role).toBeUndefined();
});
