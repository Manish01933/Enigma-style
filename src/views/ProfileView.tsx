import { useState } from 'react';
import { LogOut, Trash2 } from 'lucide-react';
import type { AuthUser } from '../engine/types';
import type { UserPreferences } from '../lib/storage';

interface ProfileViewProps {
  user: AuthUser;
  preferences: UserPreferences;
  historyCount: number;
  supabaseConfigured: boolean;
  onUpdatePreferences: (next: UserPreferences) => void;
  onClearHistory: () => void;
  onSignOut: () => void;
}

export function ProfileView({
  user,
  preferences,
  historyCount,
  supabaseConfigured,
  onUpdatePreferences,
  onClearHistory,
  onSignOut,
}: ProfileViewProps) {
  const [stageName, setStageName] = useState(preferences.stageName);
  const [defaultVenue, setDefaultVenue] = useState(preferences.defaultVenue);
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdatePreferences({
      ...preferences,
      stageName: stageName.trim() || user.displayName,
      defaultVenue: defaultVenue.trim() || 'Intimate Parlor',
    });
    setSavedMsg('Performer settings saved.');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <div className="space-y-8 animate-enigma-enter">
      <div className="border-b border-white/10 pb-6">
        <h2 className="font-display text-3xl font-semibold text-[#F4F1EA]">Profile & Settings</h2>
        <p className="mt-1.5 text-sm text-[#9A958C]">
          Manage your stage identity, visual preferences, and offline session history.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="charcoal-card rounded-2xl p-6 sm:p-8 lg:col-span-7">
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label htmlFor="pref-stage" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
                Stage Name
              </label>
              <input
                id="pref-stage"
                type="text"
                value={stageName}
                onChange={(e) => setStageName(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-4 py-2.5 text-sm text-[#F4F1EA] focus:border-[#D6AD55] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="pref-venue" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
                Default Venue Label
              </label>
              <input
                id="pref-venue"
                type="text"
                value={defaultVenue}
                onChange={(e) => setDefaultVenue(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-4 py-2.5 text-sm text-[#F4F1EA] focus:border-[#D6AD55] focus:outline-none"
              />
            </div>

            <div className="space-y-3 border-t border-white/8 pt-5">
              <label className="flex cursor-pointer items-center justify-between gap-4">
                <div>
                  <span className="block text-sm font-medium text-[#F4F1EA]">Ambient Gold Particles</span>
                  <span className="text-xs text-[#9A958C]">Subtle drifting atmosphere on stage and reveal views</span>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.showParticles}
                  onChange={(e) => onUpdatePreferences({ ...preferences, showParticles: e.target.checked })}
                  className="h-5 w-5 accent-[#D6AD55]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-4">
                <div>
                  <span className="block text-sm font-medium text-[#F4F1EA]">Reduced Motion</span>
                  <span className="text-xs text-[#9A958C]">Disable canvas particles and cinematic reveal transitions</span>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.reducedMotion}
                  onChange={(e) =>
                    onUpdatePreferences({
                      ...preferences,
                      reducedMotion: e.target.checked,
                      showParticles: e.target.checked ? false : preferences.showParticles,
                    })
                  }
                  className="h-5 w-5 accent-[#D6AD55]"
                />
              </label>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center rounded-lg bg-[#D6AD55] px-6 text-sm font-semibold text-[#08090D] hover:bg-[#E8C77B]"
              >
                Save Preferences
              </button>
              {savedMsg && <span className="text-xs text-emerald-300">{savedMsg}</span>}
            </div>
          </form>
        </section>

        <section className="space-y-5 lg:col-span-5">
          <div className="obsidian-surface rounded-2xl p-6 space-y-3 text-sm">
            <h3 className="font-display text-lg font-semibold text-[#F4F1EA]">Account Overview</h3>
            <div className="flex justify-between border-b border-white/8 pb-2.5 text-xs">
              <span className="text-[#9A958C]">Email</span>
              <span className="text-[#F4F1EA]">{user.email}</span>
            </div>
            <div className="flex justify-between border-b border-white/8 pb-2.5 text-xs">
              <span className="text-[#9A958C]">Membership</span>
              <span className="capitalize text-[#D6AD55]">{user.tier}</span>
            </div>
            <div className="flex justify-between border-b border-white/8 pb-2.5 text-xs">
              <span className="text-[#9A958C]">Cloud Persistence</span>
              <span className="text-[#F4F1EA]">
                {supabaseConfigured ? 'Supabase Active' : 'Local Demo Mode'}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-[#9A958C]">Saved Logs</span>
              <span className="font-mono tabular-nums text-[#F4F1EA]">{historyCount}</span>
            </div>
          </div>

          <div className="charcoal-card rounded-2xl p-6 space-y-3">
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#08090D] px-4 text-xs font-medium text-[#C8C3B9] hover:border-red-400/50 hover:text-red-200"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Local History & Checklists
            </button>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg border border-[#D6AD55]/35 bg-[#30204D]/25 px-4 text-xs font-medium text-[#F4F1EA] hover:border-[#D6AD55]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#D6AD55]" />
              Sign Out
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
