import { ArrowLeft, Heart, Lock, Play, ShieldCheck } from 'lucide-react';
import { EffectArtwork } from '../components/EffectArtwork';
import { canAccessEffect } from '../engine/effectEngine';
import type { AuthUser, EffectDefinition } from '../engine/types';

interface EffectDetailViewProps {
  user: AuthUser;
  effect: EffectDefinition;
  isFavourite: boolean;
  onBack: () => void;
  onToggleFavourite: () => void;
  onStartPerformance: () => void;
  onOpenPractice: () => void;
  onOpenSubscription: () => void;
}

export function EffectDetailView({
  user,
  effect,
  isFavourite,
  onBack,
  onToggleFavourite,
  onStartPerformance,
  onOpenPractice,
  onOpenSubscription,
}: EffectDetailViewProps) {
  const unlocked = canAccessEffect(user.tier, effect.requiredTier);

  return (
    <div className="space-y-8 animate-enigma-enter">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium text-[#A8A39A] hover:text-[#D6AD55]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Library
      </button>

      <section className="grid items-stretch overflow-hidden rounded-2xl border border-[#D6AD55]/20 bg-[#12131A] lg:grid-cols-12">
        <div className="relative min-h-[240px] lg:col-span-5">
          <EffectArtwork effect={effect} className="h-full w-full" />
        </div>
        <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
          <div>
            <p className="text-xs text-[#D6AD55]">
              {effect.category} · {effect.difficulty} · {effect.durationMinutes} min ·{' '}
              <span className="capitalize">{effect.requiredTier} tier</span>
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-[#F4F1EA]">{effect.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#B5AFA5]">{effect.summary}</p>
            <p className="mt-4 inline-flex items-center gap-2 text-xs text-[#9A958C]">
              <ShieldCheck className="h-4 w-4 text-[#D6AD55]" />
              {effect.performer.transparencyNote}
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {unlocked ? (
              <button
                type="button"
                onClick={onStartPerformance}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#D6AD55] px-6 py-2.5 text-sm font-semibold text-[#08090D] hover:bg-[#E8C77B] whitespace-nowrap"
              >
                <Play className="h-4 w-4" />
                Start Performance
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenSubscription}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#D6AD55] px-6 py-2.5 text-sm font-semibold text-[#08090D] hover:bg-[#E8C77B] whitespace-nowrap"
              >
                <Lock className="h-4 w-4" />
                Upgrade to Unlock
              </button>
            )}
            <button
              type="button"
              onClick={onOpenPractice}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/15 bg-[#171820] px-5 py-2.5 text-sm font-medium text-[#F4F1EA] hover:border-[#D6AD55]/50 whitespace-nowrap"
            >
              Rehearse in Practice Mode
            </button>
            <button
              type="button"
              onClick={onToggleFavourite}
              className="inline-flex min-h-[46px] items-center gap-2 rounded-lg border border-white/15 bg-[#171820] px-4 py-2.5 text-sm text-[#F4F1EA] hover:border-[#D6AD55]/50 whitespace-nowrap"
            >
              <Heart className={`h-4 w-4 ${isFavourite ? 'fill-[#D6AD55] text-[#D6AD55]' : ''}`} />
              {isFavourite ? 'Saved' : 'Save'}
            </button>
          </div>
        </div>
      </section>

      {/* Separated Performer vs Spectator Documentation */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="charcoal-card rounded-2xl p-6 sm:p-7">
          <p className="text-xs font-medium text-[#D6AD55]">Performer-Facing Briefing</p>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#F4F1EA]">
            {effect.performer.methodTitle}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#B5AFA5]">{effect.performer.methodSummary}</p>
          <ol className="mt-5 space-y-3 border-t border-white/8 pt-5 text-sm text-[#E6E0D4]">
            {effect.performer.instructions.map((step, i) => (
              <li key={i} className="flex gap-3">
                <span className="font-mono text-xs tabular-nums text-[#D6AD55]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="obsidian-surface rounded-2xl p-6 sm:p-7">
          <p className="text-xs font-medium text-[#9A958C]">Spectator-Facing Preview</p>
          <h3 className="mt-1 font-display text-xl font-semibold text-[#F4F1EA]">
            {effect.spectator.headline}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-[#B5AFA5]">{effect.spectator.instruction}</p>
          <ul className="mt-5 space-y-3 border-t border-white/8 pt-5 text-sm text-[#C8C3B9]">
            {effect.spectator.steps.map((line, i) => (
              <li key={i} className="flex gap-3">
                <span className="font-mono text-xs tabular-nums text-[#9A958C]">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="leading-relaxed">{line}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 border-t border-white/8 pt-4 font-display text-xs tracking-wide text-[#D6AD55]">
            Reveal lead-in: “{effect.spectator.revealLeadIn}”
          </p>
        </section>
      </div>
    </div>
  );
}
