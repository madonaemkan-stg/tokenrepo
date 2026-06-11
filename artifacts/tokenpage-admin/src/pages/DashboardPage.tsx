import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Users, Building2, KeyRound, AlertTriangle, ArrowUpRight, Activity } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatRelative } from '@/lib/format';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Link } from 'wouter';

export default function DashboardPage() {
  const { data: usersData, isLoading: isLoadingUsers, refetch: refetchUsers } = useQuery({
    queryKey: ['admin', 'users', 'dashboard'],
    queryFn: ({ signal }) => adminApi.listUsers({ limit: 200 }, signal)
  });

  const { data: tenantsData, isLoading: isLoadingTenants, refetch: refetchTenants } = useQuery({
    queryKey: ['admin', 'tenants', 'dashboard'],
    queryFn: ({ signal }) => adminApi.listTenants({ limit: 200 }, signal)
  });

  const { data: eventsData, isLoading: isLoadingEvents, refetch: refetchEvents } = useQuery({
    queryKey: ['admin', 'events', 'dashboard'],
    queryFn: ({ signal }) => adminApi.listAuthEvents({ limit: 100 }, signal)
  });

  const handleRefresh = () => {
    refetchUsers();
    refetchTenants();
    refetchEvents();
  };

  const isLoading = isLoadingUsers || isLoadingTenants || isLoadingEvents;

  // Compute metrics
  const totalUsers = usersData?.pagination.total || 0;
  const activeUsers = usersData?.users.filter(u => u.status === 'active').length || 0;
  const suspendedUsers = usersData?.users.filter(u => u.status === 'suspended').length || 0;
  const activeTokens = usersData?.users.reduce((acc, u) => acc + u.active_refresh_token_count, 0) || 0;

  const totalTenants = tenantsData?.pagination.total || 0;
  const activeTenants = tenantsData?.tenants.filter(t => t.status === 'active').length || 0;

  const recentLogins = eventsData?.authEvents.filter(e => e.event_type === 'login_succeeded' && new Date(e.created_at) > new Date(Date.now() - 86400000)).length || 0;
  const recentFailures = eventsData?.authEvents.filter(e => e.event_type.includes('failed') || e.event_type.includes('denied')).filter(e => new Date(e.created_at) > new Date(Date.now() - 86400000)).length || 0;

  const topTenants = tenantsData?.tenants
    .map(t => ({ name: t.display_name, users: t.user_count }))
    .sort((a, b) => b.users - a.users)
    .slice(0, 5) || [];

  const recentEvents = eventsData?.authEvents.slice(0, 10) || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">Identity Operations Overview</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isLoading}>
            <Activity className="h-4 w-4 mr-2" />
            Refresh Data
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="Total Users" value={totalUsers} icon={Users} loading={isLoadingUsers} />
        <MetricCard title="Active Users" value={activeUsers} icon={Users} loading={isLoadingUsers} className="text-emerald-500" />
        <MetricCard title="Suspended Users" value={suspendedUsers} icon={AlertTriangle} loading={isLoadingUsers} className="text-rose-500" />
        <MetricCard title="Active Tokens" value={activeTokens} icon={KeyRound} loading={isLoadingUsers} className="text-indigo-500" />
        
        <MetricCard title="Total Tenants" value={totalTenants} icon={Building2} loading={isLoadingTenants} />
        <MetricCard title="Active Tenants" value={activeTenants} icon={Building2} loading={isLoadingTenants} className="text-emerald-500" />
        <MetricCard title="Logins (24h)" value={recentLogins} icon={Activity} loading={isLoadingEvents} className="text-emerald-500" />
        <MetricCard title="Failures (24h)" value={recentFailures} icon={AlertTriangle} loading={isLoadingEvents} className="text-amber-500" />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Top Tenants</CardTitle>
            <CardDescription>By total user count</CardDescription>
          </CardHeader>
          <CardContent className="pl-2 h-[300px]">
            {isLoadingTenants ? (
              <Skeleton className="h-full w-full" />
            ) : topTenants.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topTenants}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}`} />
                  <Tooltip 
                    cursor={{fill: 'hsl(var(--muted)/0.5)'}}
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  />
                  <Bar dataKey="users" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">No tenant data</div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Events</CardTitle>
              <CardDescription>Latest authentication activity</CardDescription>
            </div>
            <Link href="/auth-events" className="text-sm text-primary hover:underline flex items-center">
              View All <ArrowUpRight className="h-4 w-4 ml-1" />
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {isLoadingEvents ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full shrink-0" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-3 w-2/3" />
                    </div>
                  </div>
                ))
              ) : recentEvents.length > 0 ? (
                recentEvents.map(event => (
                  <div key={event.id} className="flex items-start gap-4">
                    <div className="mt-1">
                      <StatusBadge status={event.event_type} type="event" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <p className="text-sm font-medium leading-none">
                        {event.email || event.display_name || 'Unknown User'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {event.tenant_display_name || 'Unknown Tenant'}
                      </p>
                    </div>
                    <div className="text-xs text-muted-foreground whitespace-nowrap">
                      {formatRelative(event.created_at)}
                    </div>
                  </div>
                ))
              ) : (
                <div className="py-8 text-center text-muted-foreground">No recent events</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, loading, className }: { title: string, value: number, icon: any, loading: boolean, className?: string }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 text-muted-foreground ${className}`} />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-20" />
        ) : (
          <div className="text-2xl font-bold">{new Intl.NumberFormat().format(value)}</div>
        )}
      </CardContent>
    </Card>
  );
}
