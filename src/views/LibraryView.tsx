import { useState } from 'react';
import { ArrowRight, Heart, Lock, Search } from 'lucide-react';
import { EffectArtwork } from '../components/EffectArtwork';
import { EFFECT_CATEGORIES } from '../engine/effectsCatalog';
import { canAccessEffect, filterEffects } from '../engine/effectEngine';
import type {
  AuthUser,
  EffectCategory,
  EffectDefinition,
  EffectDifficulty,
  SubscriptionTier,
} from '../engine/types';

interface LibraryViewProps {
  user: AuthUser;
  effects: EffectDefinition[];
  favourites: string[];
  initialCategory?: 'All' | EffectCategory;
  onOpenEffect: (effectId: string) => void;
  onStartEffect: (effectId: string) => void;
  onToggleFavourite: (effectId: string) => void;
  onOpenSubscription: () => void;
}

export function LibraryView({
  user,
  effects,
  favourites,
  initialCategory = 'All',
  onOpenEffect,
  onStartEffect,
  onToggleFavourite,
  onOpenSubscription,
}: LibraryViewProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | EffectCategory>(initialCategory);
  const [difficulty, setDifficulty] = useState<'All' | EffectDifficulty>('All');
  const [tier, setTier] = useState<'All' | SubscriptionTier>('All');

  const results = filterEffects(effects, { query, category, difficulty, tier });

  return (
    <div className="space-y-7 animate-enigma-enter">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F4F1EA]">Effects Library</h2>
          <p className="mt-1.5 text-sm text-[#9A958C]">
            Explore modular routines across prediction, numerical, perception, and stagecraft categories.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-[#D6AD55]">
          {results.length} of {effects.length} routines
        </span>
      </div>

      {/* Filters */}
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-12">
          <div className="relative sm:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8F8A81]" />
            <input
              type="search"
              aria-label="Search effects"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search routines by title, category, or difficulty..."
              className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#12131A] pl-10 pr-4 text-sm text-[#F4F1EA] placeholder-[#6F6B64] focus:border-[#D6AD55] focus:outline-none"
            />
          </div>
          <select
            aria-label="Filter by difficulty"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as typeof difficulty)}
            className="min-h-[44px] rounded-lg border border-white/12 bg-[#12131A] px-3 text-sm text-[#F4F1EA] sm:col-span-3 focus:border-[#D6AD55] focus:outline-none"
          >
            <option value="All">All Difficulties</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Signature">Signature</option>
          </select>
          <select
            aria-label="Filter by membership tier"
            value={tier}
            onChange={(e) => setTier(e.target.value as typeof tier)}
            className="min-h-[44px] rounded-lg border border-white/12 bg-[#12131A] px-3 text-sm text-[#F4F1EA] sm:col-span-3 focus:border-[#D6AD55] focus:outline-none"
          >
            <option value="All">All Tiers</option>
            <option value="free">Free</option>
            <option value="pro">Pro</option>
            <option value="master">Master</option>
          </select>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {EFFECT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#D6AD55] text-[#08090D]'
                  : 'border border-white/10 bg-[#12131A] text-[#C8C3B9] hover:border-[#D6AD55]/45'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {results.length === 0 ? (
        <div className="charcoal-card rounded-xl p-10 text-center">
          <p className="text-sm text-[#F4F1EA]">No routines match your current filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setDifficulty('All');
              setTier('All');
            }}
            className="mt-4 inline-flex min-h-[40px] items-center rounded-lg border border-[#D6AD55]/40 px-4 text-xs font-medium text-[#D6AD55]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((effect) => {
            const unlocked = canAccessEffect(user.tier, effect.requiredTier);
            const isFav = favourites.includes(effect.id);
            return (
              <article
                key={effect.id}
                className="group charcoal-card flex flex-col overflow-hidden rounded-xl transition-colors hover:border-[#D6AD55]/40"
              >
                <div className="relative h-44 overflow-hidden">
                  <EffectArtwork effect={effect} className="h-full w-full" />
                  <button
                    type="button"
                    aria-label={isFav ? `Remove ${effect.title} from favourites` : `Add ${effect.title} to favourites`}
                    onClick={() => onToggleFavourite(effect.id)}
                    className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#08090D]/75 text-[#F4F1EA] hover:border-[#D6AD55]"
                  >
                    <Heart className={`h-4 w-4 ${isFav ? 'fill-[#D6AD55] text-[#D6AD55]' : ''}`} />
                  </button>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs text-[#9A958C]">
                    {effect.category} · {effect.difficulty} ·{' '}
                    <span className="capitalize text-[#D6AD55]">{effect.requiredTier}</span>
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F4F1EA]">{effect.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#A8A39A]">{effect.summary}</p>
                  <div className="mt-5 flex items-center justify-between border-t border-white/8 pt-4">
                    <button
                      type="button"
                      onClick={() => onOpenEffect(effect.id)}
                      className="min-h-[38px] text-xs font-medium text-[#C8C3B9] hover:text-[#D6AD55]"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      onClick={() => (unlocked ? onStartEffect(effect.id) : onOpenSubscription())}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#D6AD55]/15 px-3.5 text-xs font-semibold text-[#D6AD55] hover:bg-[#D6AD55] hover:text-[#08090D]"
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
      )}
    </div>
  );
}
