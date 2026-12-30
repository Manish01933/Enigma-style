import { useState } from 'react';
import { Check, Play, RotateCcw } from 'lucide-react';
import { computePracticeProgress } from '../engine/effectEngine';
import type { EffectDefinition } from '../engine/types';

interface PracticeViewProps {
  effects: EffectDefinition[];
  practiceChecks: Record<string, number[]>;
  initialEffectId?: string;
  onToggleCheck: (effectId: string, index: number) => void;
  onResetChecks: (effectId: string) => void;
  onLaunchEffect: (effectId: string) => void;
}

export function PracticeView({
  effects,
  practiceChecks,
  initialEffectId,
  onToggleCheck,
  onResetChecks,
  onLaunchEffect,
}: PracticeViewProps) {
  const [selectedId, setSelectedId] = useState(initialEffectId || 'word-prediction');
  const effect = effects.find((e) => e.id === selectedId) || effects[0];
  const checked = practiceChecks[effect.id] || [];
  const progress = computePracticeProgress(checked, effect.performer.rehearsalChecklist.length);

  return (
    <div className="space-y-8 animate-enigma-enter">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#F4F1EA]">Practice Mode</h2>
          <p className="mt-1.5 text-sm text-[#9A958C]">
            Rehearse your pacing, secret input mechanics, and reset discipline before performing live.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onLaunchEffect(effect.id)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D6AD55] px-5 text-xs font-semibold text-[#08090D] hover:bg-[#E8C77B]"
        >
          <Play className="h-3.5 w-3.5" />
          Run Live Demo
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          {effects.map((item) => {
            const itemChecked = practiceChecks[item.id] || [];
            const pct = computePracticeProgress(itemChecked, item.performer.rehearsalChecklist.length);
            const active = item.id === effect.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`flex min-h-[54px] w-full items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                  active
                    ? 'border-[#D6AD55]/60 bg-[#30204D]/40 text-[#F4F1EA]'
                    : 'border-white/8 bg-[#12131A] text-[#C8C3B9] hover:border-white/20'
                }`}
              >
                <span className="truncate text-sm font-medium">{item.title}</span>
                <span className="font-mono text-xs tabular-nums text-[#D6AD55]">{pct}%</span>
              </button>
            );
          })}
        </div>

        <div className="space-y-6 lg:col-span-8">
          <div className="obsidian-surface rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/8 pb-4">
              <div>
                <p className="text-xs text-[#D6AD55]">{effect.category} · {effect.difficulty}</p>
                <h3 className="mt-1 font-display text-2xl font-semibold text-[#F4F1EA]">{effect.title}</h3>
              </div>
              <span className="font-mono text-lg font-medium tabular-nums text-[#D6AD55]">{progress}%</span>
            </div>

            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-[#D6AD55] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>

            <h4 className="mt-6 text-xs font-medium text-[#9A958C]">Rehearsal Checklist</h4>
            <div className="mt-3 space-y-2.5">
              {effect.performer.rehearsalChecklist.map((step, idx) => {
                const done = checked.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onToggleCheck(effect.id, idx)}
                    className={`flex min-h-[52px] w-full items-start gap-3.5 rounded-xl border p-4 text-left text-sm transition-colors ${
                      done
                        ? 'border-[#D6AD55]/45 bg-[#30204D]/25 text-[#F4F1EA]'
                        : 'border-white/8 bg-[#08090D] text-[#C8C3B9] hover:border-white/25'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                        done ? 'border-[#D6AD55] bg-[#D6AD55] text-[#08090D]' : 'border-white/25'
                      }`}
                    >
                      {done && <Check className="h-3.5 w-3.5" strokeWidth={2.5} />}
                    </span>
                    <span className="leading-relaxed">{step}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/8 pt-5">
              <span className="text-xs text-[#9A958C]">
                Progress saves automatically for offline rehearsal.
              </span>
              <button
                type="button"
                onClick={() => onResetChecks(effect.id)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 px-3.5 text-xs font-medium text-[#C8C3B9] hover:border-[#D6AD55]/50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Checklist
              </button>
            </div>
          </div>

          <div className="charcoal-card rounded-2xl p-6">
            <h4 className="font-display text-lg font-semibold text-[#F4F1EA]">Step-by-Step Blocking</h4>
            <ol className="mt-4 space-y-2.5 text-sm text-[#C8C3B9]">
              {effect.performer.instructions.map((line, i) => (
                <li key={i} className="flex gap-3">
                  <span className="font-mono text-xs tabular-nums text-[#D6AD55]">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
