import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/lib/api-client';
import { useLocation, useSearch } from 'wouter';
import { DataTable } from '@/components/shared/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { PaginationControls } from '@/components/shared/Pagination';
import { CopyButton } from '@/components/shared/CopyButton';
import { JsonViewer } from '@/components/shared/JsonViewer';
import { formatRelative, formatDate } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Search, MonitorSmartphone, ArrowRight } from 'lucide-react';

export default function AuthEventsPage() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(useSearch());

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [eventType, setEventType] = useState(searchParams.get('eventType') || 'all');
  const [tenantId, setTenantId] = useState(searchParams.get('tenantId') || '');
  const [userId, setUserId] = useState(searchParams.get('userId') || '');
  const [offset, setOffset] = useState(Number(searchParams.get('offset')) || 0);
  const limit = 50;

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'events', { search, eventType, tenantId, userId, offset, limit }],
    queryFn: ({ signal }) => adminApi.listAuthEvents({ 
      search: search || undefined, 
      eventType: eventType !== 'all' ? eventType : undefined, 
      tenantId: tenantId ? parseInt(tenantId) : undefined,
      userId: userId ? parseInt(userId) : undefined,
      limit, 
      offset 
    }, signal)
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setOffset(0);
    updateUrl(search, eventType, tenantId, userId, 0);
  };

  const handleFilterChange = (key: string, value: string) => {
    if (key === 'eventType') setEventType(value);
    setOffset(0);
    // Timeout needed because react batches state updates
    setTimeout(() => {
      updateUrl(
        search, 
        key === 'eventType' ? value : eventType, 
        key === 'tenantId' ? value : tenantId, 
        key === 'userId' ? value : userId, 
        0
      );
    }, 0);
  };

  const handlePageChange = (newOffset: number) => {
    setOffset(newOffset);
    updateUrl(search, eventType, tenantId, userId, newOffset);
  };

  const updateUrl = (qSearch: string, qType: string, qTenant: string, qUser: string, qOffset: number) => {
    const params = new URLSearchParams();
    if (qSearch) params.set('search', qSearch);
    if (qType !== 'all') params.set('eventType', qType);
    if (qTenant) params.set('tenantId', qTenant);
    if (qUser) params.set('userId', qUser);
    if (qOffset > 0) params.set('offset', qOffset.toString());
    setLocation(`/auth-events?${params.toString()}`, { replace: true });
  };

  const columns = [
    {
      header: "Timestamp",
      className: "w-[180px]",
      cell: (event: any) => (
        <div className="flex flex-col">
          <span className="text-sm font-medium text-foreground">{formatDate(event.created_at)}</span>
          <span className="text-xs text-muted-foreground">{formatRelative(event.created_at)}</span>
        </div>
      )
    },
    {
      header: "Event",
      cell: (event: any) => <StatusBadge status={event.event_type} type="event" />
    },
    {
      header: "Identity",
      cell: (event: any) => (
        <div className="flex flex-col text-sm">
          {event.user_id ? (
            <button 
              className="text-primary hover:underline text-left font-medium"
              onClick={(e) => { e.stopPropagation(); setLocation(`/users/${event.user_id}`); }}
            >
              {event.email || event.display_name || `User ID: ${event.user_id}`}
            </button>
          ) : (
            <span className="text-muted-foreground italic">Anonymous / System</span>
          )}
          
          {event.tenant_id && (
            <span className="text-xs text-muted-foreground flex items-center mt-1">
              <ArrowRight className="h-3 w-3 mx-1" />
              {event.tenant_display_name || `Tenant ${event.tenant_id}`}
            </span>
          )}
        </div>
      )
    },
    {
      header: "Context",
      cell: (event: any) => (
        <div className="flex flex-col text-xs text-muted-foreground max-w-[200px]">
          <div className="flex items-center gap-1 font-mono mb-1">
            {event.ip_address || 'No IP'}
          </div>
          <div className="truncate" title={event.user_agent}>
            <MonitorSmartphone className="h-3 w-3 inline mr-1" />
            {event.user_agent?.split('(')[0] || 'Unknown'}
          </div>
        </div>
      )
    },
    {
      header: "Metadata",
      className: "w-[300px]",
      cell: (event: any) => <JsonViewer data={event.metadata} />
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between items-start gap-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Auth Events Log</h1>
        <p className="text-muted-foreground">Immutable audit trail of authentication attempts and token operations.</p>
      </div>

      <div className="bg-card p-4 rounded-lg border border-border space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search events, IPs, etc..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          
          <Select value={eventType} onValueChange={(v) => handleFilterChange('eventType', v)}>
            <SelectTrigger className="w-full sm:w-[200px]">
              <SelectValue placeholder="Event Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Events</SelectItem>
              <SelectItem value="login_succeeded">Login Succeeded</SelectItem>
              <SelectItem value="login_failed">Login Failed</SelectItem>
              <SelectItem value="refresh_succeeded">Refresh Succeeded</SelectItem>
              <SelectItem value="refresh_failed">Refresh Failed</SelectItem>
              <SelectItem value="tenant_denied">Tenant Denied</SelectItem>
              <SelectItem value="logout">Logout</SelectItem>
            </SelectContent>
          </Select>

          <Button type="submit" variant="secondary">Search Logs</Button>
        </form>

        <div className="flex gap-4">
           <Input 
              placeholder="Filter by Tenant ID (numeric)" 
              value={tenantId}
              onChange={e => setTenantId(e.target.value)}
              className="w-[200px] h-8 text-xs"
              onBlur={() => handleFilterChange('tenantId', tenantId)}
            />
             <Input 
              placeholder="Filter by User ID (numeric)" 
              value={userId}
              onChange={e => setUserId(e.target.value)}
              className="w-[200px] h-8 text-xs"
              onBlur={() => handleFilterChange('userId', userId)}
            />
            {(tenantId || userId || search || eventType !== 'all') && (
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 text-xs text-muted-foreground"
                onClick={() => {
                  setSearch(''); setEventType('all'); setTenantId(''); setUserId('');
                  setLocation('/auth-events');
                }}
              >
                Clear Filters
              </Button>
            )}
        </div>
      </div>

      <DataTable 
        columns={columns} 
        data={data?.authEvents || []} 
        isLoading={isLoading} 
      />

      <PaginationControls 
        offset={offset} 
        limit={limit} 
        total={data?.pagination?.total || 0} 
        onPageChange={handlePageChange} 
      />
    </div>
  );
}
