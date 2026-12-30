import { useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, ShieldCheck, Theater } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';

interface OnboardingViewProps {
  onFinish: () => void;
}

const SLIDES = [
  {
    icon: Theater,
    kicker: '01 · Craft',
    title: 'Theatrical mentalism, built for the stage',
    description:
      'ENIGMA pairs midnight obsidian presentation screens with disciplined performer workflows—giving close-up, parlor, and corporate mentalists a cohesive performance companion.',
  },
  {
    icon: ShieldCheck,
    kicker: '02 · Transparency',
    title: 'Honest, performer-controlled methods',
    description:
      'We never claim technology can read minds. Every routine relies on transparent stagecraft: private performer entry, predetermined predictions, controlled choices, and dramatic timing.',
  },
  {
    icon: Eye,
    kicker: '03 · Separation',
    title: 'Separate stage and performer controls',
    description:
      'Secrets entered in your authenticated performer console or ENIGMA Invisible workspace never render on the Spectator Stage until you intentionally trigger the gold reveal.',
  },
];

export function OnboardingView({ onFinish }: OnboardingViewProps) {
  const [step, setStep] = useState(0);
  const current = SLIDES[step];
  const Icon = current.icon;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#08090D] px-6 py-12">
      <div className="w-full max-w-xl animate-enigma-enter">
        <div className="mb-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandMark size={28} />
            <span className="font-display text-sm tracking-[0.22em] text-[#F4F1EA]">ENIGMA</span>
          </div>
          <button
            type="button"
            onClick={onFinish}
            className="min-h-[40px] px-3 text-xs font-medium text-[#A8A39A] transition-colors hover:text-[#D6AD55] whitespace-nowrap"
          >
            Skip intro
          </button>
        </div>

        <div className="obsidian-surface rounded-2xl p-8 sm:p-10">
          <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-xl border border-[#D6AD55]/30 bg-[#30204D]/40">
            <Icon className="h-5 w-5 text-[#D6AD55]" strokeWidth={1.6} />
          </div>
          <p className="text-xs font-medium tracking-wider text-[#D6AD55]">{current.kicker}</p>
          <h2 className="mt-2 font-display text-2xl font-semibold leading-snug text-[#F4F1EA] sm:text-3xl">
            {current.title}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-[#B5AFA5] sm:text-[15px]">
            {current.description}
          </p>

          <div className="mt-8 flex items-center gap-2" aria-label={`Slide ${step + 1} of ${SLIDES.length}`}>
            {SLIDES.map((s, idx) => (
              <button
                key={s.kicker}
                type="button"
                aria-label={`Go to ${s.kicker}`}
                onClick={() => setStep(idx)}
                className={`h-1.5 rounded-full transition-all ${
                  idx === step ? 'w-10 bg-[#D6AD55]' : 'w-3 bg-white/15 hover:bg-white/30'
                }`}
              />
            ))}
          </div>

          <div className="mt-8 flex items-center justify-between gap-4 border-t border-white/8 pt-6">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-[#C8C3B9] transition-colors hover:border-white/25 disabled:opacity-35 whitespace-nowrap"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
            {step < SLIDES.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D6AD55] px-6 py-2 text-sm font-semibold text-[#08090D] transition-colors hover:bg-[#E8C77B] whitespace-nowrap"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onFinish}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D6AD55] px-6 py-2 text-sm font-semibold text-[#08090D] transition-colors hover:bg-[#E8C77B] whitespace-nowrap"
              >
                Continue to Sign In
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
