import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { room } from './rooms.mjs';
import {
  readChoices,
  freshBelief,
  rankChoices,
  compareReturns,
  assessExperiment,
} from '../../../../src/sic/conditional-choice.ts';

const [code, sha, mode] = process.argv.slice(2);
assert.ok(['RLAI', 'RSRV'].includes(code));
assert.match(sha, /^[0-9a-f]{40}$/);
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const here = 'docs/diagnostics/sic-raisonnement-symbolique/rs05f';
git('diff', '--exit-code', sha, '--', 'src', here + '/measure.mjs', here + '/rooms.mjs');
const replication = mode === 'replication';
const methods = ['adaptive', 'always', 'forget', 'reactive', 'reversible'];
function trial(game, method) {
  let obs = game.observe(),
    belief = freshBelief(),
    count = 0,
    undos = 0,
    keep = 0,
    first;
  while (obs.state === 'NOT_FINISHED' && count < 12) {
    const scene = readChoices(obs.frame);
    assert.ok(scene);
    const policy = ['adaptive', 'reactive'].includes(method) ? 'adaptive' : 'reversible';
    const { chosen } = rankChoices(scene, belief, policy, 50 - count);
    const {
      index,
      box: [x, y],
    } = chosen;
    first ??= index;
    const before = String(count);
    const next = game.click({ x: x + 6, y: y + 5 });
    const after = String(++count);
    if (next.state !== 'NOT_FINISHED') {
      obs = next;
      break;
    }
    const visible = readChoices(next.frame);
    const checked = compareReturns(scene, index, belief, visible, before, after);
    assert.ok(checked.belief);
    if (!undos && chosen.informative && method !== 'adaptive') {
      const result = assessExperiment(
        scene,
        index,
        belief,
        visible,
        before,
        after,
        50 - count,
        next.canUndo,
        true,
      );
      if (result.decision === 'undo' || (method === 'always' && result.model !== null)) {
        const restored = game.undo();
        count++;
        undos++;
        assert.deepEqual(restored.frame, obs.frame);
        obs = restored;
        belief = method === 'forget' ? freshBelief() : checked.belief;
        continue;
      }
      keep++;
    }
    belief = checked.belief;
    obs = next;
  }
  assert.notEqual(obs.state, 'NOT_FINISHED');
  return { score: obs.state === 'WIN' ? count : -count, undos, keep, first };
}
const paired = [],
  witnesses = {};
const totals = Object.fromEntries(
  methods.map((m) => [
    m,
    { wins: 0, undos: 0, keep: 0, cost: 0, gains: 0, losses: 0, common: 0, commonCost: 0, commonWithUndo: 0 },
  ]),
);
let switches = 0;
for (let difficulty = 2; difficulty <= 6; difficulty++)
  for (let n = 1; n <= 32; n++) {
    const seed = n + (replication ? 100 : 0),
      shift = replication ? 3 : 1;
    assert.deepEqual(
      room(code, difficulty, seed, 0, shift).observe(),
      room(code, difficulty, seed, 1, shift).observe(),
    );
    let opening;
    for (const side of [0, 1]) {
      const config = [difficulty, seed, side, shift];
      const results = methods.map((m) => trial(room(code, ...config), m));
      const f = results.at(-1);
      if (side)
        assert.deepEqual(
          results.map((r) => r.first),
          opening,
        );
      else opening = results.map((r) => r.first);
      if (f.first !== results[0].first) switches++;
      if (f.undos && results[0].score < 0 && results[2].score < 0) witnesses[side] ??= config;
      for (const [i, r] of results.entries()) {
        const t = totals[methods[i]];
        t.wins += +(r.score > 0);
        t.cost += Math.abs(r.score);
        t.undos += r.undos;
        t.keep += r.keep;
        if (r.score < 0 && f.score > 0) t.gains++;
        if (r.score > 0 && f.score < 0) t.losses++;
        if (r.score > 0 && f.score > 0) {
          t.common++;
          t.commonCost += r.score;
          t.commonWithUndo += f.score;
        }
      }
      paired.push([...config, ...results.map((r) => r.score), f.undos]);
    }
  }
const report = { code, sha, replication, methods, totals, switches, witnesses };
console.log(JSON.stringify(report));
writeFileSync(
  new URL(code + (replication ? '-replication' : '') + '.json', import.meta.url),
  JSON.stringify({ ...report, paired }, null, 0) + '\n',
);
