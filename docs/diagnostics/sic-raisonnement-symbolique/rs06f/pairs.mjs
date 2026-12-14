import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync, readFileSync, existsSync, appendFileSync } from 'node:fs';
import { createSignalBackend } from '../../../../src/games/signal/backend.ts';
import {
  rankChoices,
  readChoices,
  compareReturns,
  freshBelief,
} from '../../../../src/sic/conditional-choice.ts';

const frozen = '29b73d5d4c4064038bd1cfb5d02eecea2db87089',
  prior = 'fd7b4e5558b24e8356c93cc255686f26ecbb4a65';
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });
git('diff', '--exit-code', frozen, '--', 'src');
const old = git('show', prior + ':src/sic/conditional-choice.ts');
const hooks = registerHooks({
  load(url, ctx, next) {
    if (url.endsWith('/sic/conditional-choice.ts?specialized'))
      return { format: 'module-typescript', shortCircuit: true, source: old };
    return next(url, ctx);
  },
});
const specialized = await import('../../../../src/sic/conditional-choice.ts?specialized');
hooks.deregister();
const digest = (o) => createHash('sha256').update(JSON.stringify(o)).digest('hex');
const modes = ['adaptive', 'fixed', 'forget', 'blind', 'direct'];
const [progress, out] = process.argv.slice(2);
const resume =
  progress && existsSync(progress)
    ? readFileSync(progress, 'utf8').trim().split(/\r?\n/).filter(Boolean).map(JSON.parse)
    : [];
const results = [];
const view = (p) => ({
  chosen: p.chosen.index,
  information: p.information,
  options: p.options.map(({ contrast, ...v }) => v),
});
async function trial(code, level, seed, side) {
  const room = { level, seed, side };
  const game = createSignalBackend(code, room);
  const start = () => game.dispatch({ type: 'load', code });
  const doAct = (data) => game.dispatch({ type: 'action', actionId: 6, data });
  const initial = await start(),
    root = { board: initial, ref: digest(initial.frame), edges: new Map() };
  let cursor = root,
    edges = 0,
    replayed = 0,
    visits = 0,
    legacy = 0;
  const scores = [],
    first = [],
    paths = [];
  for (const mode of modes) {
    const policy = mode === 'forget' ? 'adaptive' : mode === 'blind' ? 'fixed' : mode;
    const remember = mode !== 'forget' && mode !== 'blind';
    let node = root,
      belief = freshBelief();
    const path = [];
    while (node.board.state === 'NOT_FINISHED') {
      assert.ok(path.length < 10);
      const scene = (node.scene ??= readChoices(node.board.frame));
      assert.ok(scene);
      const key = policy + ':' + belief.models.join('/');
      node.plans ??= new Map();
      if (!node.plans.has(key)) node.plans.set(key, rankChoices(scene, belief, policy));
      const plan = node.plans.get(key);
      if (mode === 'adaptive') {
        assert.deepEqual(view(plan), view(specialized.rankChoices(scene, belief, policy)));
        legacy++;
      }
      const a = plan.chosen,
        [l, t, r, b] = a.box;
      const data = { x: Math.floor((l + r) / 2), y: Math.floor((t + b) / 2) };
      const command = JSON.stringify(data);
      if (!path.length) first.push(command);
      visits++;
      if (!node.edges.has(command)) {
        if (cursor !== node) {
          assert.equal(digest((await start()).frame), root.ref);
          for (const p of path) {
            const board = await doAct(p.data);
            assert.equal(digest(board.frame), p.next);
            replayed++;
          }
        }
        const board = await doAct(data);
        cursor = { board, ref: digest(board.frame), edges: new Map() };
        node.edges.set(command, cursor);
        edges++;
      }
      const next = node.edges.get(command);
      path.push({ data, next: next.ref });
      if (next.board.state === 'NOT_FINISHED') {
        const response = (next.scene ??= readChoices(next.board.frame));
        const read = compareReturns(scene, a.index, belief, response, node.ref, next.ref);
        assert.ok(read.belief);
        if (a.informative) assert.equal(read.belief.models.length, 1);
        belief = remember ? read.belief : freshBelief();
      }
      node = next;
    }
    const won = node.board.state === 'WIN';
    assert.equal(won, node.board.levelsCompleted === 1);
    scores.push((won ? 1 : -1) * path.length);
    paths.push(path);
  }
  const sameFirst = first.map((f) => f === first[0]);
  const diverge = paths.map((p) =>
    p.findIndex((v, i) => JSON.stringify(v.data) !== JSON.stringify(paths[0][i]?.data)),
  );
  return {
    code,
    level,
    seed,
    side,
    initial: root.ref,
    first,
    scores,
    sameFirst,
    diverge,
    visits,
    edges,
    replayed,
    legacy,
    trace: digest(paths),
  };
}

for (const code of ['RLAI', 'RSRV'])
  for (let level = 2; level <= 6; level++) {
    for (let i = 0; i < 32; i++) {
      const seed = parseInt(digest([frozen, code, level, i]).slice(0, 8), 16);
      for (let side = 0; side <= 1; side++) {
        const cached = resume[results.length];
        const t = cached ?? (await trial(code, level, seed, side));
        assert.deepEqual([t.code, t.level, t.seed, t.side], [code, level, seed, side]);
        if (side === 1) {
          assert.equal(t.initial, results.at(-1).initial);
          assert.deepEqual(t.first, results.at(-1).first);
        }
        if (progress && !cached) appendFileSync(progress, JSON.stringify(t) + '\n');
        results.push(t);
      }
    }
    console.log(code, level, results.length);
  }
const analysis = [];
for (const code of ['RLAI', 'RSRV']) {
  const cases = results.filter((t) => t.code === code);
  for (let i = 0; i < modes.length; i++) {
    const common = cases.filter((t) => t.scores[i] > 0 && t.scores[0] > 0);
    const sum = (ts, fn) => ts.reduce((a, t) => a + fn(t), 0);
    analysis.push({
      code,
      mode: modes[i],
      won: cases.filter((t) => t.scores[i] > 0).length,
      gain: cases.filter((t) => t.scores[i] < 0 && t.scores[0] > 0).length,
      loss: cases.filter((t) => t.scores[i] > 0 && t.scores[0] < 0).length,
      first: cases.filter((t) => !t.sameFirst[i]).length,
      later: cases.filter((t) => t.diverge[i] > 0).length,
      steps: sum(common, (t) => t.scores[i]),
      adaptive: sum(common, (t) => t.scores[0]),
    });
  }
}
const sums = Object.fromEntries(
  ['visits', 'edges', 'replayed', 'legacy'].map((k) => [k, results.reduce((a, r) => a + r[k], 0)]),
);
const paper = {
  frozen,
  prior,
  modes,
  analysis,
  sums,
  digest: digest(results),
  byRoom: results.map((t) => [t.code, t.level, t.seed, t.side, ...t.scores]),
};
console.table(analysis);
console.log(sums);
if (out) writeFileSync(out, JSON.stringify(paper, null, 2) + '\n', { flag: 'wx' });
else assert.deepEqual(paper, JSON.parse(readFileSync(new URL('pairs.json', import.meta.url))));
