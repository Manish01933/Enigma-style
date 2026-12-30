import { ArrowRight } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { HERO_STAGE_IMAGE } from '../engine/effectsCatalog';

interface SplashViewProps {
  onContinue: () => void;
  onSkipToDemo: () => void;
}

export function SplashView({ onContinue, onSkipToDemo }: SplashViewProps) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#08090D] px-6 py-12 text-center">
      <div className="absolute inset-0 z-0">
        <img
          src={HERO_STAGE_IMAGE}
          alt="ENIGMA obsidian stage illuminated by warm gold beams"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#08090D]/80 via-[#08090D]/70 to-[#08090D]"
        />
      </div>

      <div className="relative z-10 flex max-w-2xl flex-col items-center animate-enigma-enter">
        <BrandMark size={64} className="mb-8" />
        <h1 className="font-display text-5xl font-semibold tracking-[0.26em] gold-shimmer-text sm:text-6xl">
          ENIGMA
        </h1>
        <div className="my-6 h-px w-24 bg-[#D6AD55]/60 animate-enigma-line" aria-hidden="true" />
        <p className="font-display text-base tracking-[0.12em] text-[#E6E0D4] sm:text-lg">
          Beyond What You See. Beyond What You Know.
        </p>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#A8A39A]">
          A refined performance studio for modern mentalists built around transparent, performer-controlled routines, dramatic reveals, and disciplined stagecraft.
        </p>

        <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-lg bg-[#D6AD55] px-8 py-3 text-sm font-semibold text-[#08090D] transition-colors hover:bg-[#E8C77B] whitespace-nowrap"
          >
            Enter Studio
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onSkipToDemo}
            className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-[#D6AD55]/35 bg-[#171820]/80 px-6 py-3 text-sm font-medium text-[#F4F1EA] transition-colors hover:border-[#D6AD55] whitespace-nowrap"
          >
            Open Demo Workspace
          </button>
        </div>
      </div>
    </div>
  );
}
