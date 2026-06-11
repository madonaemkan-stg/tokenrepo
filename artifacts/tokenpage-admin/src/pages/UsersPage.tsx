import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/lib/api-client';
import { useLocation, useSearch } from 'wouter';
import { DataTable } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PaginationControls } from '@/components/shared/Pagination';
import { CopyButton } from '@/components/shared/CopyButton';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { formatRelative } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, MoreVertical, Eye, Ban, CheckCircle, Clock, ShieldX, KeyRound, Activity, Copy } from 'lucide-react';
import { toast } from 'sonner';

export default function UsersPage() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(useSearch());
  const queryClient = useQueryClient();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');
  const [offset, setOffset] = useState(Number(searchParams.get('offset')) || 0);
  const limit = 50;

  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    userId: number | null;
    action: 'suspend' | 'activate' | 'revoke' | null;
    title: string;
    description: string;
  }>({ open: false, userId: null, action: null, title: '', description: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'users', { search, status, offset, limit }],
    queryFn: ({ signal }) => adminApi.listUsers({ 
      search: search || undefined, 
      status: status !== 'all' ? status : undefined, 
      limit, 
      offset 
    }, signal)
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number, status: string }) => adminApi.updateUser(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success('User status updated');
    },
    onError: (err: any) => toast.error(err.message || 'Failed to update user status')
  });

  const revokeTokensMutation = useMutation({
    mutationFn: (id: number) => adminApi.revokeRefreshTokens(id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'users'] });
      toast.success(`Revoked ${data.revokedCount} active tokens`);
    },
    onError: (err: any) => toast.error(err.message || 'Failed to revoke tokens')
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setOffset(0);
    updateUrl(search, status, 0);
  };

  const handleStatusChange = (newStatus: string) => {
    setStatus(newStatus);
    setOffset(0);
    updateUrl(search, newStatus, 0);
  };

  const handlePageChange = (newOffset: number) => {
    setOffset(newOffset);
    updateUrl(search, status, newOffset);
  };

  const updateUrl = (qSearch: string, qStatus: string, qOffset: number) => {
    const params = new URLSearchParams();
    if (qSearch) params.set('search', qSearch);
    if (qStatus !== 'all') params.set('status', qStatus);
    if (qOffset > 0) params.set('offset', qOffset.toString());
    setLocation(`/users?${params.toString()}`, { replace: true });
  };

  const executeAction = () => {
    const { userId, action } = confirmDialog;
    if (!userId || !action) return;

    if (action === 'suspend') updateStatusMutation.mutate({ id: userId, status: 'suspended' });
    else if (action === 'activate') updateStatusMutation.mutate({ id: userId, status: 'active' });
    else if (action === 'revoke') revokeTokensMutation.mutate(userId);

    setConfirmDialog({ ...confirmDialog, open: false });
  };

  const columns = [
    {
      header: "User",
      className: "w-[300px]",
      cell: (user: any) => (
        <div className="flex flex-col">
          <span className="font-medium text-foreground">{user.display_name || 'No Name'}</span>
          <div className="flex items-center text-xs text-muted-foreground mt-1">
            <span className="truncate max-w-[200px]">{user.email}</span>
            <CopyButton value={user.email} className="ml-1 opacity-50 hover:opacity-100" />
          </div>
        </div>
      )
    },
    {
      header: "Status",
      cell: (user: any) => <StatusBadge status={user.status} />
    },
    {
      header: "Tenant",
      cell: (user: any) => (
        <div className="flex flex-col text-sm">
          <span>{user.tenant_display_name}</span>
          <span className="text-xs text-muted-foreground truncate max-w-[150px] font-mono">{user.azure_tenant_id}</span>
        </div>
      )
    },
    {
      header: "Security",
      cell: (user: any) => (
        <div className="flex gap-2 text-xs">
          <div className="flex items-center gap-1 text-muted-foreground" title="Active Refresh Tokens">
            <KeyRound className="h-3 w-3" /> {user.active_refresh_token_count}
          </div>
          <div className="flex items-center gap-1 text-muted-foreground" title="Auth Events">
            <Activity className="h-3 w-3" /> {user.auth_event_count}
          </div>
        </div>
      )
    },
    {
      header: "Last Login",
      cell: (user: any) => (
        <span className="text-sm text-muted-foreground">
          {formatRelative(user.last_login_at)}
        </span>
      )
    },
    {
      header: "",
      className: "w-[50px]",
      cell: (user: any) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setLocation(`/users/${user.id}`)}>
              <Eye className="h-4 w-4 mr-2 text-muted-foreground" /> View Profile
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {user.status !== 'active' && (
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                setConfirmDialog({
                  open: true, userId: user.id, action: 'activate',
                  title: 'Activate User', description: `Are you sure you want to activate ${user.email}? They will be able to log in again.`
                });
              }}>
                <CheckCircle className="h-4 w-4 mr-2 text-emerald-500" /> Activate
              </DropdownMenuItem>
            )}
            {user.status !== 'suspended' && (
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                setConfirmDialog({
                  open: true, userId: user.id, action: 'suspend',
                  title: 'Suspend User', description: `Are you sure you want to suspend ${user.email}? They will immediately lose access.`
                });
              }}>
                <Ban className="h-4 w-4 mr-2 text-rose-500" /> Suspend
              </DropdownMenuItem>
            )}
            {user.status !== 'pending' && (
              <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                updateStatusMutation.mutate({ id: user.id, status: 'pending' });
              }}>
                <Clock className="h-4 w-4 mr-2 text-amber-500" /> Mark Pending
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={(e) => {
              e.stopPropagation();
              navigator.clipboard.writeText(user.email);
              toast.success('Email copied');
            }}>
              <Copy className="h-4 w-4 mr-2 text-muted-foreground" /> Copy Email
            </DropdownMenuItem>
            <DropdownMenuItem onClick={(e) => {
              e.stopPropagation();
              navigator.clipboard.writeText(user.azure_tenant_id);
              toast.success('Azure Tenant ID copied');
            }}>
              <Copy className="h-4 w-4 mr-2 text-muted-foreground" /> Copy Azure Tenant ID
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={(e) => {
                e.stopPropagation();
                setConfirmDialog({
                  open: true, userId: user.id, action: 'revoke',
                  title: 'Revoke Refresh Tokens', description: `Are you sure you want to revoke all active tokens for ${user.email}? This will force a re-authentication.`
                });
              }}>
              <ShieldX className="h-4 w-4 mr-2 text-amber-500" /> Revoke Tokens
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Identity Operations</h1>
          <p className="text-muted-foreground">Manage users, statuses, and security actions.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by email or name..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="secondary">Search</Button>
        </form>
        
        <Select value={status} onValueChange={handleStatusChange}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Filter Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="suspended">Suspended</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable 
        columns={columns} 
        data={data?.users || []} 
        isLoading={isLoading} 
        onRowClick={(row) => setLocation(`/users/${row.id}`)}
      />

      <PaginationControls 
        offset={offset} 
        limit={limit} 
        total={data?.pagination?.total || 0} 
        onPageChange={handlePageChange} 
      />

      <ConfirmDialog 
        {...confirmDialog}
        onOpenChange={(open) => setConfirmDialog(prev => ({ ...prev, open }))}
        onConfirm={executeAction}
        variant={confirmDialog.action === 'activate' ? 'default' : 'destructive'}
      />
    </div>
  );
}
