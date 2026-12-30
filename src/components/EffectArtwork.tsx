import { useState } from 'react';
import {
  Clock,
  Compass,
  Crown,
  Mail,
  MapPin,
  Palette,
  PenTool,
  Shapes,
  UserRound,
} from 'lucide-react';
import type { EffectDefinition } from '../engine/types';

interface EffectArtworkProps {
  effect: EffectDefinition;
  className?: string;
}

function MotifIcon({ motif }: { motif: EffectDefinition['accentMotif'] }) {
  const props = { className: 'h-9 w-9 text-[#D6AD55]/85', strokeWidth: 1.3 };
  switch (motif) {
    case 'envelope':
      return <Mail {...props} />;
    case 'chronos':
      return <Clock {...props} />;
    case 'prism':
      return <Palette {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'silhouette':
      return <UserRound {...props} />;
    case 'pin':
      return <MapPin {...props} />;
    case 'zener':
      return <Shapes {...props} />;
    case 'sketch':
      return <PenTool {...props} />;
    case 'crown':
      return <Crown {...props} />;
  }
}

export function EffectArtwork({ effect, className = '' }: EffectArtworkProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = Boolean(effect.imageUrl && !imageFailed);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#171820] via-[#12101B] to-[#30204D]/55 ${className}`}
    >
      {showImage ? (
        <img
          src={effect.imageUrl}
          alt={effect.title}
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <div className="relative flex h-full w-full items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                'radial-gradient(circle at 75% 25%, rgba(214,173,85,0.22), transparent 55%), radial-gradient(circle at 20% 80%, rgba(48,32,77,0.65), transparent 60%)',
            }}
          />
          <div className="relative flex flex-col items-center gap-3">
            <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#D6AD55]/30 bg-[#08090D]/70">
              <MotifIcon motif={effect.accentMotif} />
            </div>
            <span className="font-display text-xs tracking-[0.22em] text-[#D6AD55]/75">
              {effect.shortTitle}
            </span>
          </div>
        </div>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090D]/80 via-[#08090D]/15 to-transparent"
      />
    </div>
  );
}
