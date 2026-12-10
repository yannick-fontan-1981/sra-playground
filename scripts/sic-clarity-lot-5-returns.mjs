// Review export only: never changes a choice, the native receipt, or the UI.
import { createHash } from 'node:crypto';

const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
const key = (game, family, beforeRef, afterRef) => JSON.stringify([game, family, beforeRef, afterRef]);
const fingerprint = facts => createHash('sha256').update(JSON.stringify(canonical(facts))).digest('hex');
const named = value => typeof value === 'string' && value.trim().length > 0;
const validPair = (before, after) => named(before) && named(after) && before !== after;
const actionNumber = n => Number.isSafeInteger(n) && n > 0;

/** Acquisition can be published when a committed prefix closes, after an
 * earlier action's summary was exported. Bind the retained facts to that
 * action's exact public before/after refs; their publication time is recorded. */
export function indexAcquiredReturns(index, row, locator) {
  const game = row.code ?? row.game;
  if (!named(game) || !Array.isArray(row.acquiredState?.trace)) return;
  row.acquiredState.trace.forEach((entry, traceIndex) => {
    const facts = entry?.facts;
    if (entry?.kind !== 'sic_resolution_observation' || !named(entry.family)
      || !validPair(facts?.beforeRef, facts?.afterRef)) return;
    const id = key(game, entry.family, facts.beforeRef, facts.afterRef);
    const factsSha256 = fingerprint(facts);
    const malformed = !named(facts.schema) || entry.observation_ref !== facts.afterRef
      || !actionNumber(row.sequence) || !named(row.acquiredState.phase);
    const prior = index.get(id);
    if (prior) {
      if (prior.factsSha256 !== factsSha256) prior.conflicting = true;
      if (malformed) prior.malformed = true;
      return;
    }
    index.set(id, { facts, factsSha256, conflicting: false, malformed,
      evidence: { ...locator, jsonPointer: `/acquiredState/trace/${traceIndex}/facts`,
        publishedAtAction: row.sequence, phase: row.acquiredState.phase, family: entry.family,
        beforeRef: facts.beforeRef, afterRef: facts.afterRef } });
  });
}

export function acquiredReturnFor(index, game, family, beforeRef, afterRef, publishedThrough = Infinity) {
  const result = index.get(key(game, family, beforeRef, afterRef));
  return result && !result.conflicting && !result.malformed
    && result.evidence.publishedAtAction <= publishedThrough ? result : undefined;
}

/** Review-only join. A trace at the same action is still separate from the
 * immediate receipt. A later trace must never be copied into that receipt. */
export function resolveOwnReturn(index, rule, request, read) {
  const { game, family, action, beforeRef, afterRef, returned } = request;
  if (!rule || rule.game !== game || !rule.nativeFamilies.includes(family)) return { status: 'foreign' };
  if (!actionNumber(action) || !validPair(beforeRef, afterRef)) return { status: 'malformed' };
  const retained = index.get(key(game, family, beforeRef, afterRef));
  const immediate = returned !== undefined && returned !== null;
  if (retained?.conflicting || (retained && immediate && fingerprint(returned) !== retained.factsSha256))
    return { status: 'conflicting' };
  if (retained && (retained.malformed || retained.evidence.publishedAtAction < action))
    return { status: 'malformed' };
  if (!immediate && !retained) return { status: 'missing' };
  // The typed reader may itself extract explanatory facts. Keep a future
  // trace outside that boundary even when the caller has the complete archive.
  if (!immediate && retained.evidence.publishedAtAction > (request.publishedThrough ?? Infinity))
    return { status: 'missing' };
  const raw = immediate ? returned : retained.facts;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || !named(raw.schema)) return { status: 'malformed' };
  if (raw.schema !== rule.schema || raw.beforeRef !== beforeRef || raw.afterRef !== afterRef
    || (raw.family !== undefined && raw.family !== family) || (raw.game !== undefined && raw.game !== game))
    return { status: 'foreign' };
  // Branch-level validation stays with the typed reader of this family only.
  let data;
  try { data = read(raw, beforeRef, afterRef); } catch { return { status: 'malformed' }; }
  if (!data || data.schema !== rule.schema || data.beforeRef !== beforeRef || data.afterRef !== afterRef)
    return { status: 'malformed' };
  if (immediate) return { status: 'immediate', data };
  return { status: 'deferred', data, retained };
}

const emptyCounts = () => ({ actions: 0, immediate: 0, deferred: 0, sameActionPublication: 0,
  missing: 0, malformed: 0, conflicting: 0, foreign: 0 });

/** Per-game totals cover only that game's registered families. Keep the
 * original per-family counters for all games, including shared families. */
export function ownReturnCoverage(runs, rows, registry) {
  const rules = new Map(registry.map(rule => [rule.game, rule]));
  const families = {}, games = {}, rejected = [];
  for (const { code } of runs) {
    const rule = rules.get(code);
    if (rule) games[code] = { ...emptyCounts(), expectedOwnRecords: rule.expectedOwnRecords };
  }
  const seen = new Set(), references = new Set();
  for (const row of rows) {
    const { game, family, action, beforeRef, afterRef, publishedAtAction } = row;
    const familyCount = families[game + ':' + family] ??= emptyCounts();
    familyCount.actions++;
    const summary = games[game];
    if (!summary || !rules.get(game).nativeFamilies.includes(family)) continue;
    const sequence = JSON.stringify([game, action]), refs = key(game, family, beforeRef, afterRef);
    const status = seen.has(sequence) || references.has(refs) ? 'conflicting' : row.status;
    seen.add(sequence); references.add(refs);
    summary.actions++;
    for (const counts of [familyCount, summary]) {
      counts[status]++;
      if (status === 'deferred' && publishedAtAction === action) counts.sameActionPublication++;
    }
    if (status !== 'immediate' && status !== 'deferred') rejected.push({ game, family, action, status });
  }
  for (const counts of Object.values(games)) {
    counts.verified = counts.actions === counts.expectedOwnRecords
      && counts.immediate + counts.deferred === counts.expectedOwnRecords;
  }
  return { families, games, rejected };
}
