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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Search, Users, Activity, CheckCircle2, Globe, Calendar } from 'lucide-react';

export default function TenantsPage() {
  const [, setLocation] = useLocation();
  const searchParams = new URLSearchParams(useSearch());

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || 'all');
  const [offset, setOffset] = useState(Number(searchParams.get('offset')) || 0);
  const limit = 50;

  const [selectedTenant, setSelectedTenant] = useState<any | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin', 'tenants', { search, status, offset, limit }],
    queryFn: ({ signal }) => adminApi.listTenants({ 
      search: search || undefined, 
      status: status !== 'all' ? status : undefined, 
      limit, 
      offset 
    }, signal)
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
    setLocation(`/tenants?${params.toString()}`, { replace: true });
  };

  const columns = [
    {
      header: "Tenant Name",
      cell: (tenant: any) => (
        <div className="flex flex-col">
          <span className="font-medium text-foreground">{tenant.display_name}</span>
          <span className="text-xs text-muted-foreground">{tenant.name}</span>
        </div>
      )
    },
    {
      header: "Azure Tenant ID",
      cell: (tenant: any) => (
        <div className="flex items-center text-xs font-mono text-muted-foreground">
          {tenant.azure_tenant_id}
          <CopyButton value={tenant.azure_tenant_id} className="ml-1" />
        </div>
      )
    },
    {
      header: "Status",
      cell: (tenant: any) => <StatusBadge status={tenant.status} type="tenant" />
    },
    {
      header: "Users (Active / Total)",
      cell: (tenant: any) => (
        <div className="flex items-center gap-2">
          <div className="flex items-center text-emerald-500 font-medium text-xs">
            <CheckCircle2 className="h-3 w-3 mr-1" /> {tenant.active_user_count}
          </div>
          <span className="text-muted-foreground text-xs">/</span>
          <div className="flex items-center text-muted-foreground font-medium text-xs">
            <Users className="h-3 w-3 mr-1" /> {tenant.user_count}
          </div>
        </div>
      )
    },
    {
      header: "Last Activity",
      cell: (tenant: any) => (
        <span className="text-sm text-muted-foreground">
          {formatRelative(tenant.last_login_at)}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Tenant Registry</h1>
          <p className="text-muted-foreground">Manage connected organizations and Entra ID settings.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <form onSubmit={handleSearch} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name or Azure Tenant ID..." 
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
        data={data?.tenants || []} 
        isLoading={isLoading} 
        onRowClick={(row) => setSelectedTenant(row)}
      />

      <PaginationControls 
        offset={offset} 
        limit={limit} 
        total={data?.pagination?.total || 0} 
        onPageChange={handlePageChange} 
      />

      <Sheet open={!!selectedTenant} onOpenChange={(open) => !open && setSelectedTenant(null)}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto p-0">
          {selectedTenant && (
            <>
              <div className="p-6 border-b border-border bg-muted/20">
                <SheetHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <StatusBadge status={selectedTenant.status} type="tenant" />
                  </div>
                  <SheetTitle className="text-2xl">{selectedTenant.display_name}</SheetTitle>
                  <SheetDescription>
                    {selectedTenant.name}
                  </SheetDescription>
                </SheetHeader>
                
                <div className="mt-6 flex flex-col gap-2">
                  <Button variant="outline" className="w-full justify-start" onClick={() => setLocation(`/users?tenantId=${selectedTenant.id}`)}>
                    <Users className="h-4 w-4 mr-2" /> View Users
                  </Button>
                  <Button variant="outline" className="w-full justify-start" onClick={() => setLocation(`/auth-events?tenantId=${selectedTenant.id}`)}>
                    <Activity className="h-4 w-4 mr-2" /> View Auth Events
                  </Button>
                </div>
              </div>

              <div className="p-6 space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-foreground flex items-center mb-3">
                    <Globe className="h-4 w-4 mr-2 text-muted-foreground" />
                    Azure Configuration
                  </h3>
                  <div className="bg-muted/30 border border-border rounded-md p-3 space-y-2">
                    <div className="text-xs text-muted-foreground mb-1">Azure Tenant ID</div>
                    <div className="flex items-center justify-between font-mono text-sm">
                      {selectedTenant.azure_tenant_id}
                      <CopyButton value={selectedTenant.azure_tenant_id} />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-foreground mb-3">Allowed Domains</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedTenant.allowed_domains?.length > 0 ? (
                      selectedTenant.allowed_domains.map((domain: string) => (
                        <div key={domain} className="px-2 py-1 bg-secondary text-secondary-foreground rounded text-xs font-medium border border-border">
                          {domain}
                        </div>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground italic">None configured</span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-foreground mb-3">Role Mapping Config</h3>
                  <JsonViewer data={selectedTenant.role_mapping_config} initiallyExpanded />
                </div>

                <div className="pt-4 border-t border-border">
                  <h3 className="text-sm font-medium text-foreground flex items-center mb-3">
                    <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                    Timeline
                  </h3>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex justify-between">
                      <span>Created</span>
                      <span className="font-medium text-foreground">{formatDate(selectedTenant.created_at)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Updated</span>
                      <span className="font-medium text-foreground">{formatDate(selectedTenant.updated_at)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
