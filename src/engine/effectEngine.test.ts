import test from 'node:test';
import assert from 'node:assert/strict';
import { EFFECTS_CATALOG, getEffectById } from './effectsCatalog';
import {
  applySecretInput,
  canAccessEffect,
  computePracticeProgress,
  createHistoryEntry,
  createSession,
  filterEffects,
  formatDuration,
  getAccessibleEffectsCount,
  getSpectatorViewModel,
  requestReveal,
  resetSession,
  startPerformance,
  validateSecretInput,
} from './effectEngine';

test('subscription tier gating enforces Free=3, Pro=7, Master=9 routines', () => {
  assert.equal(getAccessibleEffectsCount(EFFECTS_CATALOG, 'free'), 3);
  assert.equal(getAccessibleEffectsCount(EFFECTS_CATALOG, 'pro'), 7);
  assert.equal(getAccessibleEffectsCount(EFFECTS_CATALOG, 'master'), 9);
  assert.equal(canAccessEffect('free', 'free'), true);
  assert.equal(canAccessEffect('free', 'pro'), false);
  assert.equal(canAccessEffect('pro', 'master'), false);
  assert.equal(canAccessEffect('master', 'master'), true);
});

test('flagship Word Prediction lifecycle isolates secret until authenticated reveal', () => {
  const effect = getEffectById('word-prediction');
  assert.ok(effect);

  let session = createSession(effect.id, 'standard');
  assert.equal(session.status, 'draft');

  // Cannot start before secret is armed
  const earlyStart = startPerformance(session);
  assert.ok(earlyStart.error);

  // Rejects empty word
  const emptyAttempt = applySecretInput(session, effect, { primaryValue: '   ' });
  assert.ok(emptyAttempt.error);

  // Arm valid secret word
  const armed = applySecretInput(session, effect, { primaryValue: 'AURORA' });
  assert.equal(armed.error, undefined);
  session = armed.session;
  assert.equal(session.status, 'armed');

  // Spectator view MUST NOT expose secret while armed
  const spectatorArmed = getSpectatorViewModel(effect, session);
  assert.equal(spectatorArmed.isRevealed, false);
  assert.equal(spectatorArmed.reveal, null);

  // Start performance
  const started = startPerformance(session);
  assert.equal(started.error, undefined);
  session = started.session;
  assert.equal(session.status, 'performing');

  // Spectator view STILL MUST NOT expose secret while performing
  const spectatorPerforming = getSpectatorViewModel(effect, session);
  assert.equal(spectatorPerforming.isPerforming, true);
  assert.equal(spectatorPerforming.reveal, null);

  // Unauthenticated reveal blocked
  const blockedReveal = requestReveal(session, false);
  assert.ok(blockedReveal.error);
  assert.equal(blockedReveal.session.status, 'performing');

  // Authenticated performer reveal succeeds
  const revealed = requestReveal(session, true);
  assert.equal(revealed.error, undefined);
  session = revealed.session;
  assert.equal(session.status, 'revealed');

  const spectatorRevealed = getSpectatorViewModel(effect, session);
  assert.equal(spectatorRevealed.isRevealed, true);
  assert.equal(spectatorRevealed.reveal?.mainValue, 'AURORA');

  // History entry created cleanly
  const entry = createHistoryEntry(effect, session);
  assert.equal(entry.effectId, 'word-prediction');
  assert.equal(entry.revealPreview, 'AURORA');

  // Reset clears everything cleanly
  const clean = resetSession(effect.id);
  assert.equal(clean.status, 'draft');
  assert.equal(clean.secret, null);
});

test('number, drawing, and finale validation catch invalid inputs', () => {
  const numEffect = getEffectById('number-prediction')!;
  assert.equal(validateSecretInput(numEffect, { primaryValue: 'abc' }).valid, false);
  assert.equal(validateSecretInput(numEffect, { primaryValue: '1089' }).valid, true);

  const drawEffect = getEffectById('drawing-duplication')!;
  assert.equal(validateSecretInput(drawEffect, { primaryValue: 'Moon' }).valid, false);
  assert.equal(
    validateSecretInput(drawEffect, { primaryValue: 'Moon', drawingDataUrl: 'data:image/png;base64,abc' }).valid,
    true
  );

  const finale = getEffectById('final-prediction')!;
  assert.equal(validateSecretInput(finale, { primaryValue: 'Paris', secondaryValue: '42' }).valid, false);
  assert.equal(
    validateSecretInput(finale, { primaryValue: 'Paris', secondaryValue: '42', tertiaryValue: 'STAR' }).valid,
    true
  );
});

test('name prediction redacts private name in history entry preview', () => {
  const nameEffect = getEffectById('name-prediction')!;
  const armed = applySecretInput(createSession(nameEffect.id), nameEffect, { primaryValue: 'Eleanor' });
  const revealed = requestReveal(armed.session, true);
  const entry = createHistoryEntry(nameEffect, revealed.session);
  assert.equal(entry.revealPreview, 'Redacted name reveal');
});

test('library filtering, practice progress, and duration formatting work accurately', () => {
  const predictionOnly = filterEffects(EFFECTS_CATALOG, { category: 'Prediction' });
  assert.equal(predictionOnly.length, 2);

  const queryMatch = filterEffects(EFFECTS_CATALOG, { query: 'drawing' });
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].id, 'drawing-duplication');

  assert.equal(computePracticeProgress([0, 1, 1, 99], 4), 50);
  assert.equal(computePracticeProgress([], 0), 0);
  assert.equal(formatDuration(125), '2:05');
});
