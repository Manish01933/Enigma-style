import type { AcademyTutorial } from './types';
import { ACADEMY_STUDY_IMAGE, SYMBOL_ZENER_IMAGE, WORD_PREDICTION_IMAGE } from './effectsCatalog';

export const ACADEMY_TUTORIALS: AcademyTutorial[] = [
  {
    id: 'tut-ethics',
    chapter: 'Chapter 1',
    title: 'Ethical Framing & Transparent Mentalism',
    durationMinutes: 8,
    requiredTier: 'free',
    summary: 'How modern performers frame psychological illusions as theatre, design, and showmanship—never deceptive claims.',
    keyTakeaways: [
      'Open your act with clarity: you are a performer exploring perception, choice, and expectation.',
      'Transparent framing builds deeper trust and stronger audience applause than exaggerated claims.',
      'Respect spectator boundaries: never collect private personal records during live routines.',
    ],
    bodyParagraphs: [
      'Great mentalism endures because audiences appreciate intelligence, pacing, and craft. When you state clearly that your show is an experiment in suggestion, memory, and stage illusion, spectators relax into the experience and engage more fully.',
      'ENIGMA is intentionally engineered around visible, performer-controlled methods: predetermined predictions, classic mathematical forces, sealed billets, and intentional choreography. The technology acts as your modern notebook and theatrical proscenium—never as a covert tool.',
    ],
    imageUrl: ACADEMY_STUDY_IMAGE,
  },
  {
    id: 'tut-word-staging',
    chapter: 'Chapter 2',
    title: 'Staging the Sealed Word Reveal',
    durationMinutes: 12,
    requiredTier: 'free',
    summary: 'Blocking, silence, and eye contact principles that turn a single predicted word into a memorable finale.',
    keyTakeaways: [
      'Lock your secret word cleanly before establishing eye contact with the volunteer.',
      'Hold three full seconds of silence between the spectator speaking and unveiling the gold reveal.',
      'Reset cleanly inside the performer panel before handing your device anywhere near the audience.',
    ],
    bodyParagraphs: [
      'The most common mistake in modern digital mentalism is rushing the climax. A reveal that flashes the instant a word is spoken feels like a software trick. A reveal that lands after a measured pause—while the room holds its breath—feels like theatre.',
      'Treat the ENIGMA Word Prediction stage screen like a physical sealed envelope. Place it face-down or locked on the table while narrating the premise, and ask the spectator to declare their word with pride before you trigger the reveal.',
    ],
    imageUrl: WORD_PREDICTION_IMAGE,
  },
  {
    id: 'tut-invisible-cadence',
    chapter: 'Chapter 3',
    title: 'Natural Control With ENIGMA Invisible',
    durationMinutes: 15,
    requiredTier: 'pro',
    summary: 'Master ergonomic, discreet performer entry inside the authenticated ENIGMA Invisible control console.',
    keyTakeaways: [
      'Pre-select your routine and prepare your input mask before stepping into the spotlight.',
      'Use brief, calm thumb movements rather than rushed typing while speaking.',
      'Always exit back to the main dashboard immediately after resetting a finished set.',
    ],
    bodyParagraphs: [
      'ENIGMA Invisible is a dedicated performer workspace designed for low-glare environments and confident, single-handed operation. Because every control is masked and clearly labeled for the authenticated performer, you never risk exposing a secret entry prematurely.',
      'Rehearse entering your top six preset words with eyes lifted toward the room after each tap. This relaxed cadence transforms a simple entry interface into invisible stagecraft.',
    ],
    imageUrl: SYMBOL_ZENER_IMAGE,
  },
  {
    id: 'tut-drawing-timing',
    chapter: 'Chapter 4',
    title: 'Dramatic Pacing in Drawing Duplication',
    durationMinutes: 18,
    requiredTier: 'master',
    summary: 'Why bold strokes, minimal line counts, and delayed comparison elevate any visual duplication act.',
    keyTakeaways: [
      'Draw with three to five decisive strokes rather than fine shading.',
      'Describe geometry aloud—curves, symmetry, and horizon—before revealing the screen.',
      'Always pair a short caption label below the gold drawing for back-row legibility.',
    ],
    bodyParagraphs: [
      'In parlor and corporate venues, visual clarity dictates reaction size. A thin, sketchy drawing fades under stage lights; a confident gold line figure inside a midnight obsidian frame reads cleanly from forty feet away.',
      'Practice your sketch speed inside Practice Mode so every stroke looks fluid and deliberate before your next performance.',
    ],
  },
  {
    id: 'tut-finale-architecture',
    chapter: 'Chapter 5',
    title: 'Building a Closing Confabulation Act',
    durationMinutes: 22,
    requiredTier: 'master',
    summary: 'Architecting a three-part Final Prediction closer that ties an entire 20-minute performance together.',
    keyTakeaways: [
      'Spread the three choices—destination, number, and word—across distinct audience members.',
      'Recap all three decisions in reverse order to maximize narrative tension.',
      'End cleanly on the gold reveal card without over-explaining the moment.',
    ],
    bodyParagraphs: [
      'A strong closing routine unites separate threads from the room into a single artifact. Using ENIGMA’s Final Prediction routine alongside a signed physical envelope guarantees that both stage audiences and close-up observers share the climax together.',
      'Always run a full dry rehearsal of all three entries in sequence, confirming spelling, capitalization, and reset discipline before showtime.',
    ],
  },
];
