import type { AuthUser, GeneratedScript } from '../engine/types';

export interface AuthStatusResponse {
  supabaseConfigured: boolean;
  demoModeEnabled: boolean;
  adminConfigured: boolean;
  adminUsesEnvPasscode: boolean;
  aiConfigured: boolean;
  razorpayConfigured: boolean;
  playBillingConfigured: boolean;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface PaymentConfigResponse {
  razorpay: {
    configured: boolean;
    keyIdPresent: boolean;
    webhookConfigured: boolean;
  };
  googlePlay: {
    configured: boolean;
    packageName: string | null;
  };
  plans: Array<{
    id: 'free' | 'pro' | 'master';
    name: string;
    monthlyUsd: number;
    annualUsd: number;
    effectsLimit: number;
  }>;
}

export interface AdminOverviewResponse {
  config: {
    platformName: string;
    tagline: string;
    demoModeEnabled: boolean;
    aiScriptAssistantEnabled: boolean;
    maintenanceMode: boolean;
    offlineSyncEnabled: boolean;
    defaultCurrency: string;
  };
  metrics: {
    totalUsers: number;
    activeSessions: number;
    publishedEffects: number;
    totalEffects: number;
    sessionsStarted: number;
    revealsCompleted: number;
    verifiedRevenueUsd: number;
    pendingInvoices: number;
  };
  users: Array<{
    id: string;
    email: string;
    displayName: string;
    stageName: string;
    role: 'performer' | 'admin';
    tier: 'free' | 'pro' | 'master';
    createdAt: string;
    lastActiveAt: string;
  }>;
  effects: Array<{
    id: string;
    title: string;
    category: string;
    requiredTier: 'free' | 'pro' | 'master';
    published: boolean;
    offlineReady: boolean;
    version: number;
  }>;
  tutorials: Array<{
    id: string;
    title: string;
    chapter: string;
    requiredTier: 'free' | 'pro' | 'master';
    durationMinutes: number;
    published: boolean;
  }>;
  effectBreakdown: Array<{
    id: string;
    title: string;
    category: string;
    runs: number;
  }>;
  auditLogs: Array<{
    id: string;
    actorEmail: string;
    action: string;
    resourceType: string;
    resourceId: string;
    detail: string;
    createdAt: string;
  }>;
  subscriptionsSummary: Array<{
    tier: 'free' | 'pro' | 'master';
    count: number;
    mrrUsd: number;
  }>;
  integrations: {
    supabaseConfigured: boolean;
    razorpayConfigured: boolean;
    playBillingConfigured: boolean;
    aiConfigured: boolean;
  };
}

async function apiFetch<T>(
  path: string,
  options: { method?: string; body?: unknown; token?: string | null } = {}
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(path, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data?.error || `Request failed (${res.status})`) as Error & { code?: string; status?: number };
    err.code = data?.code;
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export const enigmaApi = {
  getAuthStatus: () => apiFetch<AuthStatusResponse>('/api/auth/status'),
  demoLogin: (displayName?: string, tier?: 'free' | 'pro' | 'master') =>
    apiFetch<AuthResponse>('/api/auth/demo', { method: 'POST', body: { displayName, tier } }),
  register: (payload: { email: string; password: string; displayName: string; stageName?: string }) =>
    apiFetch<AuthResponse>('/api/auth/register', { method: 'POST', body: payload }),
  login: (payload: { email: string; password: string }) =>
    apiFetch<AuthResponse>('/api/auth/login', { method: 'POST', body: payload }),
  logout: (token: string | null) => apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST', token }),
  setupAdmin: (password: string, email?: string) =>
    apiFetch<AuthResponse>('/api/auth/admin/setup', { method: 'POST', body: { password, email } }),
  loginAdmin: (password: string) =>
    apiFetch<AuthResponse>('/api/auth/admin/login', { method: 'POST', body: { password } }),
  recordPerformanceEvent: (token: string | null, effectId: string, event: 'session_started' | 'reveal_completed') =>
    token
      ? apiFetch<{ ok: boolean }>('/api/telemetry/performance', {
          method: 'POST',
          token,
          body: { effectId, event },
        }).catch(() => ({ ok: false }))
      : Promise.resolve({ ok: false }),
  generateScript: (
    token: string | null,
    payload: {
      effectTitle: string;
      category: string;
      audienceStyle: 'close-up' | 'parlor' | 'corporate' | 'stage';
      tone: 'enigmatic' | 'conversational' | 'theatrical' | 'minimalist';
      durationSeconds: number;
    }
  ) => apiFetch<{ script: GeneratedScript }>('/api/ai/script', { method: 'POST', token, body: payload }),
  getPaymentConfig: () => apiFetch<PaymentConfigResponse>('/api/payments/config'),
  createOrder: (
    token: string | null,
    payload: { tier: 'pro' | 'master'; billingCycle: 'monthly' | 'annual'; provider: 'razorpay' | 'google_play' }
  ) => apiFetch('/api/payments/create-order', { method: 'POST', token, body: payload }),
  getAdminOverview: (token: string) => apiFetch<AdminOverviewResponse>('/api/admin/overview', { token }),
  updateAdminConfig: (token: string, body: Record<string, unknown>) =>
    apiFetch('/api/admin/config', { method: 'PATCH', token, body }),
  updateAdminEffect: (token: string, id: string, body: { published?: boolean; requiredTier?: 'free' | 'pro' | 'master' }) =>
    apiFetch(`/api/admin/effects/${encodeURIComponent(id)}`, { method: 'PATCH', token, body }),
  updateUserTier: (token: string, id: string, tier: 'free' | 'pro' | 'master') =>
    apiFetch(`/api/admin/users/${encodeURIComponent(id)}/tier`, { method: 'PATCH', token, body: { tier } }),
  createTutorial: (
    token: string,
    body: { title: string; chapter: string; requiredTier: 'free' | 'pro' | 'master'; durationMinutes: number }
  ) => apiFetch('/api/admin/tutorials', { method: 'POST', token, body }),
};
