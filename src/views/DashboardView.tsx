import { ArrowRight, BookOpen, EyeOff, Heart, Lock, Play, Sparkles } from 'lucide-react';
import { EffectArtwork } from '../components/EffectArtwork';
import { EFFECT_CATEGORIES, HERO_STAGE_IMAGE } from '../engine/effectsCatalog';
import { canAccessEffect, formatDuration, getAccessibleEffectsCount } from '../engine/effectEngine';
import type {
  AppRoute,
  AuthUser,
  EffectCategory,
  EffectDefinition,
  PerformanceHistoryEntry,
} from '../engine/types';

interface DashboardViewProps {
  user: AuthUser;
  effects: EffectDefinition[];
  favourites: string[];
  history: PerformanceHistoryEntry[];
  onOpenEffect: (effectId: string) => void;
  onStartEffect: (effectId: string) => void;
  onToggleFavourite: (effectId: string) => void;
  onNavigate: (route: AppRoute) => void;
  onSelectCategory: (category: 'All' | EffectCategory) => void;
}

export function DashboardView({
  user,
  effects,
  favourites,
  history,
  onOpenEffect,
  onStartEffect,
  onToggleFavourite,
  onNavigate,
  onSelectCategory,
}: DashboardViewProps) {
  const featured = effects.filter((e) => e.featured).slice(0, 3);
  const accessibleCount = getAccessibleEffectsCount(effects, user.tier);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-10 animate-enigma-enter">
      {/* Hero Banner Split */}
      <section className="grid items-stretch overflow-hidden rounded-2xl border border-[#D6AD55]/20 bg-[#12131A] lg:grid-cols-12">
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-10">
          <div>
            <p className="text-xs font-medium text-[#D6AD55]">
              {greeting}, {user.stageName || user.displayName}
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight text-[#F4F1EA] sm:text-4xl">
              Prepare your next unforgettable reveal
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#B5AFA5]">
              Beyond What You See. Beyond What You Know. Launch our flagship Word Prediction routine or step into the discreet ENIGMA Invisible performer workspace.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={() => onStartEffect('word-prediction')}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#D6AD55] px-6 py-2.5 text-sm font-semibold text-[#08090D] transition-colors hover:bg-[#E8C77B] sm:w-auto whitespace-nowrap"
            >
              <Play className="h-4 w-4" />
              Launch Word Prediction
            </button>
            <button
              type="button"
              onClick={() => onNavigate('invisible')}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#171820] px-5 py-2.5 text-sm font-medium text-[#F4F1EA] transition-colors hover:border-[#D6AD55]/50 sm:w-auto whitespace-nowrap"
            >
              <EyeOff className="h-4 w-4 text-[#D6AD55]" />
              Open ENIGMA Invisible
            </button>
          </div>
        </div>

        <div className="relative min-h-[220px] lg:col-span-5 lg:min-h-0">
          <img
            src={HERO_STAGE_IMAGE}
            alt="Luxury midnight mentalism stage with metallic gold beams"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#12131A] via-transparent to-transparent lg:bg-gradient-to-l lg:from-transparent lg:via-[#12131A]/20 lg:to-[#12131A]"
          />
        </div>
      </section>

      {/* Full-width Studio Summary Strip */}
      <section className="grid grid-cols-2 divide-y divide-white/8 border-y border-white/10 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="px-4 py-5 first:pl-0">
          <p className="text-xs text-[#9A958C]">Plan Access</p>
          <p className="mt-1 font-display text-xl font-semibold capitalize text-[#D6AD55]">{user.tier}</p>
        </div>
        <div className="px-4 py-5">
          <p className="text-xs text-[#9A958C]">Unlocked Routines</p>
          <p className="mt-1 font-mono text-xl font-medium tabular-nums text-[#F4F1EA]">
            {accessibleCount} / {effects.length}
          </p>
        </div>
        <div className="px-4 py-5">
          <p className="text-xs text-[#9A958C]">Logged Performances</p>
          <p className="mt-1 font-mono text-xl font-medium tabular-nums text-[#F4F1EA]">{history.length}</p>
        </div>
        <div className="px-4 py-5">
          <p className="text-xs text-[#9A958C]">Saved Favourites</p>
          <p className="mt-1 font-mono text-xl font-medium tabular-nums text-[#F4F1EA]">{favourites.length}</p>
        </div>
      </section>

      {/* Featured Effects */}
      <section className="space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-semibold text-[#F4F1EA]">Featured Routines</h3>
            <p className="mt-1 text-sm text-[#9A958C]">
              Ready for offline rehearsal and live performer-controlled presentation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('library')}
            className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#D6AD55] transition-colors hover:text-[#E8C77B] whitespace-nowrap"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {featured.map((effect) => {
            const isFav = favourites.includes(effect.id);
            const unlocked = canAccessEffect(user.tier, effect.requiredTier);
            return (
              <article
                key={effect.id}
                className="group charcoal-card flex flex-col overflow-hidden rounded-xl transition-colors hover:border-[#D6AD55]/40"
              >
                <div className="relative h-48 overflow-hidden">
                  <EffectArtwork effect={effect} className="h-full w-full" />
                  <button
                    type="button"
                    aria-label={isFav ? `Remove ${effect.title} from favourites` : `Add ${effect.title} to favourites`}
                    onClick={() => onToggleFavourite(effect.id)}
                    className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#08090D]/75 text-[#F4F1EA] backdrop-blur-sm transition-colors hover:border-[#D6AD55]"
                  >
                    <Heart className={`h-4 w-4 ${isFav ? 'fill-[#D6AD55] text-[#D6AD55]' : ''}`} />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-[#9A958C]">
                    {effect.category} · {effect.difficulty} · {effect.durationMinutes} min
                  </p>
                  <h4 className="mt-2 font-display text-lg font-semibold text-[#F4F1EA]">{effect.title}</h4>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#A8A39A]">{effect.summary}</p>
                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/8 pt-4">
                    <button
                      type="button"
                      onClick={() => onOpenEffect(effect.id)}
                      className="min-h-[38px] text-xs font-medium text-[#C8C3B9] transition-colors hover:text-[#D6AD55] whitespace-nowrap"
                    >
                      Briefing
                    </button>
                    <button
                      type="button"
                      onClick={() => (unlocked ? onStartEffect(effect.id) : onNavigate('subscription'))}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#D6AD55]/15 px-3.5 text-xs font-semibold text-[#D6AD55] transition-colors hover:bg-[#D6AD55] hover:text-[#08090D] whitespace-nowrap"
                    >
                      {unlocked ? (
                        <>
                          Perform
                          <ArrowRight className="h-3.5 w-3.5" />
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          Upgrade
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Categories & Recent History */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <h3 className="font-display text-xl font-semibold text-[#F4F1EA]">Browse by Discipline</h3>
          <div className="divide-y divide-white/8 rounded-xl border border-white/8 bg-[#12131A]">
            {EFFECT_CATEGORIES.filter((c) => c !== 'All').map((category) => {
              const count = effects.filter((e) => e.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  className="flex min-h-[50px] w-full items-center justify-between px-5 py-3 text-left text-sm transition-colors hover:bg-white/[0.03]"
                >
                  <span className="text-[#E6E0D4]">{category}</span>
                  <span className="font-mono text-xs tabular-nums text-[#9A958C]">
                    {count} {count === 1 ? 'routine' : 'routines'}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('mentalist')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/12 px-4 text-xs font-medium text-[#F4F1EA] hover:border-[#D6AD55]/50 whitespace-nowrap"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#D6AD55]" />
              AI Mentalist Studio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('academy')}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/12 px-4 text-xs font-medium text-[#F4F1EA] hover:border-[#D6AD55]/50 whitespace-nowrap"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#D6AD55]" />
              Academy
            </button>
          </div>
        </div>

        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-semibold text-[#F4F1EA]">Recent Performances</h3>
            <span className="text-xs text-[#9A958C]">Local session log</span>
          </div>

          {history.length === 0 ? (
            <div className="charcoal-card rounded-xl p-8 text-center">
              <p className="text-sm text-[#C8C3B9]">No performances logged yet.</p>
              <p className="mt-1 text-xs text-[#8F8A81]">
                Complete your first reveal inside Word Prediction to record your session timing here.
              </p>
              <button
                type="button"
                onClick={() => onStartEffect('word-prediction')}
                className="mt-5 inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#D6AD55] px-4 text-xs font-semibold text-[#08090D]"
              >
                Start First Routine
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/8 bg-[#12131A]">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/8 text-xs text-[#8F8A81]">
                    <th className="px-4 py-3 font-medium">Routine</th>
                    <th className="px-4 py-3 font-medium">Mode</th>
                    <th className="px-4 py-3 font-medium">Preview</th>
                    <th className="px-4 py-3 text-right font-medium">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/6">
                  {history.slice(0, 6).map((item) => (
                    <tr key={item.id} className="transition-colors hover:bg-white/[0.02]">
                      <td className="px-4 py-3 font-medium text-[#F4F1EA]">{item.effectTitle}</td>
                      <td className="px-4 py-3 capitalize text-[#A8A39A]">{item.mode}</td>
                      <td className="px-4 py-3 text-[#C8C3B9]">{item.revealPreview || '—'}</td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#D6AD55]">
                        {formatDuration(item.durationSeconds)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
