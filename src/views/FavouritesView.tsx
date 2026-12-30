import { ArrowRight, Heart } from 'lucide-react';
import { EffectArtwork } from '../components/EffectArtwork';
import type { EffectDefinition } from '../engine/types';

interface FavouritesViewProps {
  effects: EffectDefinition[];
  favourites: string[];
  onToggleFavourite: (effectId: string) => void;
  onStartEffect: (effectId: string) => void;
  onBrowseLibrary: () => void;
}

export function FavouritesView({
  effects,
  favourites,
  onToggleFavourite,
  onStartEffect,
  onBrowseLibrary,
}: FavouritesViewProps) {
  const saved = effects.filter((e) => favourites.includes(e.id));

  return (
    <div className="space-y-8 animate-enigma-enter">
      <div className="border-b border-white/10 pb-6">
        <h2 className="font-display text-3xl font-semibold text-[#F4F1EA]">Favourites</h2>
        <p className="mt-1.5 text-sm text-[#9A958C]">
          Your curated working repertoire, saved locally for quick showtime access.
        </p>
      </div>

      {saved.length === 0 ? (
        <div className="charcoal-card rounded-2xl p-12 text-center">
          <Heart className="mx-auto h-7 w-7 text-[#D6AD55]/60" strokeWidth={1.4} />
          <p className="mt-4 font-display text-lg text-[#F4F1EA]">Your repertoire list is empty</p>
          <p className="mt-1.5 text-sm text-[#9A958C]">
            Save routines from the Effects Library to keep them one tap away.
          </p>
          <button
            type="button"
            onClick={onBrowseLibrary}
            className="mt-6 inline-flex min-h-[42px] items-center rounded-lg bg-[#D6AD55] px-5 text-xs font-semibold text-[#08090D]"
          >
            Browse Effects Library
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((effect) => (
            <article key={effect.id} className="group charcoal-card flex flex-col overflow-hidden rounded-xl">
              <div className="relative h-44">
                <EffectArtwork effect={effect} className="h-full w-full" />
                <button
                  type="button"
                  aria-label={`Remove ${effect.title} from favourites`}
                  onClick={() => onToggleFavourite(effect.id)}
                  className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#D6AD55]/40 bg-[#08090D]/80 text-[#D6AD55]"
                >
                  <Heart className="h-4 w-4 fill-[#D6AD55]" />
                </button>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-[#9A958C]">{effect.category} · {effect.durationMinutes} min</p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-[#F4F1EA]">{effect.title}</h3>
                <p className="mt-2 flex-1 text-sm text-[#A8A39A]">{effect.summary}</p>
                <button
                  type="button"
                  onClick={() => onStartEffect(effect.id)}
                  className="mt-5 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-[#D6AD55] px-4 text-xs font-semibold text-[#08090D] hover:bg-[#E8C77B]"
                >
                  Launch Routine
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
