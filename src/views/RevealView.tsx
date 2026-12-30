import { useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { GoldParticles } from '../components/GoldParticles';
import { ZenerGlyph } from '../components/ZenerGlyph';
import { formatRevealPayload } from '../engine/effectEngine';
import type { EffectDefinition, PerformanceSession } from '../engine/types';

interface RevealViewProps {
  effect: EffectDefinition;
  session: PerformanceSession;
  particlesEnabled: boolean;
  onResetAndRepeat: () => void;
  onReturnToDashboard: () => void;
}

export function RevealView({
  effect,
  session,
  particlesEnabled,
  onResetAndRepeat,
  onReturnToDashboard,
}: RevealViewProps) {
  const [replayKey, setReplayKey] = useState(0);

  if (!session.secret) {
    return (
      <div className="obsidian-surface rounded-2xl p-10 text-center">
        <p className="font-display text-xl text-[#F4F1EA]">No prediction is currently armed.</p>
        <button
          type="button"
          onClick={onResetAndRepeat}
          className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#D6AD55] px-6 text-sm font-semibold text-[#08090D]"
        >
          Start a New Routine
        </button>
      </div>
    );
  }

  const reveal = formatRevealPayload(effect, session.secret);

  return (
    <div className="relative flex min-h-[600px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-[#D6AD55]/35 bg-gradient-to-b from-[#0A0B12] via-[#1C142B] to-[#08090D] px-6 py-12 text-center sm:px-12">
      <GoldParticles enabled={particlesEnabled} density="reveal" />

      <div className="relative z-10 flex flex-col items-center gap-3">
        <BrandMark size={42} />
        <p className="font-display text-xs tracking-[0.28em] text-[#D6AD55]">ENIGMA · {effect.title}</p>
      </div>

      <div key={replayKey} className="relative z-10 my-10 flex w-full max-w-3xl flex-col items-center">
        <p className="text-sm text-[#C8C3B9] sm:text-base">{reveal.displayTitle}</p>
        <div className="my-6 h-px w-32 bg-[#D6AD55]/75 animate-enigma-line" aria-hidden="true" />

        {reveal.drawingDataUrl ? (
          <div className="animate-enigma-reveal space-y-5">
            <div className="overflow-hidden rounded-2xl border border-[#D6AD55]/45 bg-[#08090D] p-3">
              <img
                src={reveal.drawingDataUrl}
                alt={reveal.mainValue}
                className="max-h-72 w-auto rounded-xl object-contain"
              />
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-[0.08em] gold-shimmer-text sm:text-4xl">
              {reveal.mainValue}
            </h2>
          </div>
        ) : effect.secretInputType === 'symbol' ? (
          <div className="animate-enigma-reveal flex flex-col items-center gap-5">
            <div className="flex h-36 w-36 items-center justify-center rounded-full border border-[#D6AD55]/45 bg-[#08090D]/75">
              <ZenerGlyph symbol={reveal.mainValue} size={84} />
            </div>
            <h2 className="font-display text-4xl font-semibold tracking-[0.16em] gold-shimmer-text sm:text-6xl">
              {reveal.mainValue.toUpperCase()}
            </h2>
          </div>
        ) : effect.secretInputType === 'colour' ? (
          <div className="animate-enigma-reveal flex flex-col items-center gap-6">
            <div
              className="h-36 w-36 rounded-2xl border border-[#D6AD55]/60 sm:h-44 sm:w-44"
              style={{ backgroundColor: reveal.accentColor || '#D6AD55' }}
              aria-hidden="true"
            />
            <h2 className="font-display text-4xl font-semibold tracking-[0.1em] gold-shimmer-text sm:text-6xl">
              {reveal.mainValue}
            </h2>
          </div>
        ) : effect.secretInputType === 'triple' ? (
          <div className="animate-enigma-reveal grid w-full gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-[#D6AD55]/35 bg-[#08090D]/75 p-5">
              <p className="text-xs text-[#9A958C]">Destination</p>
              <p className="mt-2 font-display text-2xl font-semibold gold-shimmer-text">
                {reveal.mainValue}
              </p>
            </div>
            <div className="rounded-xl border border-[#D6AD55]/35 bg-[#08090D]/75 p-5">
              <p className="text-xs text-[#9A958C]">Number</p>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums gold-shimmer-text">
                {reveal.subValues[0]}
              </p>
            </div>
            <div className="rounded-xl border border-[#D6AD55]/35 bg-[#08090D]/75 p-5">
              <p className="text-xs text-[#9A958C]">Final Word</p>
              <p className="mt-2 font-display text-2xl font-semibold gold-shimmer-text">
                {reveal.subValues[1]}
              </p>
            </div>
          </div>
        ) : (
          <h2
            data-testid="reveal-value"
            className="animate-enigma-reveal font-display text-5xl font-bold tracking-[0.14em] gold-shimmer-text break-words sm:text-7xl"
          >
            {reveal.mainValue}
          </h2>
        )}

        <div className="my-6 h-px w-32 bg-[#D6AD55]/75 animate-enigma-line" aria-hidden="true" />
        <p className="text-xs text-[#9A958C]">{reveal.footerNote}</p>
      </div>

      <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setReplayKey((k) => k + 1)}
          className="inline-flex min-h-[42px] items-center rounded-lg border border-[#D6AD55]/40 bg-[#08090D]/75 px-4 text-xs font-medium text-[#D6AD55] hover:bg-[#D6AD55]/10"
        >
          Replay Reveal
        </button>
        <button
          type="button"
          onClick={onResetAndRepeat}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D6AD55] px-5 text-xs font-semibold text-[#08090D] hover:bg-[#E8C77B]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset & Perform Again
        </button>
        <button
          type="button"
          onClick={onReturnToDashboard}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/15 bg-[#08090D]/75 px-4 text-xs font-medium text-[#F4F1EA] hover:border-white/35"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return Home
        </button>
      </div>
    </div>
  );
}
