import { useState } from 'react';
import { ArrowRight, Lock, Sparkles, Wand2 } from 'lucide-react';
import { EffectArtwork } from '../components/EffectArtwork';
import { canAccessEffect } from '../engine/effectEngine';
import { enigmaApi } from '../lib/api';
import type { AuthUser, EffectDefinition, GeneratedScript } from '../engine/types';

interface MentalistViewProps {
  user: AuthUser;
  authToken: string | null;
  effects: EffectDefinition[];
  onStartEffect: (effectId: string) => void;
  onOpenEffect: (effectId: string) => void;
  onOpenSubscription: () => void;
}

export function MentalistView({
  user,
  authToken,
  effects,
  onStartEffect,
  onOpenEffect,
  onOpenSubscription,
}: MentalistViewProps) {
  const [selectedId, setSelectedId] = useState('word-prediction');
  const [tone, setTone] = useState<'enigmatic' | 'conversational' | 'theatrical' | 'minimalist'>('enigmatic');
  const [audienceStyle, setAudienceStyle] = useState<'close-up' | 'parlor' | 'corporate' | 'stage'>('parlor');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [script, setScript] = useState<GeneratedScript | null>(null);

  const selectedEffect = effects.find((e) => e.id === selectedId) || effects[0];

  const handleGenerateScript = async () => {
    setError('');
    setScript(null);
    setLoading(true);
    try {
      const res = await enigmaApi.generateScript(authToken, {
        effectTitle: selectedEffect.title,
        category: selectedEffect.category,
        audienceStyle,
        tone,
        durationSeconds: selectedEffect.durationMinutes * 60,
      });
      setScript(res.script);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate script right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-10 animate-enigma-enter">
      <div className="border-b border-white/10 pb-6">
        <h2 className="font-display text-3xl font-semibold text-[#F4F1EA]">ENIGMA AI Mentalist</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#A8A39A]">
          Nine functional performer-controlled mentalism routines paired with optional AI-assisted script drafting. Every effect operates transparently through private performer entry and intentional stagecraft—never real thought reading.
        </p>
      </div>

      {/* All 9 Routines Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {effects.map((effect, index) => {
          const unlocked = canAccessEffect(user.tier, effect.requiredTier);
          return (
            <article
              key={effect.id}
              className="group charcoal-card flex flex-col overflow-hidden rounded-xl transition-colors hover:border-[#D6AD55]/40"
            >
              <div className="relative h-36 overflow-hidden">
                <EffectArtwork effect={effect} className="h-full w-full" />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-[#9A958C]">
                  {String(index + 1).padStart(2, '0')} · {effect.category} ·{' '}
                  <span className="capitalize text-[#D6AD55]">{effect.requiredTier}</span>
                </p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F4F1EA]">{effect.title}</h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#A8A39A]">{effect.summary}</p>
                <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/8 pt-3.5">
                  <button
                    type="button"
                    onClick={() => onOpenEffect(effect.id)}
                    className="min-h-[36px] text-xs font-medium text-[#C8C3B9] hover:text-[#D6AD55] whitespace-nowrap"
                  >
                    Instructions
                  </button>
                  <button
                    type="button"
                    onClick={() => (unlocked ? onStartEffect(effect.id) : onOpenSubscription())}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#D6AD55] px-3.5 text-xs font-semibold text-[#08090D] hover:bg-[#E8C77B] whitespace-nowrap"
                  >
                    {unlocked ? (
                      <>
                        Launch
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5" />
                        Unlock
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* AI Patter / Script Studio */}
      <section className="obsidian-surface rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/8 pb-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs text-[#D6AD55]">
              <Sparkles className="h-3.5 w-3.5" />
              Performer Script Studio
            </p>
            <h3 className="mt-1 font-display text-xl font-semibold text-[#F4F1EA]">
              Draft Theatrical Patter
            </h3>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#9A958C]">
              Generate concise opening hooks, spectator directions, and pacing cues for any ENIGMA routine using Gemini on the server.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="script-effect" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
              Routine
            </label>
            <select
              id="script-effect"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-3 text-sm text-[#F4F1EA] focus:border-[#D6AD55] focus:outline-none"
            >
              {effects.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="script-setting" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
              Venue Style
            </label>
            <select
              id="script-setting"
              value={audienceStyle}
              onChange={(e) => setAudienceStyle(e.target.value as typeof audienceStyle)}
              className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-3 text-sm text-[#F4F1EA] focus:border-[#D6AD55] focus:outline-none"
            >
              <option value="close-up">Close-Up</option>
              <option value="parlor">Parlor</option>
              <option value="corporate">Corporate</option>
              <option value="stage">Stage</option>
            </select>
          </div>
          <div>
            <label htmlFor="script-tone" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
              Tone
            </label>
            <select
              id="script-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value as typeof tone)}
              className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-3 text-sm text-[#F4F1EA] focus:border-[#D6AD55] focus:outline-none"
            >
              <option value="enigmatic">Enigmatic</option>
              <option value="conversational">Conversational</option>
              <option value="theatrical">Theatrical</option>
              <option value="minimalist">Minimalist</option>
            </select>
          </div>
        </div>

        <div className="mt-5">
          <button
            type="button"
            disabled={loading}
            onClick={handleGenerateScript}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#D6AD55] px-5 py-2 text-sm font-semibold text-[#08090D] hover:bg-[#E8C77B] disabled:opacity-50"
          >
            <Wand2 className="h-4 w-4" />
            {loading ? 'Composing Script...' : 'Generate Performance Script'}
          </button>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-lg border border-amber-400/30 bg-amber-950/30 px-4 py-3 text-xs text-amber-100">
            {error}
          </p>
        )}

        {script && (
          <div className="mt-6 space-y-4 rounded-xl border border-[#D6AD55]/25 bg-[#08090D] p-6">
            <div>
              <p className="text-xs font-medium text-[#D6AD55]">Opening Hook</p>
              <p className="mt-1 text-sm leading-relaxed text-[#F4F1EA]">{script.openingHook}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-[#D6AD55]">Spectator Direction</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-sm text-[#C8C3B9]">
                {script.directionLines.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </div>
            <div className="grid gap-4 border-t border-white/8 pt-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-[#D6AD55]">Reveal Beat</p>
                <p className="mt-1 text-sm text-[#E6E0D4]">{script.revealBeat}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#D6AD55]">Closing Line</p>
                <p className="mt-1 text-sm text-[#E6E0D4]">{script.closingLine}</p>
              </div>
            </div>
            <p className="border-t border-white/8 pt-3 text-xs text-[#9A958C]">
              Rehearsal tip: {script.rehearsalTip}
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
