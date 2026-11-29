import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';
import { digest } from './sic-recursive-pilots.mjs';

function indexTrials(trials, sealed) {
  const index = new Map();
  for (const trial of trials) {
    const { code, mode, status, target, levels, actions, authority, effects, levelStats, parallelWorkers } = trial;
    assert.match(code, /^[A-Z0-9]+$/);
    assert.ok(!sealed.test(code), 'Reserved game cannot enter the development cycle');
    assert.equal(mode, 'sic', `${code} must be run in strict SIC`);
    assert.ok(['paused', 'stopped'].includes(status), `${code} has an incomplete replay`);
    assert.ok(Number.isSafeInteger(parallelWorkers) && parallelWorkers > 0);
    assert.ok(Number.isSafeInteger(target) && target > 0 && Number.isSafeInteger(levels) && levels >= 0 && levels <= target);
    assert.ok(levelStats.length > 0 && levelStats.length === Math.min(levels + 1, target));
    for (const [i, level] of levelStats.entries()) {
      assert.equal(level.level, i + 1);
      assert.equal(level.won, i < levels);
      assert.equal(level.budget.source, 'matched_comparison');
      assert.ok(Number.isSafeInteger(level.budget.actions) && level.budget.actions > 0);
      assert.ok(Number.isSafeInteger(level.budget.activeTimeMs) && level.budget.activeTimeMs > 0);
      assert.deepEqual(level.budget, levelStats[0].budget);
      assert.ok(Number.isSafeInteger(level.actions) && level.actions >= 0 && level.actions <= level.budget.actions);
    }
    assert.equal(authority, actions, `${code} has a command outside strict SIC`);
    assert.equal(effects.length, actions);
    assert.equal(levelStats.reduce((sum, level) => sum + level.actions, 0), actions);
    assert.ok(!index.has(code), `Duplicate native trial for ${code}`);
    index.set(code, trial);
  }
  assert.ok(index.size > 0, 'A comparison needs at least one native trial');
  return index;
}

function summarize(trial) {
  return {
    levels: trial.levels,
    gestures: trial.actions,
    reason: trial.reason,
    byLevel: trial.levelStats.map(({ level, won, actions }) => ({ level, won, actions })),
    finalRasterUnchanged: trial.effects.filter(effect => effect[2] === 0).length,
  };
}

function decision(effect) {
  if (!effect) return null;
  const [command, parameters, , , , , strategy, family] = effect;
  return { command, parameters, family, strategy };
}

function firstDifference(before, after, project) {
  for (let i = 0; i < Math.max(before.length, after.length); i++) {
    const left = project(before[i]), right = project(after[i]);
    if (!isDeepStrictEqual(left, right)) return { gesture: i + 1, before: left, after: right };
  }
  return null;
}

function priority(comparison) {
  if (comparison.deltaLevels < 0) return 0;
  return comparison.pass ? 2 : 1;
}

// Receipt effects contain final-raster changes. An unchanged final raster alone
// does not distinguish a useless probe from a wait, transient effect or new fact.
export function compareNativeTrials(before, after, sealed) {
  const reference = indexTrials(before, sealed), candidate = indexTrials(after, sealed);
  assert.deepEqual([...candidate.keys()].sort(), [...reference.keys()].sort(), 'Native trial sets differ');
  return [...reference].map(([id, prior]) => {
    const next = candidate.get(id);
    assert.equal(next.target, prior.target, `${id} targets differ`);
    assert.equal(next.parallelWorkers, prior.parallelWorkers, `${id} worker counts differ`);
    const budget = prior.levelStats[0].budget;
    assert.deepEqual(next.levelStats[0].budget, budget, `${id} budgets differ`);
    const deltaLevels = next.levels - prior.levels;
    const lostGestures = next.actions - prior.actions;
    const disposition = deltaLevels > 0 ? 'native_gain'
      : deltaLevels < 0 ? 'native_regression'
      : next.levels < next.target ? 'unresolved_native_transition'
      : lostGestures > 0 ? 'cost_increase' : lostGestures < 0 ? 'cost_reduction' : 'same_score_and_cost';
    return {
      id, target: next.target, workers: next.parallelWorkers, budget, disposition,
      pass: next.levels === next.target && deltaLevels >= 0 && (deltaLevels > 0 || lostGestures <= 0),
      before: summarize(prior), after: summarize(next), deltaLevels,
      gestureDeltaAtSameScore: deltaLevels === 0 ? lostGestures : null,
      firstDecisionDifference: firstDifference(prior.effects, next.effects, decision),
      firstCommandDifference: firstDifference(prior.effects, next.effects, effect => effect?.slice(0, 2) ?? null),
      receiptDigests: { before: digest(prior), after: digest(next) },
    };
  }).sort((left, right) => priority(left) - priority(right));
}
