import { useState } from 'react';
import { ArrowLeft, Eye, Lock, RotateCcw, Sparkles } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { SecretInputForm } from '../components/SecretInputForm';
import { getSpectatorViewModel } from '../engine/effectEngine';
import type { EffectDefinition, PerformanceSession, SecretPayload } from '../engine/types';

interface PerformanceViewProps {
  effect: EffectDefinition;
  session: PerformanceSession;
  draft: Partial<SecretPayload>;
  error?: string;
  onDraftChange: (draft: Partial<SecretPayload>) => void;
  onArmSecret: () => void;
  onStartPerforming: () => void;
  onRequestReveal: () => void;
  onReset: () => void;
  onBack: () => void;
}

export function PerformanceView({
  effect,
  session,
  draft,
  error,
  onDraftChange,
  onArmSecret,
  onStartPerforming,
  onRequestReveal,
  onReset,
  onBack,
}: PerformanceViewProps) {
  const [panelTab, setPanelTab] = useState<'performer' | 'spectator'>(
    session.status === 'performing' ? 'spectator' : 'performer'
  );

  // Strict view-model isolation: spectator view NEVER receives the secret before reveal
  const spectatorView = getSpectatorViewModel(effect, session);
  const isArmed = Boolean(session.secret);

  const handleArmAndKeepControl = () => {
    onArmSecret();
  };

  const handleStartStage = () => {
    onStartPerforming();
    setPanelTab('spectator');
  };

  return (
    <div className="space-y-6 animate-enigma-enter">
      {/* Top Session Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#12131A] px-3 text-xs font-medium text-[#C8C3B9] hover:border-[#D6AD55]/45 whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Exit
          </button>
          <div>
            <h2 className="font-display text-xl font-semibold text-[#F4F1EA]">{effect.title}</h2>
            <p className="text-xs text-[#9A958C]">
              Session state:{' '}
              <span className="capitalize text-[#D6AD55]">{session.status}</span>
            </p>
          </div>
        </div>

        {/* Clean Segmented Toggle between Performer & Spectator Views */}
        <div className="flex items-center gap-1 rounded-lg bg-[#12131A] p-1" role="tablist" aria-label="Session perspective">
          <button
            type="button"
            role="tab"
            aria-selected={panelTab === 'performer'}
            onClick={() => setPanelTab('performer')}
            className={`min-h-[38px] rounded-md px-4 text-xs font-medium transition-colors whitespace-nowrap ${
              panelTab === 'performer' ? 'bg-[#30204D] text-[#F4F1EA]' : 'text-[#9A958C] hover:text-[#F4F1EA]'
            }`}
          >
            Performer Control
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={panelTab === 'spectator'}
            onClick={() => setPanelTab('spectator')}
            className={`min-h-[38px] rounded-md px-4 text-xs font-medium transition-colors whitespace-nowrap ${
              panelTab === 'spectator' ? 'bg-[#D6AD55] text-[#08090D]' : 'text-[#9A958C] hover:text-[#F4F1EA]'
            }`}
          >
            Spectator Stage
          </button>
        </div>
      </div>

      {panelTab === 'performer' ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="obsidian-surface rounded-2xl p-6 sm:p-8 lg:col-span-8">
            <div className="mb-5 flex items-center justify-between gap-2 border-b border-white/8 pb-4">
              <div>
                <p className="text-xs text-[#D6AD55]">Private Performer Panel</p>
                <h3 className="mt-1 font-display text-lg font-semibold text-[#F4F1EA]">
                  Step 1 · Prepare Prediction
                </h3>
              </div>
              {isArmed && (
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
                  <Lock className="h-3.5 w-3.5" />
                  Sealed & Armed
                </span>
              )}
            </div>

            <SecretInputForm
              effect={effect}
              draft={draft}
              onChange={onDraftChange}
              onArm={handleArmAndKeepControl}
              error={error}
              submitLabel={isArmed ? 'Update Sealed Prediction' : 'Arm Prediction'}
            />
          </div>

          <div className="flex flex-col justify-between gap-6 lg:col-span-4">
            <div className="charcoal-card rounded-2xl p-6 space-y-4">
              <p className="text-xs text-[#9A958C]">Step 2 · Run & Reveal</p>
              <button
                type="button"
                disabled={!isArmed}
                onClick={handleStartStage}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg border border-[#D6AD55]/45 bg-[#30204D]/40 px-4 text-sm font-medium text-[#F4F1EA] hover:bg-[#30204D]/65 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Eye className="h-4 w-4 text-[#D6AD55]" />
                Show Spectator Stage
              </button>
              <button
                type="button"
                disabled={!isArmed}
                onClick={onRequestReveal}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#D6AD55] px-4 text-sm font-semibold text-[#08090D] hover:bg-[#E8C77B] disabled:cursor-not-allowed disabled:opacity-35"
              >
                <Sparkles className="h-4 w-4" />
                Reveal Prediction Now
              </button>
              <button
                type="button"
                onClick={onReset}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border border-white/12 bg-[#08090D] px-4 text-xs font-medium text-[#C8C3B9] hover:border-white/30"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Session
              </button>
            </div>

            <div className="rounded-xl border border-white/8 bg-[#12131A] p-5 text-xs leading-relaxed text-[#9A958C]">
              <p className="font-medium text-[#E6E0D4]">Quick Pacing Reminder</p>
              <p className="mt-1.5">{effect.performer.instructions[2] || effect.performer.methodSummary}</p>
            </div>
          </div>
        </div>
      ) : (
        /* SPECTATOR STAGE VIEW — Strictly zero secret text rendered while unrevealed */
        <section
          data-testid="spectator-stage"
          className="relative flex min-h-[540px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-[#D6AD55]/25 bg-gradient-to-b from-[#0C0D14] via-[#120E1D] to-[#08090D] px-6 py-12 text-center sm:px-12"
        >
          <div className="flex flex-col items-center gap-3">
            <BrandMark size={40} />
            <span className="font-display text-xs tracking-[0.28em] text-[#D6AD55]/85">ENIGMA</span>
          </div>

          <div className="my-10 max-w-2xl space-y-6">
            <p className="text-xs tracking-[0.22em] text-[#9A958C]">
              {spectatorView.isArmed ? 'Prediction Sealed' : 'Awaiting Performer Setup'}
            </p>
            <h3 className="font-display text-3xl font-semibold leading-tight text-[#F4F1EA] sm:text-5xl">
              {spectatorView.headline}
            </h3>
            <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#C8C3B9] sm:text-base">
              {spectatorView.instruction}
            </p>

            <div className="mx-auto grid max-w-xl gap-3 pt-4 text-left">
              {spectatorView.steps.map((line, i) => (
                <div
                  key={i}
                  className="flex items-start gap-4 rounded-xl border border-white/8 bg-[#08090D]/55 px-4 py-3.5"
                >
                  <span className="font-mono text-xs tabular-nums text-[#D6AD55]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm text-[#E6E0D4]">{line}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setPanelTab('performer')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#08090D]/70 px-4 text-xs text-[#A8A39A] hover:border-[#D6AD55]/45 hover:text-[#F4F1EA]"
            >
              <Lock className="h-3.5 w-3.5" />
              Performer Control
            </button>
            {isArmed && (
              <button
                type="button"
                onClick={onRequestReveal}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D6AD55] px-5 text-xs font-semibold text-[#08090D] hover:bg-[#E8C77B]"
              >
                Reveal Sealed Prediction
              </button>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
