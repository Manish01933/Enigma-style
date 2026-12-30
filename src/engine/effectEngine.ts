import type {
  EffectCategory,
  EffectDefinition,
  EffectDifficulty,
  PerformanceHistoryEntry,
  PerformanceSession,
  RevealPresentation,
  SecretPayload,
  SessionMode,
  SubscriptionTier,
  ValidationResult,
} from './types';

const TIER_RANK: Record<SubscriptionTier, number> = {
  free: 0,
  pro: 1,
  master: 2,
};

export function canAccessEffect(userTier: SubscriptionTier, requiredTier: SubscriptionTier): boolean {
  return TIER_RANK[userTier] >= TIER_RANK[requiredTier];
}

export function getAccessibleEffectsCount(effects: EffectDefinition[], userTier: SubscriptionTier): number {
  return effects.filter((e) => canAccessEffect(userTier, e.requiredTier)).length;
}

export function createSession(effectId: string, mode: SessionMode = 'standard'): PerformanceSession {
  const id = `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  return {
    id,
    effectId,
    mode,
    status: 'draft',
    secret: null,
    startedAt: null,
    revealedAt: null,
    venueNote: '',
  };
}

export function validateSecretInput(effect: EffectDefinition, input: Partial<SecretPayload>): ValidationResult {
  const primary = (input.primaryValue ?? '').trim();

  if (effect.secretInputType === 'drawing') {
    const hasDrawing = Boolean(input.drawingDataUrl && input.drawingDataUrl.startsWith('data:image/'));
    if (!hasDrawing) {
      return { valid: false, error: 'Sketch a drawing on the private canvas before arming this prediction.' };
    }
    if (primary.length > 60) {
      return { valid: false, error: 'Keep the drawing label under 60 characters.' };
    }
    return { valid: true };
  }

  if (primary.length === 0) {
    return { valid: false, error: `Please enter a ${effect.performer.secretLabel.toLowerCase()} before continuing.` };
  }

  if (effect.secretInputType === 'number') {
    if (!/^[0-9.,:\-\s/]+$/.test(primary)) {
      return { valid: false, error: 'Enter digits or a numeric format such as 1089, 42, or 11:45.' };
    }
    return { valid: true };
  }

  if (effect.secretInputType === 'triple') {
    const second = (input.secondaryValue ?? '').trim();
    const third = (input.tertiaryValue ?? '').trim();
    if (!second || !third) {
      return { valid: false, error: 'Complete all three finale elements: destination, number, and final word.' };
    }
    return { valid: true };
  }

  if (primary.length > 80) {
    return { valid: false, error: 'Keep the secret entry under 80 characters for crisp stage typography.' };
  }

  return { valid: true };
}

export function applySecretInput(
  session: PerformanceSession,
  effect: EffectDefinition,
  input: Partial<SecretPayload>
): { session: PerformanceSession; error?: string } {
  const check = validateSecretInput(effect, input);
  if (!check.valid) {
    return { session, error: check.error };
  }

  const secret: SecretPayload = {
    kind: effect.secretInputType,
    primaryValue: (input.primaryValue ?? '').trim() || (effect.secretInputType === 'drawing' ? 'Duplicated Sketch' : ''),
    secondaryValue: input.secondaryValue?.trim() || undefined,
    tertiaryValue: input.tertiaryValue?.trim() || undefined,
    accentColor: input.accentColor?.trim() || undefined,
    drawingDataUrl: input.drawingDataUrl || undefined,
    performerCue: input.performerCue?.trim() || undefined,
    updatedAt: new Date().toISOString(),
  };

  return {
    session: {
      ...session,
      status: 'armed',
      secret,
      revealedAt: null,
    },
  };
}

export function startPerformance(session: PerformanceSession): { session: PerformanceSession; error?: string } {
  if (!session.secret) {
    return { session, error: 'Enter and arm a secret prediction before starting the performance.' };
  }
  return {
    session: {
      ...session,
      status: 'performing',
      startedAt: session.startedAt || new Date().toISOString(),
    },
  };
}

export function requestReveal(
  session: PerformanceSession,
  isAuthenticatedPerformer: boolean
): { session: PerformanceSession; error?: string } {
  if (!isAuthenticatedPerformer) {
    return { session, error: 'Reveal requires an authenticated performer session.' };
  }
  if (!session.secret) {
    return { session, error: 'No secret prediction is armed for this session.' };
  }
  return {
    session: {
      ...session,
      status: 'revealed',
      startedAt: session.startedAt || new Date().toISOString(),
      revealedAt: new Date().toISOString(),
    },
  };
}

export function resetSession(effectId: string, mode: SessionMode = 'standard'): PerformanceSession {
  return createSession(effectId, mode);
}

/**
 * Explicitly guarantees spectator-facing view models never expose the secret
 * payload before the authenticated performer triggers the reveal state.
 */
export function getSpectatorViewModel(effect: EffectDefinition, session: PerformanceSession) {
  const isRevealed = session.status === 'revealed';
  return {
    effectId: effect.id,
    headline: effect.spectator.headline,
    instruction: effect.spectator.instruction,
    steps: effect.spectator.steps,
    revealLeadIn: effect.spectator.revealLeadIn,
    isArmed: session.status === 'armed' || session.status === 'performing' || isRevealed,
    isPerforming: session.status === 'performing',
    isRevealed,
    reveal: isRevealed && session.secret ? formatRevealPayload(effect, session.secret) : null,
  };
}

export function formatRevealPayload(effect: EffectDefinition, secret: SecretPayload): RevealPresentation {
  const subValues: string[] = [];
  if (secret.secondaryValue) subValues.push(secret.secondaryValue);
  if (secret.tertiaryValue) subValues.push(secret.tertiaryValue);

  return {
    displayTitle: effect.spectator.revealLeadIn,
    mainValue: secret.primaryValue,
    subValues,
    accentColor: secret.accentColor,
    drawingDataUrl: secret.drawingDataUrl,
    footerNote: `ENIGMA · ${effect.title} · Performer-controlled reveal`,
  };
}

export function createHistoryEntry(
  effect: EffectDefinition,
  session: PerformanceSession
): PerformanceHistoryEntry {
  const startMs = session.startedAt ? Date.parse(session.startedAt) : Date.now();
  const endMs = session.revealedAt ? Date.parse(session.revealedAt) : Date.now();
  const durationSeconds = Math.max(1, Math.round((endMs - startMs) / 1000));

  return {
    id: `hist-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    effectId: effect.id,
    effectTitle: effect.title,
    category: effect.category,
    mode: session.mode,
    venueNote: session.venueNote.trim() || 'Private Rehearsal',
    durationSeconds,
    performedAt: session.revealedAt || new Date().toISOString(),
    // Never log raw sensitive names or secrets publicly; keep a redacted summary indicator.
    revealPreview:
      effect.secretInputType === 'drawing'
        ? 'Vector sketch revealed'
        : effect.secretInputType === 'name'
          ? 'Redacted name reveal'
          : (session.secret?.primaryValue || '').slice(0, 32),
  };
}

export function filterEffects(
  effects: EffectDefinition[],
  options: {
    query?: string;
    category?: 'All' | EffectCategory;
    difficulty?: 'All' | EffectDifficulty;
    tier?: 'All' | SubscriptionTier;
  }
): EffectDefinition[] {
  const q = (options.query ?? '').trim().toLowerCase();
  return effects.filter((effect) => {
    if (options.category && options.category !== 'All' && effect.category !== options.category) {
      return false;
    }
    if (options.difficulty && options.difficulty !== 'All' && effect.difficulty !== options.difficulty) {
      return false;
    }
    if (options.tier && options.tier !== 'All' && effect.requiredTier !== options.tier) {
      return false;
    }
    if (q) {
      const haystack = `${effect.title} ${effect.category} ${effect.summary} ${effect.difficulty}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function computePracticeProgress(checkedIndices: number[], totalItems: number): number {
  if (totalItems <= 0) return 0;
  const uniqueValid = new Set(checkedIndices.filter((i) => i >= 0 && i < totalItems));
  return Math.round((uniqueValid.size / totalItems) * 100);
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
