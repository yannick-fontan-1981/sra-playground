// Public black-box evaluation with resets. The fitted alphabet is deliberately
// small. Neither the game nor the meaning of a command is sent to the learner.
import { writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { createDim4Backend } from '../../../../../src/games/dim4/backend.ts';
import { createDim3Backend } from '../../../../../src/games/dim3/backend.ts';
import { createDim2Backend } from '../../../../../src/games/dim2/backend.ts';
import { createDimsBackend } from '../../../../../src/games/dims/backend.ts';
import { createHdleBackend } from '../../../../../src/games/hdle/backend.ts';
import { createSs12Backend } from '../../../../../src/games/sinking-star-ss12.ts';
import { createSs18Backend } from '../../../../../src/games/sinking-star-ss18.ts';
import { factorHistories } from '../../../../../src/sic/algebra/factoring.ts';
import { discoverBehavior, simulate } from '../../../../../src/sic/algebra/behavior.ts';

export const codes = {
  DIM3: createDim3Backend,
  DIM4: createDim4Backend,
  DIM2: createDim2Backend,
  DIMS: createDimsBackend,
  HDLE: createHdleBackend,
  SS12: createSs12Backend,
  SS18: createSs18Backend,
};
export const inputs = ['2', '5'];
export function episode(code) {
  const game = codes[code]();
  let before = game.dispatch({ type: 'load', code, level: 1 });
  return {
    pixels: () => before.frame.flat(),
    step(input) {
      if (
        before.level !== 1 ||
        before.state !== 'NOT_FINISHED' ||
        !before.availableActionIds.includes(Number(input))
      ) return null;
      const after = game.dispatch({ type: 'action', actionId: Number(input), data: {} });
      const changed = before.frame.some((row, y) => row.some((p, x) => p !== after.frame[y][x]));
      before = after;
      return after.levelsCompleted ? 'boundary' : changed ? 'changed' : 'still';
    },
  };
}
export function blackBox(code) {
  let serial = 0;
  return (word) => {
    const game = episode(code);
    return { receipt: 'observation-' + ++serial, outputs: Array.from(word, game.step) };
  };
}
export function fit(code) {
  const experiment = blackBox(code),
    prefixes = new Set(),
    history = [];
  const models = [5, 7].map((depth) => {
    const result = discoverBehavior(
      inputs,
      (word) => {
        for (let n = 1; n <= word.length; n++) prefixes.add(word.slice(0, n).join(''));
        const response = experiment(word);
        if (!response.outputs.includes(null)) history.push({ word, ...response });
        return response;
      },
      { states: 24, depth, experiments: 600, actions: 5000, work: 30000 },
    );
    const { machine, ...metrics } = result;
    return { machine, depth, metrics: { ...metrics, states: machine?.states.length } };
  });
  const factors = factorHistories(history, 4, 100000);
  assert.equal(factors.status, 'complete');
  return { experiment, prefixes, history, models, factors };
}

export function learn(code) {
  const { experiment, prefixes, models, factors } = fit(code);
  const test = 9;
  const examples = [];
  for (let n = 0; n < 2 ** test; n++) {
    const word = Array.from({ length: test }, (_, j) => inputs[(n >> j) & 1]);
    if (prefixes.has(word.join(''))) continue;
    const { outputs } = experiment(word);
    if (outputs.includes(null)) continue;
    examples.push({ word, outputs });
  }
  let missing = 0,
    errors = 0;
  for (const { word, outputs } of examples) {
    const result = factors.predict(word);
    if (result.status !== 'forecast') missing++;
    else if (result.outputs.some((p, i) => p !== outputs[i])) errors++;
  }
  const split = { hypotheses: factors.models, errors, missing, work: factors.work };
  // A fresh, longer evaluation is never consulted for fitting or model choice.
  const longer = { length: 11, heldOut: 0, misses: 0, wrong: 0, ordinary: models.map(() => 0) };
  for (let n = 0; n < 2 ** longer.length; n++) {
    const word = Array.from({ length: longer.length }, (_, j) => inputs[(n >> j) & 1]);
    if (prefixes.has(word.join(''))) continue;
    const { outputs } = experiment(word);
    if (outputs.includes(null)) continue;
    longer.heldOut++;
    const result = factors.predict(word);
    if (result.status !== 'forecast') longer.misses++;
    else if (result.outputs.some((p, i) => p !== outputs[i])) longer.wrong++;
    for (const [i, { machine }] of models.entries()) {
      if (!machine) {
        longer.ordinary[i] = null;
        continue;
      }
      if (simulate(machine, word).outputs.some((p, j) => p !== outputs[j])) longer.ordinary[i]++;
    }
  }
  return {
    code,
    test,
    heldOut: examples.length,
    split,
    longer,
    models: models.map(({ machine, depth, metrics }) => {
      if (!machine) return { depth, ...metrics };
      let wrong = 0,
        missed = 0,
        flat = 0;
      const first = inputs.map((i) => simulate(machine, [i]).outputs[0]);
      for (const { word, outputs } of examples) {
        const prediction = simulate(machine, word).outputs;
        const errors = prediction.filter((p, j) => p !== outputs[j]).length;
        wrong += Number(errors > 0);
        missed += errors;
        flat += Number(word.some((a, i) => first[inputs.indexOf(a)] !== outputs[i]));
      }
      return { depth, ...metrics, wrong, missed, flat };
    }),
  };
}
if (import.meta.main) {
  const results = [];
  for (const code of Object.keys(codes)) {
    const run = learn(code);
    results.push(run);
    console.log(
      code,
      run.heldOut,
      run.split.hypotheses.map((t) => [t.selector, t.parts]),
      run.split.missing,
      run.split.errors,
      run.models.map((m) => [m.reason ?? m.states, m.wrong, m.flat]),
    );
  }
  assert.ok(results.every((r) => r.heldOut > 0));
  writeFileSync(process.argv[2], JSON.stringify(results, null, 2) + '\n');
}
