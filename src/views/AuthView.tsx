import { useState } from 'react';
import { ArrowRight, Lock, UserCheck } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { enigmaApi, type AuthStatusResponse } from '../lib/api';
import type { AuthUser, SubscriptionTier } from '../engine/types';

interface AuthViewProps {
  authStatus: AuthStatusResponse | null;
  onAuthenticated: (token: string, user: AuthUser) => void;
}

export function AuthView({ authStatus, onAuthenticated }: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [stageName, setStageName] = useState('');
  const [demoTier, setDemoTier] = useState<SubscriptionTier>('master');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter both your email address and password.');
      return;
    }
    if (mode === 'register' && displayName.trim().length < 2) {
      setError('Please enter your performer name.');
      return;
    }
    setBusy(true);
    try {
      const res =
        mode === 'register'
          ? await enigmaApi.register({
              email: email.trim(),
              password,
              displayName: displayName.trim(),
              stageName: stageName.trim() || undefined,
            })
          : await enigmaApi.login({ email: email.trim(), password });
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete sign in.');
    } finally {
      setBusy(false);
    }
  };

  const handleDemoStart = async () => {
    setError('');
    setBusy(true);
    try {
      const res = await enigmaApi.demoLogin('Guest Mentalist', demoTier);
      onAuthenticated(res.token, res.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo mode is unavailable.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#08090D] px-6 py-12">
      <div className="grid w-full max-w-4xl items-stretch gap-8 lg:grid-cols-5">
        <div className="flex flex-col justify-between rounded-2xl border border-[#D6AD55]/15 bg-gradient-to-br from-[#171820] via-[#12101B] to-[#30204D]/55 p-8 lg:col-span-2">
          <div>
            <div className="flex items-center gap-3">
              <BrandMark size={32} />
              <span className="font-display text-lg tracking-[0.22em] text-[#F4F1EA]">ENIGMA</span>
            </div>
            <h1 className="mt-8 font-display text-2xl font-semibold leading-snug text-[#F4F1EA]">
              Authenticated Performer Access
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#B5AFA5]">
              Sign in to unlock your private performer panel, saved routines, rehearsal checklists, and ENIGMA Invisible workspace.
            </p>
          </div>

          <div className="mt-8 space-y-3 border-t border-white/10 pt-6 text-xs text-[#A8A39A]">
            <div className="flex items-center justify-between gap-2">
              <span>Supabase Cloud</span>
              <span className={authStatus?.supabaseConfigured ? 'text-emerald-300' : 'text-[#D6AD55]'}>
                {authStatus?.supabaseConfigured ? 'Configured' : 'Demo Persistence'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>AI Script Studio</span>
              <span className={authStatus?.aiConfigured ? 'text-emerald-300' : 'text-[#A8A39A]'}>
                {authStatus?.aiConfigured ? 'Ready' : 'Key Optional'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span>Core Routines Offline</span>
              <span className="text-[#F4F1EA]">Supported</span>
            </div>
          </div>
        </div>

        <div className="charcoal-card flex flex-col justify-center rounded-2xl p-8 lg:col-span-3">
          <div className="mb-6 flex items-center gap-1 rounded-lg bg-[#08090D] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`min-h-[40px] flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                mode === 'login' ? 'bg-[#171820] text-[#F4F1EA]' : 'text-[#8F8A81] hover:text-[#F4F1EA]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`min-h-[40px] flex-1 rounded-md px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                mode === 'register' ? 'bg-[#171820] text-[#F4F1EA]' : 'text-[#8F8A81] hover:text-[#F4F1EA]'
              }`}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="auth-name" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
                    Full Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Julian Mercer"
                    className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder-[#6F6B64] focus:border-[#D6AD55] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="auth-stage" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
                    Stage Name (optional)
                  </label>
                  <input
                    id="auth-stage"
                    type="text"
                    value={stageName}
                    onChange={(e) => setStageName(e.target.value)}
                    placeholder="Mercer"
                    className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder-[#6F6B64] focus:border-[#D6AD55] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="performer@example.com"
                autoComplete="email"
                className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder-[#6F6B64] focus:border-[#D6AD55] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter password'}
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder-[#6F6B64] focus:border-[#D6AD55] focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg border border-red-400/30 bg-red-950/35 px-3.5 py-2.5 text-xs text-red-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#D6AD55] px-5 py-2.5 text-sm font-semibold text-[#08090D] transition-colors hover:bg-[#E8C77B] disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              {busy ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Performer Account'}
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[11px] text-[#8F8A81]">Or preview immediately</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              aria-label="Preview access tier"
              value={demoTier}
              onChange={(e) => setDemoTier(e.target.value as SubscriptionTier)}
              className="min-h-[44px] rounded-lg border border-white/12 bg-[#08090D] px-3.5 text-xs text-[#F4F1EA] focus:border-[#D6AD55] focus:outline-none"
            >
              <option value="free">Preview as Free (3 effects)</option>
              <option value="pro">Preview as Pro (7 effects)</option>
              <option value="master">Preview as Master (All 9)</option>
            </select>
            <button
              type="button"
              disabled={busy}
              onClick={handleDemoStart}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#D6AD55]/40 bg-[#30204D]/30 px-5 py-2.5 text-sm font-medium text-[#F4F1EA] transition-colors hover:border-[#D6AD55] hover:bg-[#30204D]/50 whitespace-nowrap"
            >
              <UserCheck className="h-4 w-4 text-[#D6AD55]" />
              Enter Demo Performer Mode
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-[#8F8A81]">
            Demo mode runs locally with server-issued session tokens and does not simulate real payments or Supabase cloud credentials.
          </p>
        </div>
      </div>
    </div>
  );
}
