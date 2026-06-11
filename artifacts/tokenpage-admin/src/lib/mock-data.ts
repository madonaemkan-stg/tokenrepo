import { Pagination } from './api-client';

const MOCK_PAGINATION: Pagination = { limit: 100, offset: 0, total: 42 };

export async function mockAdminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  if (path.startsWith('/health')) {
    return { status: 'ok' } as any;
  }
  
  if (path.startsWith('/admin/users/')) {
    const isRevoke = path.includes('/revoke-refresh-tokens');
    if (isRevoke) {
      return { revokedCount: 2 } as any;
    }
    
    if (init?.method === 'PATCH') {
      const body = JSON.parse(init.body as string);
      return { 
        user: { 
          id: 1, 
          tenant_id: 1, 
          email: 'account@punchinggrace.com', 
          display_name: body.displayName || 'Pamela Bessette', 
          status: body.status || 'active', 
          created_at: new Date().toISOString(), 
          updated_at: new Date().toISOString() 
        } 
      } as any;
    }
    
    // GET user detail
    return {
      user: {
        id: 1,
        email: 'account@punchinggrace.com',
        display_name: 'Pamela Bessette',
        status: 'active',
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-01-01T00:00:00Z',
        tenant_id: 1,
        azure_tenant_id: 'ab943666-ecbb-4ccf-803e-5b14b96c5c0d',
        tenant_name: 'acme-corp',
        tenant_display_name: 'Acme Corp',
        tenant_status: 'active',
        allowed_domains: ['punchinggrace.com', 'acme.com'],
        role_mapping_config: { admin: ['Global Administrator'] }
      },
      identities: [
        { id: 1, provider: 'azure_ad', provider_tenant_id: 'ab943666-ecbb-4ccf-803e-5b14b96c5c0d', provider_subject: 'sub123', email: 'account@punchinggrace.com', created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z' }
      ],
      refreshTokens: [
        { id: 1, tenant_id: 1, expires_at: '2025-01-01T00:00:00Z', revoked_at: null, created_at: '2023-01-01T00:00:00Z', rotated_from_token_id: null, active: true },
        { id: 2, tenant_id: 1, expires_at: '2024-01-01T00:00:00Z', revoked_at: '2023-06-01T00:00:00Z', created_at: '2023-01-01T00:00:00Z', rotated_from_token_id: null, active: false }
      ],
      authEvents: [
        { id: 1, tenant_id: 1, user_id: 1, event_type: 'login_succeeded', ip_address: '192.168.1.1', user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', metadata: { browser: 'Chrome' }, created_at: new Date().toISOString() }
      ]
    } as any;
  }
  
  if (path.startsWith('/admin/users')) {
    return {
      users: [
        { id: 1, email: 'account@punchinggrace.com', display_name: 'Pamela Bessette', status: 'active', created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z', tenant_id: 1, azure_tenant_id: 'ab943666-ecbb-4ccf-803e-5b14b96c5c0d', tenant_display_name: 'Acme Corp', tenant_status: 'active', last_login_at: new Date().toISOString(), auth_event_count: 42, active_refresh_token_count: 1 },
        { id: 2, email: 'user@example.com', display_name: 'Suspended User', status: 'suspended', created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z', tenant_id: 1, azure_tenant_id: 'ab943666-ecbb-4ccf-803e-5b14b96c5c0d', tenant_display_name: 'Acme Corp', tenant_status: 'active', last_login_at: '2023-05-01T00:00:00Z', auth_event_count: 10, active_refresh_token_count: 0 },
        { id: 3, email: 'pending@example.com', display_name: 'Pending User', status: 'pending', created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z', tenant_id: 2, azure_tenant_id: '12345678-1234-1234-1234-123456789012', tenant_display_name: 'Globex', tenant_status: 'active', last_login_at: null, auth_event_count: 0, active_refresh_token_count: 0 }
      ],
      pagination: MOCK_PAGINATION
    } as any;
  }
  
  if (path.startsWith('/admin/tenants')) {
    return {
      tenants: [
        { id: 1, azure_tenant_id: 'ab943666-ecbb-4ccf-803e-5b14b96c5c0d', name: 'acme-corp', display_name: 'Acme Corp', status: 'active', allowed_domains: ['acme.com', 'punchinggrace.com'], role_mapping_config: { "Global Administrator": "admin" }, created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z', user_count: 150, active_user_count: 142, last_login_at: new Date().toISOString() },
        { id: 2, azure_tenant_id: '12345678-1234-1234-1234-123456789012', name: 'globex', display_name: 'Globex Corporation', status: 'suspended', allowed_domains: ['globex.com'], role_mapping_config: {}, created_at: '2023-01-01T00:00:00Z', updated_at: '2023-01-01T00:00:00Z', user_count: 50, active_user_count: 0, last_login_at: '2023-05-01T00:00:00Z' }
      ],
      pagination: MOCK_PAGINATION
    } as any;
  }
  
  if (path.startsWith('/admin/auth-events')) {
    return {
      authEvents: [
        { id: 1, tenant_id: 1, user_id: 1, event_type: 'login_succeeded', ip_address: '192.168.1.1', user_agent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', metadata: { os: 'macOS' }, created_at: new Date().toISOString(), email: 'account@punchinggrace.com', display_name: 'Pamela Bessette', azure_tenant_id: 'ab943666-ecbb-4ccf-803e-5b14b96c5c0d', tenant_display_name: 'Acme Corp' },
        { id: 2, tenant_id: 1, user_id: 2, event_type: 'refresh_failed', ip_address: '10.0.0.1', user_agent: 'curl/7.68.0', metadata: { reason: 'token_expired' }, created_at: new Date(Date.now() - 3600000).toISOString(), email: 'user@example.com', display_name: 'Suspended User', azure_tenant_id: 'ab943666-ecbb-4ccf-803e-5b14b96c5c0d', tenant_display_name: 'Acme Corp' },
        { id: 3, tenant_id: 2, user_id: null, event_type: 'tenant_denied', ip_address: '8.8.8.8', user_agent: 'Unknown', metadata: { reason: 'tenant_suspended' }, created_at: new Date(Date.now() - 7200000).toISOString(), azure_tenant_id: '12345678-1234-1234-1234-123456789012', tenant_display_name: 'Globex Corporation' }
      ],
      pagination: MOCK_PAGINATION
    } as any;
  }
  
  throw new Error(`Mock not implemented for ${path}`);
}
