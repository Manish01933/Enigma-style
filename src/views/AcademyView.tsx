import { useState } from 'react';
import { BookOpen, Lock } from 'lucide-react';
import { ACADEMY_STUDY_IMAGE } from '../engine/effectsCatalog';
import { ACADEMY_TUTORIALS } from '../engine/academyData';
import { canAccessEffect } from '../engine/effectEngine';
import type { AuthUser } from '../engine/types';

interface AcademyViewProps {
  user: AuthUser;
  onOpenSubscription: () => void;
}

export function AcademyView({ user, onOpenSubscription }: AcademyViewProps) {
  const [selectedId, setSelectedId] = useState(ACADEMY_TUTORIALS[0].id);
  const current = ACADEMY_TUTORIALS.find((t) => t.id === selectedId) || ACADEMY_TUTORIALS[0];
  const unlocked = canAccessEffect(user.tier, current.requiredTier);

  return (
    <div className="space-y-8 animate-enigma-enter">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-[#D6AD55]/20 bg-[#12131A]">
        <img
          src={ACADEMY_STUDY_IMAGE}
          alt="ENIGMA Academy parlor study illuminated by a warm brass lamp"
          referrerPolicy="no-referrer"
          className="h-56 w-full object-cover opacity-55 sm:h-64"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-[#08090D]/55 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
          <p className="text-xs font-medium text-[#D6AD55]">ENIGMA Academy</p>
          <h2 className="mt-1.5 font-display text-3xl font-semibold text-[#F4F1EA]">
            Study timing, framing, and stagecraft
          </h2>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <aside className="space-y-2 lg:col-span-4">
          {ACADEMY_TUTORIALS.map((tut) => {
            const active = tut.id === current.id;
            const access = canAccessEffect(user.tier, tut.requiredTier);
            return (
              <button
                key={tut.id}
                type="button"
                onClick={() => setSelectedId(tut.id)}
                className={`flex w-full flex-col rounded-xl border p-4 text-left transition-colors ${
                  active
                    ? 'border-[#D6AD55]/60 bg-[#30204D]/40'
                    : 'border-white/8 bg-[#12131A] hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#D6AD55]">{tut.chapter}</span>
                  <span className="font-mono tabular-nums text-[#9A958C]">{tut.durationMinutes} min</span>
                </div>
                <p className="mt-1.5 text-sm font-medium text-[#F4F1EA]">{tut.title}</p>
                {!access && (
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] capitalize text-[#D6AD55]">
                    <Lock className="h-3 w-3" />
                    {tut.requiredTier} lesson
                  </p>
                )}
              </button>
            );
          })}
        </aside>

        <article className="charcoal-card rounded-2xl p-6 sm:p-8 lg:col-span-8">
          <p className="text-xs text-[#D6AD55]">
            {current.chapter} · {current.durationMinutes} min read ·{' '}
            <span className="capitalize">{current.requiredTier}</span>
          </p>
          <h3 className="mt-2 font-display text-2xl font-semibold text-[#F4F1EA]">{current.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-[#B5AFA5]">{current.summary}</p>

          {unlocked ? (
            <>
              <div className="mt-6 space-y-4 border-t border-white/8 pt-6 text-sm leading-7 text-[#E6E0D4]">
                {current.bodyParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
              <div className="mt-8 rounded-xl border border-[#D6AD55]/20 bg-[#08090D] p-5">
                <p className="inline-flex items-center gap-2 text-xs font-medium text-[#D6AD55]">
                  <BookOpen className="h-3.5 w-3.5" />
                  Key Takeaways
                </p>
                <ul className="mt-3 space-y-2 text-sm text-[#C8C3B9]">
                  {current.keyTakeaways.map((point, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="font-mono text-xs text-[#D6AD55]">{i + 1}.</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="mt-8 rounded-xl border border-[#D6AD55]/25 bg-[#08090D] p-8 text-center">
              <Lock className="mx-auto h-6 w-6 text-[#D6AD55]" />
              <p className="mt-3 text-sm text-[#F4F1EA]">
                This masterclass is included with the <span className="capitalize text-[#D6AD55]">{current.requiredTier}</span> plan.
              </p>
              <button
                type="button"
                onClick={onOpenSubscription}
                className="mt-5 inline-flex min-h-[42px] items-center rounded-lg bg-[#D6AD55] px-5 text-xs font-semibold text-[#08090D]"
              >
                Explore Membership
              </button>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
