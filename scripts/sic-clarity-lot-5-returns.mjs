// Review export only: never changes a choice, the native receipt, or the UI.
import { createHash } from 'node:crypto';

const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object'
  ? Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
const key = (game, family, beforeRef, afterRef) => JSON.stringify([game, family, beforeRef, afterRef]);

/** Acquisition can be published when a committed prefix closes, after an
 * earlier action's summary was exported. Bind the retained facts to that
 * action's exact public before/after refs; their publication time is recorded. */
export function indexAcquiredReturns(index, row, locator) {
  const game = row.code ?? row.game;
  if (!game || !Array.isArray(row.acquiredState?.trace)) return;
  row.acquiredState.trace.forEach((entry, traceIndex) => {
    const facts = entry?.facts;
    if (entry?.kind !== 'sic_resolution_observation' || typeof entry.family !== 'string'
      || !facts || typeof facts !== 'object' || typeof facts.schema !== 'string'
      || typeof facts.beforeRef !== 'string' || typeof facts.afterRef !== 'string'
      || facts.beforeRef === facts.afterRef || entry.observation_ref !== facts.afterRef) return;
    const id = key(game, entry.family, facts.beforeRef, facts.afterRef);
    const factsSha256 = createHash('sha256').update(JSON.stringify(canonical(facts))).digest('hex');
    const prior = index.get(id);
    if (prior) {
      if (prior.factsSha256 !== factsSha256) prior.conflicting = true;
      return;
    }
    index.set(id, { facts, factsSha256, conflicting: false,
      evidence: { ...locator, jsonPointer: `/acquiredState/trace/${traceIndex}/facts`,
        publishedAtAction: row.sequence, phase: row.acquiredState.phase, family: entry.family,
        beforeRef: facts.beforeRef, afterRef: facts.afterRef } });
  });
}

export function acquiredReturnFor(index, game, family, beforeRef, afterRef) {
  const result = index.get(key(game, family, beforeRef, afterRef));
  return result && !result.conflicting ? result : undefined;
}
