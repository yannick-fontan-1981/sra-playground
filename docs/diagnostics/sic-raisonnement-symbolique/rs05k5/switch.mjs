import { room } from '../rs05f/rooms.mjs';
import {
  readChoices,
  rankChoices,
  compareReturns,
  freshBelief,
  assessExperiment,
} from '../../../../src/sic/conditional-choice.ts';
import { conventionAfter, selectConvention } from '../../../../src/sic/inner-voice-convention.ts';
import assert from 'node:assert/strict';
const contract = 'paired-columns-additive-wrap-v1';
const code = process.argv[2];
const budget = 12;
const records = [];
const play = (game, episode, prior, initial) => {
  let obs = game.observe(),
    belief = freshBelief(),
    undo = 0,
    learned,
    first;
  const path = [];
  while (obs.state === 'NOT_FINISHED' && path.length < budget) {
    const scene = readChoices(obs.frame);
    if (!scene) break;
    const choice =
      !path.length && initial
        ? initial
        : rankChoices(scene, belief, 'reversible', budget - path.length).chosen;
    const {
      index,
      box: [x, y],
    } = choice;
    first ??= index;
    const before = episode + '/' + path.length;
    const actual = game.click({ x: x + 6, y: y + 5 });
    path.push(index);
    if (actual.state !== 'NOT_FINISHED') {
      obs = actual;
      break;
    }
    const after = episode + '/' + path.length,
      visible = readChoices(actual.frame);
    const checked = compareReturns(scene, index, belief, visible, before, after);
    if (!checked.belief) break;
    learned ??= conventionAfter(scene, index, visible, before, after, contract);
    const result =
      !undo &&
      choice.informative &&
      assessExperiment(
        scene,
        index,
        belief,
        visible,
        before,
        after,
        budget - path.length,
        actual.canUndo,
        true,
      );
    if (result && result.decision === 'undo') {
      const back = game.undo();
      path.push('undo');
      undo++;
      assert.deepEqual(readChoices(back.frame), scene);
      obs = back;
    } else obs = actual;
    belief = checked.belief;
  }
  return {
    first,
    learned,
    undo,
    path,
    credit: obs.levelsCompleted,
    cost: path.length,
    contradiction: !!(prior && learned && prior.model !== learned.model),
  };
};
for (let level = 2; level <= 6; level++)
  for (let seed = 301; seed <= 316; seed++) {
    const training = play(room(code, level, seed, 0, 2), 'train-' + level + '-' + seed);
    if (!training.credit || !training.learned) {
      records.push({ level, seed, eligible: false });
      continue;
    }
    const prior = training.learned;
    const make = (side) => room(code, level, seed + 100, side, 2);
    const seen = make(0).observe();
    assert.deepEqual(seen, make(1).observe());
    const scene = readChoices(seen.frame);
    const p = selectConvention(scene, budget, contract, prior);
    const noEvidence = selectConvention(scene, budget, contract);
    assert.equal(noEvidence.chosen.index, p.base.index);
    assert.deepEqual(p.belief.models, [0, 1]);
    const changed = p.chosen.index !== p.base.index;
    const outcomes = [0, 1].map((side) => {
      const fresh = play(make(side), 'transfer', prior, p.base);
      const guarded = changed ? play(make(side), 'transfer', prior, p.chosen) : fresh;
      if (guarded.learned) assert.equal(guarded.learned.model, side);
      return { side, fresh, guarded };
    });
    records.push({ level, seed, eligible: true, changed, training, used: p.used, outcomes });
  }
const valid = records.filter((r) => r.eligible);
const stats = [0, 1].map((side) => {
  const rows = valid.map((r) => r.outcomes[side]);
  const common = rows.filter((r) => r.fresh.credit && r.guarded.credit);
  const sum = (arr, f) => arr.reduce((a, b) => a + Number(f(b)), 0);
  return {
    side,
    common: common.length,
    gain: sum(rows, (r) => r.guarded.credit && !r.fresh.credit),
    loss: sum(rows, (r) => r.fresh.credit && !r.guarded.credit),
    fresh: sum(common, (r) => r.fresh.cost),
    guarded: sum(common, (r) => r.guarded.cost),
    undo: sum(rows, (r) => r.guarded.undo),
    contradiction: sum(rows, (r) => r.guarded.contradiction),
    unchangedKnowledge: sum(rows, (r) => !r.guarded.learned),
  };
});
console.log(
  JSON.stringify({
    code,
    budget,
    setups: records.length,
    eligible: valid.length,
    changed: valid.filter((r) => r.changed).length,
    stats,
    records,
  }),
);
