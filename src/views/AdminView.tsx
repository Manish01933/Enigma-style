import { useEffect, useState } from 'react';
import { Lock, Plus, Shield } from 'lucide-react';
import { enigmaApi, type AdminOverviewResponse, type AuthStatusResponse } from '../lib/api';
import type { AuthUser, SubscriptionTier } from '../engine/types';

interface AdminViewProps {
  user: AuthUser;
  authToken: string | null;
  authStatus: AuthStatusResponse | null;
  onAdminAuthenticated: (token: string, adminUser: AuthUser) => void;
  onRefreshStatus: () => void;
}

type AdminTab = 'overview' | 'users' | 'effects' | 'subscriptions' | 'tutorials' | 'config';

export function AdminView({
  user,
  authToken,
  authStatus,
  onAdminAuthenticated,
  onRefreshStatus,
}: AdminViewProps) {
  const [password, setPassword] = useState('');
  const [setupEmail, setSetupEmail] = useState('admin@enigma.app');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [panelError, setPanelError] = useState('');

  const [newTutorialTitle, setNewTutorialTitle] = useState('');
  const [newTutorialChapter, setNewTutorialChapter] = useState('Chapter 6');
  const [newTutorialTier, setNewTutorialTier] = useState<SubscriptionTier>('pro');
  const [newTutorialDuration, setNewTutorialDuration] = useState(12);

  const isAdmin = user.role === 'admin' && Boolean(authToken);
  const needsSetup = authStatus ? !authStatus.adminConfigured : false;

  const loadOverview = async (token: string) => {
    setLoading(true);
    setPanelError('');
    try {
      const data = await enigmaApi.getAdminOverview(token);
      setOverview(data);
    } catch (err) {
      setPanelError(err instanceof Error ? err.message : 'Unable to load admin console.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin && authToken) {
      loadOverview(authToken);
    }
  }, [isAdmin, authToken]);

  const handleAdminAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!password) {
      setAuthError('Enter a password to continue.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = needsSetup
        ? await enigmaApi.setupAdmin(password, setupEmail)
        : await enigmaApi.loginAdmin(password);
      setPassword('');
      onAdminAuthenticated(res.token, res.user);
      onRefreshStatus();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg py-8 animate-enigma-enter">
        <div className="obsidian-surface rounded-2xl p-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-[#D6AD55]/35 bg-[#30204D]/40">
            <Shield className="h-5 w-5 text-[#D6AD55]" />
          </div>
          <h2 className="font-display text-2xl font-semibold text-[#F4F1EA]">
            {needsSetup ? 'Initial Admin Setup' : 'Protected Admin Console'}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#A8A39A]">
            {needsSetup
              ? 'No ADMIN_PASSCODE environment variable is set yet. Create the first administrator password (minimum 10 characters) to lock and claim this console.'
              : 'Administrator privileges are required to view user management, effects configuration, revenue ledgers, and audit logs.'}
          </p>

          <form onSubmit={handleAdminAuth} className="mt-6 space-y-4">
            {needsSetup && (
              <div>
                <label htmlFor="admin-email" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  value={setupEmail}
                  onChange={(e) => setSetupEmail(e.target.value)}
                  className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-3.5 text-sm text-[#F4F1EA] focus:border-[#D6AD55] focus:outline-none"
                />
              </div>
            )}
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
                {needsSetup ? 'Choose Admin Password' : 'Administrator Password'}
              </label>
              <input
                id="admin-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={needsSetup ? 'Minimum 10 characters' : 'Enter admin password'}
                className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-3.5 text-sm text-[#F4F1EA] focus:border-[#D6AD55] focus:outline-none"
              />
            </div>

            {authError && (
              <p role="alert" className="rounded-lg border border-red-400/30 bg-red-950/35 px-3.5 py-2.5 text-xs text-red-200">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#D6AD55] px-5 text-sm font-semibold text-[#08090D] hover:bg-[#E8C77B] disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {authBusy
                ? 'Verifying...'
                : needsSetup
                  ? 'Claim Admin Access'
                  : 'Sign In as Administrator'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleToggleEffectPublished = async (id: string, current: boolean) => {
    if (!authToken) return;
    await enigmaApi.updateAdminEffect(authToken, id, { published: !current });
    loadOverview(authToken);
  };

  const handleChangeEffectTier = async (id: string, requiredTier: SubscriptionTier) => {
    if (!authToken) return;
    await enigmaApi.updateAdminEffect(authToken, id, { requiredTier });
    loadOverview(authToken);
  };

  const handleConfigToggle = async (key: 'demoModeEnabled' | 'aiScriptAssistantEnabled' | 'maintenanceMode' | 'offlineSyncEnabled', value: boolean) => {
    if (!authToken) return;
    await enigmaApi.updateAdminConfig(authToken, { [key]: value });
    loadOverview(authToken);
  };

  const handleCreateTutorial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !newTutorialTitle.trim()) return;
    await enigmaApi.createTutorial(authToken, {
      title: newTutorialTitle.trim(),
      chapter: newTutorialChapter.trim(),
      requiredTier: newTutorialTier,
      durationMinutes: Number(newTutorialDuration) || 10,
    });
    setNewTutorialTitle('');
    loadOverview(authToken);
  };

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: 'Analytics & Revenue' },
    { id: 'users', label: 'Users' },
    { id: 'effects', label: 'Effects' },
    { id: 'subscriptions', label: 'Subscriptions' },
    { id: 'tutorials', label: 'Tutorials' },
    { id: 'config', label: 'Configuration' },
  ];

  return (
    <div className="space-y-7 animate-enigma-enter">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="text-xs text-[#D6AD55]">Protected Administrator Session</p>
          <h2 className="mt-1 font-display text-3xl font-semibold text-[#F4F1EA]">Admin Dashboard</h2>
        </div>
        <button
          type="button"
          onClick={() => authToken && loadOverview(authToken)}
          className="min-h-[38px] rounded-lg border border-white/12 px-4 text-xs text-[#C8C3B9] hover:border-[#D6AD55]/45"
        >
          Refresh Data
        </button>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[38px] rounded-lg px-4 text-xs font-medium whitespace-nowrap shrink-0 ${
              tab === t.id
                ? 'bg-[#D6AD55] text-[#08090D]'
                : 'border border-white/10 bg-[#12131A] text-[#C8C3B9] hover:border-[#D6AD55]/40'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {panelError && (
        <p role="alert" className="rounded-lg border border-red-400/30 bg-red-950/35 px-4 py-3 text-xs text-red-200">
          {panelError}
        </p>
      )}

      {loading && !overview ? (
        <div className="charcoal-card rounded-2xl p-10 text-center text-sm text-[#9A958C]">
          Loading protected admin metrics...
        </div>
      ) : overview ? (
        <>
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 divide-y divide-white/8 rounded-2xl border border-white/8 bg-[#12131A] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                <div className="p-5">
                  <p className="text-xs text-[#9A958C]">Registered Users</p>
                  <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#F4F1EA]">
                    {overview.metrics.totalUsers}
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#9A958C]">Published Effects</p>
                  <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#F4F1EA]">
                    {overview.metrics.publishedEffects} / {overview.metrics.totalEffects}
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#9A958C]">Reveals Completed</p>
                  <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#D6AD55]">
                    {overview.metrics.revealsCompleted}
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#9A958C]">Verified Revenue</p>
                  <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#F4F1EA]">
                    ${overview.metrics.verifiedRevenueUsd}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <div className="charcoal-card rounded-2xl p-6">
                  <h3 className="font-display text-lg font-semibold text-[#F4F1EA]">Performance Analytics</h3>
                  <div className="mt-4 space-y-2.5 text-sm">
                    {overview.effectBreakdown.map((row) => (
                      <div key={row.id} className="flex items-center justify-between border-b border-white/6 pb-2">
                        <span className="text-[#E6E0D4]">{row.title}</span>
                        <span className="font-mono text-xs tabular-nums text-[#D6AD55]">{row.runs} events</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="charcoal-card rounded-2xl p-6">
                  <h3 className="font-display text-lg font-semibold text-[#F4F1EA]">Recent Audit Logs</h3>
                  <div className="mt-4 space-y-3 text-xs">
                    {overview.auditLogs.slice(0, 8).map((entry) => (
                      <div key={entry.id} className="border-b border-white/6 pb-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[#D6AD55]">{entry.action}</span>
                          <span className="font-mono text-[11px] tabular-nums text-[#8F8A81]">
                            {new Date(entry.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[#C8C3B9]">{entry.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div className="overflow-x-auto rounded-2xl border border-white/8 bg-[#12131A]">
              {overview.users.length === 0 ? (
                <p className="p-8 text-center text-sm text-[#9A958C]">
                  No registered user accounts yet. Users created via Sign In → Create Account appear here.
                </p>
              ) : (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/8 text-xs text-[#9A958C]">
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Plan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6">
                    {overview.users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3 text-[#F4F1EA]">{u.displayName}</td>
                        <td className="px-4 py-3 text-[#A8A39A]">{u.email}</td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Set tier for ${u.email}`}
                            value={u.tier}
                            onChange={(e) =>
                              authToken &&
                              enigmaApi
                                .updateUserTier(authToken, u.id, e.target.value as SubscriptionTier)
                                .then(() => loadOverview(authToken))
                            }
                            className="rounded border border-white/15 bg-[#08090D] px-2 py-1 text-xs capitalize text-[#F4F1EA]"
                          >
                            <option value="free">free</option>
                            <option value="pro">pro</option>
                            <option value="master">master</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {tab === 'effects' && (
            <div className="overflow-x-auto rounded-2xl border border-white/8 bg-[#12131A]">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/8 text-xs text-[#9A958C]">
                    <th className="px-4 py-3 font-medium">Effect</th>
                    <th className="px-4 py-3 font-medium">Tier</th>
                    <th className="px-4 py-3 font-medium">Version</th>
                    <th className="px-4 py-3 text-right font-medium">Published</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {overview.effects.map((e) => (
                    <tr key={e.id}>
                      <td className="px-4 py-3 font-medium text-[#F4F1EA]">{e.title}</td>
                      <td className="px-4 py-3">
                        <select
                          aria-label={`Tier for ${e.title}`}
                          value={e.requiredTier}
                          onChange={(ev) => handleChangeEffectTier(e.id, ev.target.value as SubscriptionTier)}
                          className="rounded border border-white/15 bg-[#08090D] px-2 py-1 text-xs capitalize text-[#F4F1EA]"
                        >
                          <option value="free">free</option>
                          <option value="pro">pro</option>
                          <option value="master">master</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs tabular-nums text-[#9A958C]">v{e.version}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleEffectPublished(e.id, e.published)}
                          className={`rounded-md border px-3 py-1 text-xs ${
                            e.published
                              ? 'border-emerald-400/40 text-emerald-300'
                              : 'border-white/15 text-[#9A958C]'
                          }`}
                        >
                          {e.published ? 'Published' : 'Hidden'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'subscriptions' && (
            <div className="grid gap-4 sm:grid-cols-3">
              {overview.subscriptionsSummary.map((s) => (
                <div key={s.tier} className="charcoal-card rounded-2xl p-6">
                  <p className="text-xs capitalize text-[#D6AD55]">{s.tier} tier</p>
                  <p className="mt-2 font-mono text-2xl font-medium tabular-nums text-[#F4F1EA]">
                    {s.count} subscribers
                  </p>
                  <p className="mt-1 font-mono text-xs tabular-nums text-[#9A958C]">
                    Verified MRR: ${s.mrrUsd}
                  </p>
                </div>
              ))}
            </div>
          )}

          {tab === 'tutorials' && (
            <div className="space-y-6">
              <form onSubmit={handleCreateTutorial} className="charcoal-card grid gap-3 rounded-2xl p-5 sm:grid-cols-12">
                <input
                  type="text"
                  value={newTutorialTitle}
                  onChange={(e) => setNewTutorialTitle(e.target.value)}
                  placeholder="New masterclass title"
                  className="min-h-[42px] rounded-lg border border-white/12 bg-[#08090D] px-3 text-sm text-[#F4F1EA] sm:col-span-5"
                />
                <input
                  type="text"
                  value={newTutorialChapter}
                  onChange={(e) => setNewTutorialChapter(e.target.value)}
                  className="min-h-[42px] rounded-lg border border-white/12 bg-[#08090D] px-3 text-sm text-[#F4F1EA] sm:col-span-2"
                />
                <select
                  value={newTutorialTier}
                  onChange={(e) => setNewTutorialTier(e.target.value as SubscriptionTier)}
                  className="min-h-[42px] rounded-lg border border-white/12 bg-[#08090D] px-3 text-sm text-[#F4F1EA] sm:col-span-2"
                >
                  <option value="free">free</option>
                  <option value="pro">pro</option>
                  <option value="master">master</option>
                </select>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={newTutorialDuration}
                  onChange={(e) => setNewTutorialDuration(Number(e.target.value))}
                  className="min-h-[42px] rounded-lg border border-white/12 bg-[#08090D] px-3 font-mono text-sm tabular-nums text-[#F4F1EA] sm:col-span-1"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-lg bg-[#D6AD55] px-4 text-xs font-semibold text-[#08090D] sm:col-span-2"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </form>

              <div className="overflow-x-auto rounded-2xl border border-white/8 bg-[#12131A]">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/8 text-xs text-[#9A958C]">
                      <th className="px-4 py-3 font-medium">Chapter</th>
                      <th className="px-4 py-3 font-medium">Title</th>
                      <th className="px-4 py-3 font-medium">Tier</th>
                      <th className="px-4 py-3 text-right font-medium">Minutes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/6">
                    {overview.tutorials.map((t) => (
                      <tr key={t.id}>
                        <td className="px-4 py-3 text-[#D6AD55]">{t.chapter}</td>
                        <td className="px-4 py-3 text-[#F4F1EA]">{t.title}</td>
                        <td className="px-4 py-3 capitalize text-[#A8A39A]">{t.requiredTier}</td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-[#C8C3B9]">{t.durationMinutes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'config' && (
            <div className="charcoal-card space-y-4 rounded-2xl p-6">
              {(
                [
                  ['demoModeEnabled', 'Demo Performer Mode', 'Allow instant local demo workspace sessions when Supabase is unconfigured'],
                  ['aiScriptAssistantEnabled', 'AI Script Studio', 'Allow authenticated performers to draft scripts via Gemini'],
                  ['offlineSyncEnabled', 'Offline Local Packs', 'Keep core routines and rehearsal checklists saved locally'],
                  ['maintenanceMode', 'Maintenance Notice', 'Flag platform configuration as under maintenance'],
                ] as const
              ).map(([key, label, desc]) => (
                <label key={key} className="flex cursor-pointer items-center justify-between gap-4 border-b border-white/6 pb-4 last:border-b-0 last:pb-0">
                  <div>
                    <span className="block text-sm font-medium text-[#F4F1EA]">{label}</span>
                    <span className="text-xs text-[#9A958C]">{desc}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={overview.config[key]}
                    onChange={(e) => handleConfigToggle(key, e.target.checked)}
                    className="h-5 w-5 accent-[#D6AD55]"
                  />
                </label>
              ))}
            </div>
          )}
        </>
      ) : null}
    </div>
  );
}
