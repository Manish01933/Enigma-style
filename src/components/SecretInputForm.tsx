import { Eye, EyeOff, Lock } from 'lucide-react';
import { useState } from 'react';
import type { EffectDefinition, SecretPayload } from '../engine/types';
import { DrawingCanvas } from './DrawingCanvas';
import { ZenerGlyph } from './ZenerGlyph';

const LUXURY_COLOURS = [
  { name: 'Imperial Gold', hex: '#D6AD55' },
  { name: 'Royal Violet', hex: '#5D3D96' },
  { name: 'Deep Crimson', hex: '#9E2A3B' },
  { name: 'Emerald Velvet', hex: '#1F6F54' },
  { name: 'Midnight Sapphire', hex: '#1E467A' },
  { name: 'Obsidian Pearl', hex: '#2E313D' },
];

const ZENER_SYMBOLS = ['Circle', 'Cross', 'Waves', 'Square', 'Star'];

interface SecretInputFormProps {
  effect: EffectDefinition;
  draft: Partial<SecretPayload>;
  onChange: (next: Partial<SecretPayload>) => void;
  onArm: () => void;
  error?: string;
  submitLabel?: string;
  maskByDefault?: boolean;
}

export function SecretInputForm({
  effect,
  draft,
  onChange,
  onArm,
  error,
  submitLabel = 'Arm Prediction',
  maskByDefault = false,
}: SecretInputFormProps) {
  const [masked, setMasked] = useState(maskByDefault);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onArm();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {effect.secretInputType === 'drawing' ? (
        <div className="space-y-4">
          <DrawingCanvas
            value={draft.drawingDataUrl}
            onChange={(drawingDataUrl) => onChange({ ...draft, drawingDataUrl })}
          />
          <div>
            <label htmlFor="drawing-label" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
              Optional Caption (hidden until reveal)
            </label>
            <input
              id="drawing-label"
              type={masked ? 'password' : 'text'}
              value={draft.primaryValue || ''}
              onChange={(e) => onChange({ ...draft, primaryValue: e.target.value })}
              placeholder={effect.performer.secretPlaceholder}
              className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-4 py-2.5 text-sm text-[#F4F1EA] placeholder-[#6F6B64] focus:border-[#D6AD55] focus:outline-none"
            />
          </div>
        </div>
      ) : effect.secretInputType === 'symbol' ? (
        <div className="space-y-3">
          <span className="block text-xs font-medium text-[#C8C3B9]">{effect.performer.secretLabel}</span>
          <div className="grid grid-cols-5 gap-2 sm:gap-3">
            {ZENER_SYMBOLS.map((sym) => {
              const active = draft.primaryValue === sym;
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => onChange({ ...draft, primaryValue: sym })}
                  aria-pressed={active}
                  className={`flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-xl border p-2 transition-colors ${
                    active
                      ? 'border-[#D6AD55] bg-[#30204D]/45 text-[#F4F1EA]'
                      : 'border-white/10 bg-[#08090D] text-[#A8A39A] hover:border-[#D6AD55]/40'
                  }`}
                >
                  <ZenerGlyph symbol={sym} size={32} />
                  <span className="text-[11px] font-medium whitespace-nowrap">{sym}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : effect.secretInputType === 'colour' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {LUXURY_COLOURS.map((swatch) => {
              const active = draft.primaryValue === swatch.name;
              return (
                <button
                  key={swatch.name}
                  type="button"
                  onClick={() => onChange({ ...draft, primaryValue: swatch.name, accentColor: swatch.hex })}
                  aria-pressed={active}
                  className={`flex min-h-[48px] items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors ${
                    active
                      ? 'border-[#D6AD55] bg-[#30204D]/40 text-[#F4F1EA]'
                      : 'border-white/10 bg-[#08090D] text-[#C8C3B9] hover:border-[#D6AD55]/40'
                  }`}
                >
                  <span
                    className="h-5 w-5 shrink-0 rounded-full border border-white/20"
                    style={{ backgroundColor: swatch.hex }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-xs font-medium">{swatch.name}</span>
                </button>
              );
            })}
          </div>
          <div>
            <label htmlFor="colour-custom" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
              Or enter a custom colour name
            </label>
            <input
              id="colour-custom"
              type={masked ? 'password' : 'text'}
              value={draft.primaryValue || ''}
              onChange={(e) => onChange({ ...draft, primaryValue: e.target.value })}
              placeholder={effect.performer.secretPlaceholder}
              className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-4 py-2.5 text-sm text-[#F4F1EA] placeholder-[#6F6B64] focus:border-[#D6AD55] focus:outline-none"
            />
          </div>
        </div>
      ) : effect.secretInputType === 'triple' ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="finale-destination" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
              Destination
            </label>
            <input
              id="finale-destination"
              type={masked ? 'password' : 'text'}
              value={draft.primaryValue || ''}
              onChange={(e) => onChange({ ...draft, primaryValue: e.target.value })}
              placeholder="e.g., Vienna"
              className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder-[#6F6B64] focus:border-[#D6AD55] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="finale-number" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
              Number
            </label>
            <input
              id="finale-number"
              type={masked ? 'password' : 'text'}
              value={draft.secondaryValue || ''}
              onChange={(e) => onChange({ ...draft, secondaryValue: e.target.value })}
              placeholder="e.g., 1927"
              className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#F4F1EA] placeholder-[#6F6B64] focus:border-[#D6AD55] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="finale-word" className="mb-1.5 block text-xs font-medium text-[#C8C3B9]">
              Final Word
            </label>
            <input
              id="finale-word"
              type={masked ? 'password' : 'text'}
              value={draft.tertiaryValue || ''}
              onChange={(e) => onChange({ ...draft, tertiaryValue: e.target.value })}
              placeholder="e.g., STARLIGHT"
              className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#08090D] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder-[#6F6B64] focus:border-[#D6AD55] focus:outline-none"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label htmlFor={`secret-input-${effect.id}`} className="text-xs font-medium text-[#C8C3B9]">
              {effect.performer.secretLabel}
            </label>
            <button
              type="button"
              onClick={() => setMasked((prev) => !prev)}
              aria-label={masked ? 'Show secret input' : 'Hide secret input'}
              className="inline-flex min-h-[32px] items-center gap-1.5 text-xs text-[#A8A39A] transition-colors hover:text-[#D6AD55] whitespace-nowrap"
            >
              {masked ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              {masked ? 'Show' : 'Mask'}
            </button>
          </div>
          <input
            id={`secret-input-${effect.id}`}
            type={masked ? 'password' : 'text'}
            autoComplete="off"
            value={draft.primaryValue || ''}
            onChange={(e) => onChange({ ...draft, primaryValue: e.target.value })}
            placeholder={effect.performer.secretPlaceholder}
            className="min-h-[48px] w-full rounded-lg border border-white/12 bg-[#08090D] px-4 py-3 text-base text-[#F4F1EA] placeholder-[#6F6B64] focus:border-[#D6AD55] focus:outline-none"
          />

          {effect.performer.presetSuggestions.length > 0 && (
            <div className="space-y-1.5">
              <span className="block text-[11px] text-[#8F8A81]">Quick presets</span>
              <div className="flex flex-wrap gap-2">
                {effect.performer.presetSuggestions.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => onChange({ ...draft, primaryValue: preset })}
                    className={`min-h-[36px] rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      draft.primaryValue === preset
                        ? 'border-[#D6AD55] bg-[#30204D]/50 text-[#F4F1EA]'
                        : 'border-white/10 bg-[#12131A] text-[#C8C3B9] hover:border-[#D6AD55]/45'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="rounded-lg border border-red-400/30 bg-red-950/35 px-3.5 py-2.5 text-xs text-red-200">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="inline-flex items-center gap-1.5 text-xs text-[#8F8A81]">
          <Lock className="h-3.5 w-3.5 text-[#D6AD55]" />
          Stored strictly for this session and hidden on Spectator Stage
        </span>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#D6AD55] px-6 py-2.5 text-sm font-semibold text-[#08090D] transition-colors hover:bg-[#E8C77B] whitespace-nowrap shrink-0"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
