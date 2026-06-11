export type AdminConfig = { baseUrl: string; apiKey: string };

let _config: AdminConfig | null = null;
export function setAdminConfig(config: AdminConfig) { _config = config; }
export function clearAdminConfig() { _config = null; }
export function getAdminConfig() { return _config; }

export class ApiError<T = unknown> extends Error {
  readonly status: number;
  readonly data: T | null;

  constructor(status: number, message: string, data: T | null = null) {
    super(message);
    this.status = status;
    this.data = data;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

async function adminFetch<T>(path: string, init?: RequestInit, signal?: AbortSignal): Promise<T> {
  const isMock = import.meta.env.VITE_USE_MOCKS === 'true';
  if (isMock) {
    const mockModule = await import('./mock-data');
    return mockModule.mockAdminFetch<T>(path, init);
  }

  if (!_config) {
    throw new ApiError(401, "No admin configuration found");
  }

  const { baseUrl, apiKey } = _config;
  const url = `${baseUrl.replace(/\/$/, '')}${path}`;

  const headers = new Headers(init?.headers);
  headers.set('Authorization', `Bearer ${apiKey}`);
  headers.set('Content-Type', 'application/json');

  const response = await fetch(url, { ...init, headers, signal });

  if (!response.ok) {
    if (response.status === 401) {
      clearAdminConfig();
    }
    const data = await response.json().catch(() => null);
    throw new ApiError(response.status, `API Error: ${response.statusText}`, data);
  }

  return response.json();
}

// Types
export interface Pagination { limit: number; offset: number; total: number; }

export interface TenantSummary {
  id: number;
  azure_tenant_id: string;
  name: string;
  display_name: string;
  status: string;
  allowed_domains: string[];
  role_mapping_config: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  user_count: number;
  active_user_count: number;
  last_login_at: string | null;
}

export interface UserSummary {
  id: number;
  email: string;
  display_name: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  tenant_id: number;
  azure_tenant_id: string;
  tenant_display_name: string;
  tenant_status: string;
  last_login_at: string | null;
  auth_event_count: number;
  active_refresh_token_count: number;
}

export interface UserDetail {
  id: number;
  email: string;
  display_name: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  tenant_id: number;
  azure_tenant_id: string;
  tenant_name: string;
  tenant_display_name: string;
  tenant_status: string;
  allowed_domains: string[];
  role_mapping_config: Record<string, unknown>;
}

export interface UserIdentity {
  id: number;
  provider: string;
  provider_tenant_id: string;
  provider_subject: string;
  email: string | null;
  created_at: string;
  updated_at: string;
}

export interface RefreshTokenMetadata {
  id: number;
  tenant_id: number;
  expires_at: string | null;
  revoked_at: string | null;
  created_at: string;
  rotated_from_token_id: number | null;
  active: boolean;
}

export interface AuthEvent {
  id: number;
  tenant_id: number | null;
  user_id: number | null;
  event_type: string;
  ip_address: string | null;
  user_agent: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  email?: string | null;
  display_name?: string | null;
  azure_tenant_id?: string | null;
  tenant_display_name?: string | null;
}

export const adminApi = {
  listUsers: (params: { search?: string; tenantId?: number; status?: string; limit?: number; offset?: number }, signal?: AbortSignal) => {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.tenantId) query.set('tenantId', params.tenantId.toString());
    if (params.status) query.set('status', params.status);
    if (params.limit) query.set('limit', params.limit.toString());
    if (params.offset) query.set('offset', params.offset.toString());
    return adminFetch<{ users: UserSummary[]; pagination: Pagination }>(`/admin/users?${query.toString()}`, { method: 'GET' }, signal);
  },
  
  getUser: (userId: number) => 
    adminFetch<{ user: UserDetail; identities: UserIdentity[]; refreshTokens: RefreshTokenMetadata[]; authEvents: AuthEvent[] }>(`/admin/users/${userId}`, { method: 'GET' }),
  
  updateUser: (userId: number, payload: { status?: string; displayName?: string }) => 
    adminFetch<{ user: { id: number; tenant_id: number; email: string; display_name: string | null; status: string; created_at: string; updated_at: string } }>(`/admin/users/${userId}`, { 
      method: 'PATCH',
      body: JSON.stringify(payload)
    }),
    
  revokeRefreshTokens: (userId: number) => 
    adminFetch<{ revokedCount: number }>(`/admin/users/${userId}/revoke-refresh-tokens`, { method: 'POST' }),
    
  listTenants: (params: { search?: string; status?: string; limit?: number; offset?: number }, signal?: AbortSignal) => {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.status) query.set('status', params.status);
    if (params.limit) query.set('limit', params.limit.toString());
    if (params.offset) query.set('offset', params.offset.toString());
    return adminFetch<{ tenants: TenantSummary[]; pagination: Pagination }>(`/admin/tenants?${query.toString()}`, { method: 'GET' }, signal);
  },
  
  listAuthEvents: (params: { eventType?: string; tenantId?: number; userId?: number; search?: string; limit?: number; offset?: number }, signal?: AbortSignal) => {
    const query = new URLSearchParams();
    if (params.eventType && params.eventType !== 'all') query.set('eventType', params.eventType);
    if (params.tenantId) query.set('tenantId', params.tenantId.toString());
    if (params.userId) query.set('userId', params.userId.toString());
    if (params.search) query.set('search', params.search);
    if (params.limit) query.set('limit', params.limit.toString());
    if (params.offset) query.set('offset', params.offset.toString());
    return adminFetch<{ authEvents: AuthEvent[]; pagination: Pagination }>(`/admin/auth-events?${query.toString()}`, { method: 'GET' }, signal);
  },
  
  healthCheck: () => adminFetch<{ status: string }>('/health', { method: 'GET' })
};
