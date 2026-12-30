import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, RotateCcw, ShieldCheck } from 'lucide-react';
import { SecretInputForm } from '../components/SecretInputForm';
import { canAccessEffect } from '../engine/effectEngine';
import type { AuthUser, EffectDefinition, PerformanceSession, SecretPayload } from '../engine/types';

interface InvisibleViewProps {
  user: AuthUser;
  effects: EffectDefinition[];
  session: PerformanceSession | null;
  selectedEffectId: string;
  draft: Partial<SecretPayload>;
  error?: string;
  onSelectEffect: (effectId: string) => void;
  onDraftChange: (draft: Partial<SecretPayload>) => void;
  onArmSecret: (effectId: string, mode: 'invisible') => void;
  onStartRoutine: () => void;
  onRevealResult: () => void;
  onResetSession: () => void;
  onReturnHome: () => void;
  onOpenSubscription: () => void;
}

export function InvisibleView({
  user,
  effects,
  session,
  selectedEffectId,
  draft,
  error,
  onSelectEffect,
  onDraftChange,
  onArmSecret,
  onStartRoutine,
  onRevealResult,
  onResetSession,
  onReturnHome,
  onOpenSubscription,
}: InvisibleViewProps) {
  const [discreetDim, setDiscreetDim] = useState(false);
  const selectedEffect = effects.find((e) => e.id === selectedEffectId) || effects[0];
  const unlocked = canAccessEffect(user.tier, selectedEffect.requiredTier);
  const isArmed = Boolean(session && session.effectId === selectedEffect.id && session.secret);
  const isPerforming = Boolean(session && session.effectId === selectedEffect.id && session.status === 'performing');
  const isRevealed = Boolean(session && session.effectId === selectedEffect.id && session.status === 'revealed');

  return (
    <div className={`space-y-6 animate-enigma-enter transition-opacity ${discreetDim ? 'opacity-80' : 'opacity-100'}`}>
      {/* Explicit Control Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs text-[#D6AD55]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Authenticated Performer Console
          </p>
          <h2 className="mt-1 font-display text-2xl font-semibold text-[#F4F1EA]">ENIGMA Invisible</h2>
          <p className="mt-1 max-w-2xl text-sm text-[#9A958C]">
            A low-glare, explicit performer-operated interface for preparing secret predictions, starting a routine, revealing on cue, and resetting cleanly. No covert recording or spectator data collection occurs.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDiscreetDim((d) => !d)}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/12 bg-[#12131A] px-3.5 text-xs font-medium text-[#C8C3B9] hover:border-[#D6AD55]/45 whitespace-nowrap"
          >
            {discreetDim ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
            {discreetDim ? 'Normal Contrast' : 'Low-Glare Dim'}
          </button>
          <button
            type="button"
            onClick={onReturnHome}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/12 bg-[#12131A] px-3.5 text-xs font-medium text-[#F4F1EA] hover:border-[#D6AD55]/50 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to App
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Effect Selector */}
        <section className="space-y-3 lg:col-span-4">
          <h3 className="text-xs font-medium text-[#9A958C]">1. Select Routine</h3>
          <div className="space-y-1.5 rounded-xl border border-white/8 bg-[#0E0F15] p-2">
            {effects.map((effect) => {
              const active = effect.id === selectedEffect.id;
              const accessible = canAccessEffect(user.tier, effect.requiredTier);
              return (
                <button
                  key={effect.id}
                  type="button"
                  onClick={() => onSelectEffect(effect.id)}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3.5 py-2 text-left text-sm transition-colors ${
                    active
                      ? 'bg-[#30204D]/55 text-[#F4F1EA]'
                      : 'text-[#A8A39A] hover:bg-white/[0.03] hover:text-[#F4F1EA]'
                  }`}
                >
                  <span className="truncate font-medium">{effect.title}</span>
                  <span className={`text-xs capitalize ${accessible ? 'text-[#8F8A81]' : 'text-[#D6AD55]'}`}>
                    {accessible ? effect.category : effect.requiredTier}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Secret Input & Control Actions */}
        <section className="space-y-6 lg:col-span-8">
          <div className="obsidian-surface rounded-2xl p-6 sm:p-8">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-4">
              <div>
                <p className="text-xs text-[#9A958C]">2. Performer-Only Secret Entry</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#F4F1EA]">
                  {selectedEffect.title}
                </h3>
              </div>
              <span className="text-xs text-[#D6AD55]">
                State: {isRevealed ? 'Revealed' : isPerforming ? 'Performing' : isArmed ? 'Armed' : 'Standby'}
              </span>
            </div>

            {!unlocked ? (
              <div className="py-8 text-center">
                <p className="text-sm text-[#C8C3B9]">
                  {selectedEffect.title} requires the <span className="capitalize text-[#D6AD55]">{selectedEffect.requiredTier}</span> tier.
                </p>
                <button
                  type="button"
                  onClick={onOpenSubscription}
                  className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D6AD55] px-6 text-sm font-semibold text-[#08090D]"
                >
                  View Membership Plans
                </button>
              </div>
            ) : (
              <SecretInputForm
                effect={selectedEffect}
                draft={draft}
                onChange={onDraftChange}
                onArm={() => onArmSecret(selectedEffect.id, 'invisible')}
                error={error}
                submitLabel={isArmed ? 'Update Armed Prediction' : 'Arm Prediction'}
                maskByDefault={true}
              />
            )}
          </div>

          {/* 3. Explicit Performance Controls */}
          <div className="charcoal-card rounded-2xl p-6">
            <p className="mb-4 text-xs text-[#9A958C]">3. Live Session Controls</p>
            <div className="grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                disabled={!isArmed}
                onClick={onStartRoutine}
                className="min-h-[48px] rounded-lg border border-[#D6AD55]/45 bg-[#30204D]/35 px-4 text-sm font-medium text-[#F4F1EA] transition-colors hover:bg-[#30204D]/60 disabled:cursor-not-allowed disabled:opacity-35"
              >
                Start Routine
              </button>
              <button
                type="button"
                disabled={!isArmed}
                onClick={onRevealResult}
                className="min-h-[48px] rounded-lg bg-[#D6AD55] px-4 text-sm font-semibold text-[#08090D] transition-colors hover:bg-[#E8C77B] disabled:cursor-not-allowed disabled:opacity-35"
              >
                Reveal Result
              </button>
              <button
                type="button"
                onClick={onResetSession}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#08090D] px-4 text-sm font-medium text-[#C8C3B9] transition-colors hover:border-white/30 hover:text-[#F4F1EA]"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Session
              </button>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-[#8F8A81]">
              Starting a routine switches to the clean Spectator Stage screen where the secret entry stays completely concealed until you trigger Reveal Result.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
