import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api-client';
import { useLocation } from 'wouter';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { CopyButton } from '@/components/shared/CopyButton';
import { JsonViewer } from '@/components/shared/JsonViewer';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { formatDate, formatRelative } from '@/lib/format';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  ArrowLeft, ShieldAlert, CheckCircle, Ban, Mail, Building2, KeyRound, 
  Activity, Clock, MonitorSmartphone, Globe 
} from 'lucide-react';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function UserDetailPage({ params }: { params: { userId: string } }) {
  const userId = parseInt(params.userId, 10);
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    action: 'suspend' | 'activate' | 'revoke' | null;
    title: string;
    description: string;
  }>({ open: false, action: null, title: '', description: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'user', userId],
    queryFn: () => adminApi.getUser(userId),
    enabled: !!userId && !isNaN(userId)
  });

  const updateStatusMutation = useMutation({
    mutationFn: (status: string) => adminApi.updateUser(userId, { status }),
    onSuccess: (res) => {
      queryClient.setQueryData(['admin', 'user', userId], (old: any) => old ? { ...old, user: { ...old.user, status: res.user.status } } : old);
      toast.success(`User marked as ${res.user.status}`);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update user status')
  });

  const revokeTokensMutation = useMutation({
    mutationFn: () => adminApi.revokeRefreshTokens(userId),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'user', userId] });
      toast.success(`Revoked ${res.revokedCount} tokens`);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to revoke tokens')
  });

  const executeAction = () => {
    const { action } = confirmDialog;
    if (action === 'suspend') updateStatusMutation.mutate('suspended');
    else if (action === 'activate') updateStatusMutation.mutate('active');
    else if (action === 'revoke') revokeTokensMutation.mutate();
    setConfirmDialog({ ...confirmDialog, open: false });
  };

  if (isNaN(userId)) return <div>Invalid user ID</div>;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-32" />
        <Card><CardContent className="h-40 p-6"><Skeleton className="h-full w-full" /></CardContent></Card>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  if (!data?.user) return <div>User not found</div>;

  const { user, identities, refreshTokens, authEvents } = data;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <Button variant="ghost" className="pl-0 text-muted-foreground hover:text-foreground" onClick={() => setLocation('/users')}>
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to Users
      </Button>

      {/* Header Profile Card */}
      <Card className="border-t-4" style={{ borderTopColor: user.status === 'active' ? 'hsl(var(--chart-3))' : user.status === 'suspended' ? 'hsl(var(--destructive))' : 'hsl(var(--chart-4))' }}>
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div className="flex items-start gap-4">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
                {(user.display_name || user.email).charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">{user.display_name || 'No Name'}</h1>
                <div className="flex items-center gap-2 mt-1 text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <span>{user.email}</span>
                  <CopyButton value={user.email} size="sm" />
                </div>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <StatusBadge status={user.status} />
                  <span className="text-muted-foreground text-sm">Tenant: {user.tenant_display_name}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">Manage Status</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {user.status !== 'active' && (
                    <DropdownMenuItem onClick={() => setConfirmDialog({ open: true, action: 'activate', title: 'Activate User', description: 'Allow this user to log in again.' })}>
                      <CheckCircle className="h-4 w-4 mr-2 text-emerald-500" /> Mark Active
                    </DropdownMenuItem>
                  )}
                  {user.status !== 'suspended' && (
                    <DropdownMenuItem onClick={() => setConfirmDialog({ open: true, action: 'suspend', title: 'Suspend User', description: 'Instantly block access.' })}>
                      <Ban className="h-4 w-4 mr-2 text-rose-500" /> Suspend User
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <Button variant="destructive" onClick={() => setConfirmDialog({ open: true, action: 'revoke', title: 'Revoke All Tokens', description: 'This will invalidate all current sessions.' })}>
                <ShieldAlert className="h-4 w-4 mr-2" /> Revoke Tokens
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Entra ID Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center"><Globe className="h-5 w-5 mr-2 text-muted-foreground" /> Microsoft Identity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {identities.map(id => (
              <div key={id.id} className="space-y-3 bg-muted/20 p-4 rounded-lg border border-border">
                <div className="flex justify-between items-center text-sm border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Provider</span>
                  <span className="font-mono">{id.provider}</span>
                </div>
                <div className="flex justify-between items-center text-sm border-b border-border/50 pb-2">
                  <span className="text-muted-foreground">Azure Tenant ID</span>
                  <div className="flex items-center">
                    <span className="font-mono text-xs">{id.provider_tenant_id}</span>
                    <CopyButton value={id.provider_tenant_id} className="ml-2" />
                  </div>
                </div>
                <div className="flex justify-between items-center text-sm pb-1">
                  <span className="text-muted-foreground">Provider Subject</span>
                  <div className="flex items-center">
                    <span className="font-mono text-xs">{id.provider_subject}</span>
                    <CopyButton value={id.provider_subject} className="ml-2" />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Tenant Reference */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center"><Building2 className="h-5 w-5 mr-2 text-muted-foreground" /> Tenant Assignment</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Name</span>
                <span className="font-medium">{user.tenant_name}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={user.tenant_status} type="tenant" />
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-muted-foreground">Azure Tenant ID</span>
                <span className="font-mono text-xs text-muted-foreground">{user.azure_tenant_id}</span>
              </div>
            </div>
            <Button variant="secondary" className="w-full mt-4" onClick={() => setLocation(`/tenants?search=${user.azure_tenant_id}`)}>
              View Tenant Details
            </Button>
          </CardContent>
        </Card>

        {/* Tokens */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg flex items-center"><KeyRound className="h-5 w-5 mr-2 text-muted-foreground" /> Refresh Tokens</CardTitle>
            <CardDescription>Security metadata for active and revoked sessions.</CardDescription>
          </CardHeader>
          <CardContent>
            {refreshTokens.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No refresh tokens found.</p>
            ) : (
              <div className="rounded-md border overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-muted/50 text-muted-foreground font-medium border-b">
                    <tr>
                      <th className="px-4 py-2">ID</th>
                      <th className="px-4 py-2">Status</th>
                      <th className="px-4 py-2">Created</th>
                      <th className="px-4 py-2">Expires</th>
                      <th className="px-4 py-2">Rotated From</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {refreshTokens.map(t => (
                      <tr key={t.id}>
                        <td className="px-4 py-2 font-mono text-xs">{t.id}</td>
                        <td className="px-4 py-2">
                          {t.revoked_at ? (
                            <Badge variant="destructive" className="bg-rose-500/10 text-rose-500 hover:bg-rose-500/10 border-transparent text-[10px]">Revoked</Badge>
                          ) : t.active ? (
                            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/10 text-[10px]">Active</Badge>
                          ) : (
                            <Badge variant="secondary" className="text-[10px]">Expired</Badge>
                          )}
                        </td>
                        <td className="px-4 py-2 text-xs text-muted-foreground">{formatDate(t.created_at)}</td>
                        <td className="px-4 py-2 text-xs text-muted-foreground">{formatDate(t.expires_at)}</td>
                        <td className="px-4 py-2 font-mono text-xs text-muted-foreground">{t.rotated_from_token_id || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Timeline */}
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg flex items-center"><Activity className="h-5 w-5 mr-2 text-muted-foreground" /> Auth Timeline</CardTitle>
            </div>
            <Button variant="link" size="sm" onClick={() => setLocation(`/auth-events?userId=${userId}`)}>
              View Full Log
            </Button>
          </CardHeader>
          <CardContent>
            {authEvents.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No auth events recorded.</p>
            ) : (
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:ml-[8.5rem] md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                {authEvents.map((event, i) => (
                  <div key={event.id} className="relative flex items-start justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-background bg-muted text-muted-foreground shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow">
                      {event.event_type.includes('login') ? <Clock className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
                    </div>
                    
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-lg border border-border bg-card shadow-sm">
                      <div className="flex justify-between items-center mb-2">
                        <StatusBadge status={event.event_type} type="event" />
                        <span className="text-xs text-muted-foreground font-medium">{formatRelative(event.created_at)}</span>
                      </div>
                      
                      <div className="text-sm text-muted-foreground mb-3 flex items-center gap-2">
                        <MonitorSmartphone className="h-3 w-3" />
                        <span className="truncate" title={event.user_agent || ''}>{event.user_agent?.split('(')[0] || 'Unknown Client'}</span>
                        <span className="mx-1">•</span>
                        <span className="font-mono text-xs">{event.ip_address}</span>
                      </div>

                      <JsonViewer data={event.metadata} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog 
        {...confirmDialog}
        onOpenChange={(open) => setConfirmDialog(prev => ({ ...prev, open }))}
        onConfirm={executeAction}
        variant={confirmDialog.action === 'activate' ? 'default' : 'destructive'}
      />
    </div>
  );
}

// Inline badge for this file only
function Badge({ children, variant = "default", className }: { children: React.ReactNode, variant?: string, className?: string }) {
  return <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold transition-colors ${className}`}>{children}</span>;
}
