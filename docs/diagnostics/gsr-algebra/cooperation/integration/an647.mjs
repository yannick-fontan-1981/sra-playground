import { start, games, digest } from './an469-native.mjs';
import { hash } from './an313-receipts.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { traceBank } from './an639-trace.mjs';
import { factorial, choices } from '../../../../../src/gsa/causal-links.mjs';
import { duration, induce, orient, recall, dispatch } from '../../../../../src/gsa/functional-relay.mjs';
import { phaseRules, binding } from '../../../../../src/gsa/phase-transfer.mjs';
import { repairFailure } from '../../../../../src/gsa/contrast-repair.mjs';
import { follow } from './an565-native.mjs';
import assert from 'node:assert/strict';
const alt = process.argv.includes('--replicate');
const cat = (n) => [0, 1, 2].flatMap((i) => unpack('AN' + n + '-' + i));
const data = cat(alt ? 645 : 644),
  library = cat(640),
  sources = unpack('AN633'),
  wins = [],
  checks = [];
for (const { code, fold, split } of games) {
  const g = data.find((r) => r.code === code);
  const s = await start(code, 1, alt ? 'AN623/v1/' : undefined);
  const tests = g.branches.prior.slice(0, 2),
    repair = repairFailure(tests),
    phase = binding(phaseRules(sources, fold), s.commands, tests);
  const { clocks, returns } = induce(library, fold);
  const open = !tests.at(-1)?.pass && !phase && !repair.length;
  const geometry = open ? orient(s.b.frame, s.commands, tests) : null;
  const route = open ? recall(returns, s.commands, tests) : null;
  const plan = { clocks, geometry, route };
  assert.equal(g.seal, hash({ plan, phase, repair, tests }));
  assert.deepEqual(g.plan, plan);
  assert.equal(g.fold, fold);
  assert.equal(g.split, split);
  const paths = new Set();
  for (const [arm, runs] of Object.entries(g.branches)) {
    assert.deepEqual(runs.slice(0, 2), tests);
    assert.ok(runs.length <= 3 && runs.slice(0, -1).every((t) => !t.pass));
    for (const [t, r] of runs.entries()) {
      assert.ok(r.events.length <= 8);
      let state = digest(s.b);
      for (const [j, e] of r.events.entries()) {
        assert.equal(e.state, state);
        state = e.after;
        assert.equal(e.pass, r.pass && j === r.events.length - 1);
        if (t === 2 && arm === 'analogy' && open && !r.abort) {
          const instruction = dispatch(plan, r.events.slice(0, j), arm);
          assert.deepEqual(e.instruction ?? null, instruction);
          if (instruction) assert.equal(e.i, instruction.i);
        }
      }
      if (!r.pass) continue;
      const path = r.events.map((e) => e.i),
        key = path.join('/');
      if (!paths.has(key)) {
        const replay = await follow(s, path);
        assert.ok(replay.pass && replay.b.levelsCompleted > s.b.levelsCompleted);
        assert.deepEqual(
          replay.edges.map((e) => e.after),
          r.events.map((e) => e.after),
        );
        wins.push({ code, path, completed: replay.b.levelsCompleted, digest: state });
        paths.add(key);
      }
    }
  }
  const final = g.branches.analogy.at(-1);
  if (!final.pass || g.branches.prior.at(-1).pass) continue;
  const bank = traceBank(s),
    path = final.events.map((e) => e.i);
  const doses = [],
    omissions = [],
    trials = [],
    removals = [];
  if (geometry && !route) {
    for (let k = 0; k <= 7; k++) {
      const prefix = Array(k).fill(geometry.a);
      const prep = await bank.run(prefix);
      const outcomes = [];
      for (const i of s.commands.keys()) {
        const r = await bank.run(prefix.concat(i));
        outcomes.push(r.length === k + 1 ? r.at(-1).pass : null);
      }
      doses.push({ k, alone: !!prep.at(-1)?.pass, outcomes });
    }
    for (const c of clocks) {
      const count = duration(clocks.filter((x) => x.fold !== c.fold));
      removals.push({
        fold: c.fold,
        count,
        pass: count === null ? g.branches.prior.at(-1).pass : doses[count].outcomes[geometry.b],
      });
    }
  }
  for (let j = 0; j < path.length; j++) {
    const run = await bank.run(path.toSpliced(j, 1));
    omissions.push({ j, used: run.length, pass: !!run.at(-1)?.pass });
  }
  const j = path.length - 3;
  if (j >= 0)
    for (const x of s.commands.keys())
      for (const y of s.commands.keys()) {
        if (x === path[j] || y === path[j + 1]) continue;
        const batch = [];
        for (const seq of choices(path, j, x, y)) batch.push(await bank.run(seq));
        trials.push({ x, y, result: factorial(...batch, j) });
      }
  checks.push({ code, path, doses, omissions, removals, trials, calls: bank.calls });
}
const id = 'AN647' + (alt ? '-alt' : '');
publish(id + '.json', { digest: hash(data), games: games.length, wins, checks });
console.log(
  id,
  wins.length,
  checks.map((r) => r.code),
);
