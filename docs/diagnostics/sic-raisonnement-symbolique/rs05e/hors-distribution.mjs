// Supplemental audit. No edits to the game, solver, ranked choices or website.
// node docs/diagnostics/sic-raisonnement-symbolique/rs05e/hors-distribution.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { layout, begin, apply, complete } from '../../../../src/games/signal/round.ts';
import { draw } from '../../../../src/games/signal/draw.ts';
import { readChoices, compareReturns, freshBelief, rankChoices } from '../../../../src/sic/conditional-choice.ts';

const freeze = '5cd6f8ff24dd7ad875861b4eff5ff8fc31d541e2';
execFileSync('git', ['diff', '--exit-code', freeze, '--', 'src']);
const hash = data => createHash('sha256').update(JSON.stringify(data)).digest('hex');
const policies = ['adaptive', 'fixed', 'direct', 'explore'];
function room(code, level, i, random) {
  const seed = parseInt(hash(['e8a4066a231b385ebe5bf7465cb7c35f050ae2ec', code, level, i]).slice(0, 8), 16);
  const panel = layout(code, level, seed);
  if (random) {
    let k = 0;
    const pick = n => parseInt(hash([freeze, code, level, i, k++]).slice(0, 8), 16) % n;
    const dose = () => Array.from({length: 1 + pick(2)}, () => pick(panel.capacity.length));
    panel.cards = panel.cards.map(() => [dose(), dose()]);
  }
  return panel;
}
// With independent per-colour cycles, all orders of the same subset lead
// to the same final reading. A clairvoyant upper bound, never seen by SIC.
function reachable(panel, state = begin(panel), start = 0) {
  if (complete(panel, state)) return true;
  if (state.energy === 0) return false;
  for (let j = start; j < panel.cards.length; j++)
    if (reachable(panel, apply(panel, state, j), j + 1)) return true;
  return false;
}
function play(panel, policy) {
  let state = begin(panel), prior = freshBelief(), scene = readChoices(draw(panel, state));
  const initial = hash(scene), decisions = [];
  while (!complete(panel, state) && state.energy > 0) {
    assert.ok(scene);
    const { chosen } = rankChoices(scene, prior, policy);
    const ref = hash(scene);
    const index = panel.points.findIndex(([x,y]) => x === chosen.box[0] && y === chosen.box[1]);
    assert.ok(index >= 0 && state.available[index]);
    decisions.push({ card: index + 1, progress: chosen.progress, test: chosen.informative, models: prior.models, predicted: chosen.predictions });
    state = apply(panel, state, index);
    if (!complete(panel, state) && state.energy > 0) {
      const returned = readChoices(draw(panel, state));
      prior = compareReturns(scene, chosen.index, prior, returned, ref, hash(returned)).belief;
      assert.ok(prior?.models.includes(panel.side));
      scene = returned;
    }
  }
  return { initial, decisions, win: complete(panel, state) };
}
function audit(code, random) {
  const scores = policies.map(() => ({won: 0, both: 0, gain: 0, loss: 0, sharedActions: [0,0]}));
  const counts = { reachable: 0, possiblePairs: 0, firstTest: 0, forgoTest: 0, lessProgress: 0,
    costlyTest: 0, costlyTestGainOverDirect: 0, costlyTestLossToDirect: 0 };
  const pairs = [];
  let example;
  for (let level = 2; level <= 6; level++) for (let i = 0; i < 32; i++) {
    const panel = room(code, level, i, random);
    const pair = [];
    for (const side of [0, 1]) {
      const actual = { ...panel, side };
      const r = policies.map(p => play(actual, p));
      const [a, f, d, e] = r;
      const possible = reachable(actual);
      counts.reachable += Number(possible);
      assert.ok(possible || !r.some(g => g.win));
      assert.ok(r.every(g => g.initial === a.initial));
      if (side) {
        assert.equal(pair[0].r[0].initial, a.initial);
        assert.deepEqual(pair[0].r.map(g => g.decisions[0]), r.map(g => g.decisions[0]));
        counts.possiblePairs += Number(possible && pair[0].possible);
      }
      r.forEach((g, p) => {
        const s = scores[p];
        s.won += Number(g.win);
        if (side && g.win && pair[0].r[p].win) s.both++;
        if (a.win && !g.win) s.gain++;
        if (!a.win && g.win) s.loss++;
        if (a.win && g.win) {
          s.sharedActions[0] += a.decisions.length;
          s.sharedActions[1] += g.decisions.length;
        }
      });
      const first = a.decisions[0];
      if (first.test) counts.firstTest++;
      if (!first.test && e.decisions[0].test) counts.forgoTest++;
      if (first.progress < d.decisions[0].progress) {
        counts.lessProgress++;
        if (first.test && !d.decisions[0].test) {
          counts.costlyTest++;
          if (a.win && !d.win) counts.costlyTestGainOverDirect++;
          if (!a.win && d.win) counts.costlyTestLossToDirect++;
          if (!example && a.win && !d.win) example = { level, i, side, r };
        }
      }
      pair.push({ possible, r });
    }
    pairs.push([level, i, ...pair.map(({possible,r}) => [possible, ...r.map(g => g.decisions.length * (g.win ? 1 : -1))])]);
  }
  console.log(code, random, counts, scores.map(s => [s.won,s.both,s.gain,s.loss]));
  return {code, random, counts, scores, example, pairs};
}
const results = [];
for (const random of [false,true]) for (const code of ['RLAI','RSRV']) results.push(audit(code,random));
writeFileSync(new URL('./hors-distribution.json', import.meta.url), JSON.stringify({freeze,policies,results}) + '\n');
