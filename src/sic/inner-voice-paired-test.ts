import type { Requirements } from './inner-voice-restoration.ts';

type Preparation = { witness: string; settings: Requirements };
type Reading = Preparation & { ref: string; result: string };
export type Pair = {
  mode: 'read' | 'act';
  factor: string;
  fixed: string[];
  first: Preparation;
  second: Preparation;
};

// P29 compares only declared conditions. A read repeats a measurement on
// two configurations. An action requires the same motor at both endpoints.
// Each reader must establish that both endpoints can actually be reached.
export function pairPreparations(
  mode: Pair['mode'],
  factor: string,
  first: Preparation,
  second: Preparation,
): Pair | undefined {
  if (!factor || !first.witness || first.witness !== second.witness) return;
  const keys = new Set([...Object.keys(first.settings), ...Object.keys(second.settings)]);
  if (!keys.has(factor) || keys.size < 2) return;
  const fixed: string[] = [];
  for (const name of keys) {
    if (!name || !Object.hasOwn(first.settings, name) || !Object.hasOwn(second.settings, name)) return;
    const left = first.settings[name],
      right = second.settings[name];
    if (!left || !right || (left !== right) !== (name === factor)) return;
    if (name !== factor) fixed.push(name);
  }
  return { mode, factor, fixed, first, second };
}

function observes(prepared: Preparation, actual?: Reading): actual is Reading {
  return (
    !!actual?.ref &&
    !!actual.result &&
    actual.witness === prepared.witness &&
    Object.keys(actual.settings).length === Object.keys(prepared.settings).length &&
    Object.keys(prepared.settings).every(
      (k) => Object.hasOwn(actual.settings, k) && actual.settings[k] === prepared.settings[k],
    )
  );
}

// The two observations must be distinct and bind to their own preparations.
// An untried alternative is never a negative result.
export function comparePair(test: Pair, first?: Reading, second?: Reading) {
  if (
    !observes(test.first, first) ||
    !observes(test.second, second) ||
    first.ref === second.ref ||
    !pairPreparations(test.mode, test.factor, test.first, test.second)
  )
    return;
  return {
    mode: test.mode,
    factor: test.factor,
    witness: first.witness,
    refs: [first.ref, second.ref],
    outcomes: [first.result, second.result],
    different: first.result !== second.result,
  };
}
