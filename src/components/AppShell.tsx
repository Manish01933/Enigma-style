import {
  BookOpen,
  CreditCard,
  EyeOff,
  Heart,
  Home,
  LayoutGrid,
  Play,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { BrandMark } from './BrandMark';
import type { AppRoute, AuthUser } from '../engine/types';

interface AppShellProps {
  route: AppRoute;
  pageTitle: string;
  user: AuthUser;
  favouritesCount: number;
  onNavigate: (route: AppRoute) => void;
  onQuickStart: () => void;
  children: ReactNode;
}

const SIDEBAR_ITEMS: Array<{ route: AppRoute; label: string; icon: typeof Home }> = [
  { route: 'dashboard', label: 'Home', icon: Home },
  { route: 'invisible', label: 'ENIGMA Invisible', icon: EyeOff },
  { route: 'mentalist', label: 'AI Mentalist', icon: Sparkles },
  { route: 'library', label: 'Effects Library', icon: LayoutGrid },
  { route: 'practice', label: 'Practice Mode', icon: Play },
  { route: 'academy', label: 'Academy', icon: BookOpen },
  { route: 'favourites', label: 'Favourites', icon: Heart },
  { route: 'subscription', label: 'Membership', icon: CreditCard },
  { route: 'profile', label: 'Profile', icon: User },
  { route: 'admin', label: 'Admin Console', icon: Shield },
];

const MOBILE_TABS: Array<{ route: AppRoute; label: string; icon: typeof Home }> = [
  { route: 'dashboard', label: 'Home', icon: Home },
  { route: 'invisible', label: 'Invisible', icon: EyeOff },
  { route: 'mentalist', label: 'Mentalist', icon: Sparkles },
  { route: 'library', label: 'Library', icon: LayoutGrid },
  { route: 'profile', label: 'Profile', icon: User },
];

export function AppShell({
  route,
  pageTitle,
  user,
  favouritesCount,
  onNavigate,
  onQuickStart,
  children,
}: AppShellProps) {
  return (
    <div className="relative z-10 flex min-h-screen bg-[#08090D] text-[#F4F1EA]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-white/8 bg-[#0C0D14] lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="flex h-16 items-center gap-3 border-b border-white/8 px-6">
          <BrandMark size={26} />
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="font-display text-base font-semibold tracking-[0.24em] text-[#F4F1EA] whitespace-nowrap"
          >
            ENIGMA
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Primary navigation">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              route === item.route ||
              (item.route === 'library' && route === 'detail') ||
              (item.route === 'mentalist' && (route === 'session' || route === 'reveal'));
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                className={`flex min-h-[42px] w-full items-center justify-between rounded-lg px-3.5 py-2 text-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#30204D]/55 text-[#F4F1EA]'
                    : 'text-[#A8A39A] hover:bg-white/[0.04] hover:text-[#F4F1EA]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? 'text-[#D6AD55]' : 'text-[#8F8A81]'}`}
                    strokeWidth={1.7}
                  />
                  <span>{item.label}</span>
                </span>
                {item.route === 'favourites' && favouritesCount > 0 && (
                  <span className="font-mono text-xs tabular-nums text-[#D6AD55]">{favouritesCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/8 p-4">
          <button
            type="button"
            onClick={() => onNavigate('subscription')}
            className="w-full rounded-xl border border-[#D6AD55]/25 bg-[#171820] px-4 py-3 text-left transition-colors hover:border-[#D6AD55]/55"
          >
            <div className="flex items-center justify-between text-xs">
              <span className="truncate font-medium text-[#F4F1EA]">{user.stageName || user.displayName}</span>
              <span className="capitalize text-[#D6AD55]">{user.tier}</span>
            </div>
            <p className="mt-1 text-[11px] text-[#8F8A81]">
              {user.isDemo ? 'Demo workspace · Local sync' : 'Authenticated session'}
            </p>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar (Compact 56px on mobile, 64px on desktop) */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b border-white/8 bg-[#08090D]/90 px-4 backdrop-blur-md sm:px-6 lg:h-16 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              aria-label="Go to ENIGMA home"
              className="flex items-center gap-2 lg:hidden shrink-0"
            >
              <BrandMark size={22} />
            </button>
            <div className="flex min-w-0 items-center gap-2 text-sm">
              <span className="hidden text-[#8F8A81] lg:inline">ENIGMA</span>
              <span className="hidden text-[#8F8A81] lg:inline" aria-hidden="true">/</span>
              <h1 className="truncate font-medium text-[#F4F1EA]">{pageTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onQuickStart}
              className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[#D6AD55] px-4 py-1.5 text-xs font-semibold text-[#08090D] transition-colors hover:bg-[#E8C77B] whitespace-nowrap shrink-0"
            >
              Quick Start
            </button>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar (56px compact, <= 15% combined with 56px header = 112px / 844px = 13.2%) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-14 grid-cols-5 items-center border-t border-white/10 bg-[#0C0D14]/95 pb-safe backdrop-blur-md lg:hidden"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = route === tab.route;
          return (
            <button
              key={tab.route}
              type="button"
              onClick={() => onNavigate(tab.route)}
              className={`flex h-full min-h-[44px] flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
                active ? 'text-[#D6AD55]' : 'text-[#9A958C]'
              }`}
            >
              <Icon className="h-[19px] w-[19px]" strokeWidth={active ? 2 : 1.6} />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
