'use client';

import { ReactNode, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Clock3,
  Copy,
  Crown,
  Loader2,
  MailX,
  MessageSquare,
  Plus,
  Shield,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Member {
  id: string;
  role: 'ADMIN' | 'COMMENTATOR';
  userId: string;
  user: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
  };
}

interface Owner {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
}

interface PendingInvitation {
  id: string;
  email: string;
  role: 'ADMIN' | 'COMMENTATOR';
  createdAt: string;
  expiresAt: string;
  invitationUrl: string;
  invitedBy: {
    id: string;
    name: string | null;
    email: string | null;
  };
}

interface MembersManagementPageProps {
  apiBasePath: string;
  backHref: string;
  backLabel: string;
  title: string;
  subtitle: string;
  membersDescription: ReactNode;
}

export function MembersManagementPage({
  apiBasePath,
  backHref,
  backLabel,
  title,
  subtitle,
  membersDescription,
}: MembersManagementPageProps) {
  const router = useRouter();

  const [members, setMembers] = useState<Member[]>([]);
  const [owner, setOwner] = useState<Owner | null>(null);
  const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'ADMIN' | 'COMMENTATOR'>('COMMENTATOR');
  const [isInviting, setIsInviting] = useState(false);
  const [cancelingInvitationId, setCancelingInvitationId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [invitationUrl, setInvitationUrl] = useState('');
  const [copiedInvitationId, setCopiedInvitationId] = useState<string | null>(null);

  const fetchMembers = useCallback(async () => {
    try {
      const res = await fetch(`${apiBasePath}/members`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        if (res.status === 401) {
          router.push('/login');
          return;
        }
        if (res.status === 403) {
          router.push('/dashboard');
          return;
        }
        return;
      }
      const data = await res.json();
      setMembers(data.data.members);
      setOwner(data.data.owner);
      setPendingInvitations(data.data.pendingInvitations || []);
    } catch {
      setError('無法載入成員資料');
    } finally {
      setIsLoading(false);
    }
  }, [apiBasePath, router]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void fetchMembers();
    }, 5000);

    return () => window.clearInterval(interval);
  }, [fetchMembers]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsInviting(true);
    setError('');
    setSuccess('');
    setInvitationUrl('');

    try {
      const res = await fetch(`${apiBasePath}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || '邀請成員失敗');
        return;
      }

      setInvitationUrl(data.data.invitationUrl);
      setSuccess(`已為 ${inviteEmail} 建立邀請連結。請用 LINE 或其他方式傳給對方。`);
      setInviteEmail('');
      fetchMembers();
    } catch {
      setError('發生錯誤，請稍後再試');
    } finally {
      setIsInviting(false);
    }
  };

  const copyInvitationLink = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedInvitationId(id);
      window.setTimeout(() => setCopiedInvitationId(null), 2000);
    } catch {
      setError('無法自動複製連結，請檢查瀏覽器剪貼簿權限。');
    }
  };

  const handleRoleChange = async (memberId: string, newRole: string) => {
    try {
      const res = await fetch(`${apiBasePath}/members/${memberId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || '更新成員身分失敗');
        return;
      }

      fetchMembers();
    } catch {
      setError('更新成員身分失敗');
    }
  };

  const handleRemove = async (memberId: string) => {
    if (!confirm('確定要移除此成員嗎？')) return;

    try {
      const res = await fetch(`${apiBasePath}/members/${memberId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || '移除成員失敗');
        return;
      }

      fetchMembers();
    } catch {
      setError('移除成員失敗');
    }
  };

  const handleCancelInvitation = async (invitationId: string) => {
    setCancelingInvitationId(invitationId);
    setError('');
    setSuccess('');

    try {
      const res = await fetch(`${apiBasePath}/members/invitations/${invitationId}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || '取消邀請失敗');
        return;
      }

      setSuccess('已取消邀請');
      fetchMembers();
    } catch {
      setError('取消邀請失敗');
    } finally {
      setCancelingInvitationId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="px-6 lg:px-8 py-8 w-full max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          href={backHref}
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          {backLabel}
        </Link>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground mt-1">{subtitle}</p>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5" />
            建立邀請連結
          </CardTitle>
          <CardDescription>
            輸入小編註冊或登入會使用的電子郵件，建立專屬邀請連結。系統不會寄信，請複製連結後自行傳給對方。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleInvite} className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="w-full sm:flex-1">
              <Label htmlFor="email" className="mb-2 block">電子郵件</Label>
              <Input
                id="email"
                type="email"
                placeholder="colleague@example.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                required
                disabled={isInviting}
              />
            </div>
            <div className="w-full sm:w-40">
              <Label className="mb-2 block">成員身分</Label>
              <Select value={inviteRole} onValueChange={(v) => setInviteRole(v as 'ADMIN' | 'COMMENTATOR')}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ADMIN">管理員</SelectItem>
                  <SelectItem value="COMMENTATOR">留言者</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={isInviting} className="w-full sm:w-auto">
              {isInviting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <Plus className="h-4 w-4 mr-1" />
                  建立連結
                </>
              )}
            </Button>
          </form>

          {error && (
            <div className="mt-3 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}
          {success && (
            <div className="mt-3 rounded-md bg-green-500/10 p-3 text-sm text-green-700 dark:text-green-400">
              {success}
              {invitationUrl && (
                <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Input readOnly value={invitationUrl} aria-label="邀請連結" />
                  <Button type="button" variant="outline" onClick={() => copyInvitationLink(invitationUrl, 'new')}>
                    <Copy className="mr-2 h-4 w-4" />
                    {copiedInvitationId === 'new' ? '已複製' : '複製邀請連結'}
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>目前成員</CardTitle>
          <CardDescription>{membersDescription}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {owner && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-0 p-3 rounded-lg bg-accent/30">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={owner.image ?? undefined} />
                  <AvatarFallback>{owner.name?.charAt(0).toUpperCase() ?? 'U'}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{owner.name || '未命名'}</p>
                  <p className="text-xs text-muted-foreground">{owner.email}</p>
                </div>
              </div>
              <Badge variant="default" className="flex items-center gap-1">
                <Crown className="h-3 w-3" />
                擁有者
              </Badge>
            </div>
          )}

          {members.map((member) => (
            <div key={member.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-0 p-3 rounded-lg border">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={member.user.image ?? undefined} />
                  <AvatarFallback>{member.user.name?.charAt(0).toUpperCase() ?? 'U'}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{member.user.name || '未命名'}</p>
                  <p className="text-xs text-muted-foreground">{member.user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Select
                  value={member.role}
                  onValueChange={(v) => handleRoleChange(member.id, v)}
                >
                  <SelectTrigger className="w-full sm:w-36 h-8">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ADMIN">
                      <span className="flex items-center gap-1.5">
                        <Shield className="h-3.5 w-3.5" />
                        管理員
                      </span>
                    </SelectItem>
                    <SelectItem value="COMMENTATOR">
                      <span className="flex items-center gap-1.5">
                        <MessageSquare className="h-3.5 w-3.5" />
                        留言者
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => handleRemove(member.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}

          {members.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              目前還沒有其他成員，請在上方邀請。
            </p>
          )}
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock3 className="h-5 w-5" />
            尚未接受的邀請
          </CardTitle>
          <CardDescription>
            將邀請連結傳給對方；對方需使用這個電子郵件註冊或登入後才能加入。
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {pendingInvitations.map((invitation) => (
            <div key={invitation.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-3 rounded-lg border">
              <div>
                <p className="text-sm font-medium">{invitation.email}</p>
                <p className="text-xs text-muted-foreground">
                  {invitation.role === 'ADMIN' ? '管理員' : '留言者'} · 邀請人：{invitation.invitedBy.name || invitation.invitedBy.email || '未知'}
                </p>
                <p className="text-xs text-muted-foreground">
                  到期時間：{new Date(invitation.expiresAt).toLocaleString('zh-TW')}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyInvitationLink(invitation.invitationUrl, invitation.id)}
              >
                <Copy className="h-4 w-4 mr-2" />
                {copiedInvitationId === invitation.id ? '已複製' : '複製邀請連結'}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleCancelInvitation(invitation.id)}
                disabled={cancelingInvitationId === invitation.id}
              >
                {cancelingInvitationId === invitation.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <><MailX className="h-4 w-4 mr-2" />取消邀請</>}
              </Button>
            </div>
          ))}

          {pendingInvitations.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              目前沒有待接受的邀請。
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
