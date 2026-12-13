import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { room } from '../rs05f/rooms.mjs';
import {
  readChoices,
  rankChoices,
  freshBelief,
  compareReturns,
  assessExperiment,
} from '../../../../src/sic/conditional-choice.ts';
const sha = '7b40db50fb4c7bd44126341d73e89d85453608d3';
execFileSync('git', [
  'diff',
  '--exit-code',
  sha,
  '--',
  'src',
  'docs/diagnostics/sic-raisonnement-symbolique/rs05f/rooms.mjs',
]);
const arms = ['fixed', 'explore', 'prior', 'value'];
function tryPolicy(game, arm) {
  let obs = game.observe(),
    belief = freshBelief(),
    cost = 0,
    undo = false,
    first;
  while (obs.state === 'NOT_FINISHED' && cost < 12) {
    const scene = readChoices(obs.frame);
    assert.ok(scene);
    const plan = rankChoices(
      scene,
      belief,
      arm === 'prior' || arm === 'value' ? 'reversible' : arm,
      50 - cost,
    );
    // Before H the first entry under reversible ordering was selected unconditionally.
    const chosen = arm === 'prior' ? plan.options[0] : plan.chosen;
    const {
      box: [x, y],
      index,
    } = chosen;
    first ??= index;
    const before = String(cost),
      next = game.click({ x: x + 6, y: y + 5 }),
      after = String(++cost);
    if (next.state !== 'NOT_FINISHED') {
      obs = next;
      break;
    }
    const visible = readChoices(next.frame);
    const checked = compareReturns(scene, index, belief, visible, before, after);
    assert.ok(checked.belief);
    const result =
      !undo &&
      chosen.informative &&
      assessExperiment(scene, index, belief, visible, before, after, 50 - cost, next.canUndo, true);
    if (result && result.decision === 'undo') {
      const restored = game.undo();
      cost++;
      undo = true;
      assert.deepEqual(restored.frame, obs.frame);
      obs = restored;
    } else obs = next;
    belief = checked.belief;
  }
  assert.notEqual(obs.state, 'NOT_FINISHED');
  return [first, obs.state === 'WIN' ? cost : -cost, +undo];
}
for (const code of ['RLAI', 'RSRV']) {
  const records = [],
    stats = Object.fromEntries(
      arms.map((arm) => [arm, { wins: 0, gain: 0, loss: 0, common: 0, cost: 0, valueCost: 0, changed: 0 }]),
    );
  const decisions = { invest: 0, common: 0, none: 0 };
  for (let level = 2; level <= 6; level++)
    for (let seed = 201; seed <= 232; seed++) {
      const start = room(code, level, seed, 0, 2).observe();
      assert.deepEqual(start, room(code, level, seed, 1, 2).observe());
      const { information } = rankChoices(readChoices(start.frame), freshBelief(), 'reversible', 50);
      const decision = information?.decision ?? 'none';
      decisions[decision]++;
      let opening;
      for (const side of [0, 1]) {
        const results = arms.map((arm) => tryPolicy(room(code, level, seed, side, 2), arm));
        const first = results.map((r) => r[0]);
        if (side) assert.deepEqual(first, opening);
        else opening = first;
        const value = results.at(-1)[1];
        results.forEach(([index, score], i) => {
          const s = stats[arms[i]];
          s.wins += +(score > 0);
          s.gain += +(score < 0 && value > 0);
          s.loss += +(score > 0 && value < 0);
          if (score > 0 && value > 0) {
            s.common++;
            s.cost += score;
            s.valueCost += value;
          }
          s.changed += +(index !== first.at(-1));
        });
        records.push([level, seed, side, decision, ...results]);
      }
    }
  console.log(JSON.stringify({ code, decisions, stats }));
  writeFileSync(
    new URL(code + '.json', import.meta.url),
    JSON.stringify({ sha, arms, decisions, stats, records }) + '\n',
  );
}
