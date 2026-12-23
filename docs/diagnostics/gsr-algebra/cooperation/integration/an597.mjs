import assert from 'node:assert/strict';
import { start, digest, progress, step, comparable } from './an469-native.mjs';
import { publish, read } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { hash } from './an313-receipts.mjs';
import { scene } from '../../../../../src/gsa/effect-laws.mjs';
import { fromCalibration } from '../../../../../src/gsa/rival-effects.mjs';
import { context, forecast } from '../../../../../src/gsa/goal-views.mjs';
import { selectViews } from '../../../../../src/gsa/finish-models.mjs';
import {
  arms as originalArms,
  choose,
  evaluate,
  revise,
  newStart,
} from '../../../../../src/gsa/finish-policy.mjs';
import { ProgramPolicy } from '../../../../../src/gsa/program-transfer.mjs';
import { GoalController } from '../../../../../src/gsa/goal-controller.mjs';
const guarded = process.argv.includes('--guard-plans');
const joint = guarded || process.argv.includes('--joint-plans');
const plans = joint || process.argv.includes('--plans');
const library = plans ? unpack('AN608').records : null;
const arms = guarded
  ? ['mechanical', 'guarded']
  : joint
    ? ['mechanical', 'novelGraph', 'hybrid']
    : plans
      ? ['amplitude', 'momentum', 'static', 'noDispute', 'endOnly', 'free', 'adaptive']
      : originalArms;
const shard = Number(process.argv.find((a) => a.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const fresh = process.argv.includes('--fresh');
const fits = read('AN594.json').models,
  ref = unpack('AN576-protected-' + shard),
  open = unpack('AN513');
const data = [];
for (const [idx, g] of unpack('AN505').entries()) {
  if (idx % 3 !== shard) continue;
  const { code, blocks, commands, split, fold } = g,
    base = ref[data.length];
  assert.equal(base.code, code);
  assert.equal(open[idx].code, code);
  assert.equal(hash(open[idx].plans), open[idx].seal);
  const history = base.branches.protected.slice(0, 2);
  const solved = history.some((r) => r.pass);
  const trees = selectViews(fits, fold),
    s = await start(code, 1);
  assert.equal(s.root, blocks[0].origin.digest);
  assert.deepEqual(s.commands, commands);
  const origin = scene(s.b.frame);
  const old = open[idx].plans.causal.map((p) => p.path[0]);
  const initial = fromCalibration(blocks);
  const entries = commands.map((c, i) => ({
    i,
    volume: initial.predict(origin, i, s.root, [])?.best.size ?? 0,
  }));
  const previous = newStart(entries, old);
  const alternative = entries.filter((t) => t.i !== old[2] && t.i !== previous);
  const next = plans && alternative.length ? newStart(alternative, old) : previous;
  const unseen = entries.filter((t) => ![old[2], next].includes(t.i));
  const first = joint
    ? fresh
      ? unseen.length
        ? newStart(unseen, old)
        : previous
      : old[2]
    : solved || !fresh
      ? old[2]
      : next;
  if (plans) {
    assert.equal(library[idx].code, code);
    assert.equal(library[idx].fold, fold);
    assert.ok(library[idx].programs.every((p) => p.fold !== fold));
  }
  const branches = {},
    consistent = new Map();
  for (const arm of arms) {
    if (solved && !joint) {
      branches[arm] = base.branches.protected;
      continue;
    }
    const events = [],
      path = [],
      misses = new Map(),
      model = fromCalibration(blocks);
    const planner = joint
      ? new GoalController(history, blocks[0], library[idx].programs, arm)
      : plans
        ? new ProgramPolicy(library[idx].programs, arm)
        : null;
    let b = s.b,
      driver;
    for (let t = 0; t < 8; t++) {
      const state = digest(b),
        now = scene(b.frame);
      const legal = commands.flatMap((c, i) => (b.availableActionIds.includes(c.id) ? [i] : []));
      if (!legal.length) break;
      const options = legal.map((i) => model.predict(now, i, state, path));
      let i = first,
        decision,
        program;
      if (t) {
        const ctx = context(origin, now, path);
        const menu = options.map((q, k) =>
          forecast(ctx, q ?? { i: legal[k], best: new Map() }, commands[legal[k]]),
        );
        const scored = evaluate(menu, trees, misses);
        const used = events.filter((e) => e.state === state).map((e) => e.i);
        decision = choose(scored, plans ? 'amplitude' : arm, t, used);
        i = decision.row.i;
        if (plans) {
          program = planner.decide(path, state, legal, scored, i, events);
          i = program.i;
          decision = { ...decision, row: scored.find((t) => t.i === i) };
        }
      }
      const cmd = commands[i];
      assert.ok(legal.includes(i));
      if (!t) {
        const launch = await s.run(cmd);
        driver = launch.d;
        b = launch.end;
        assert.equal(digest(b), blocks[0].results[i].digest);
      } else b = await step(driver, cmd);
      const after = digest(b),
        pass = progress(s.b, b),
        valid = comparable(s.b, b);
      const key = [...path, i].join('/');
      if (consistent.has(key)) assert.equal(after, consistent.get(key));
      consistent.set(key, after);
      const evidence = plans
        ? program
        : decision && {
            target: decision.target,
            options: decision.options,
            gap: decision.gap,
            p: decision.row.p,
            fixed: decision.row.fixed,
            spread: decision.row.spread,
          };
      events.push({ state, i, after, pass, evidence, status: [b.level, b.levelsCompleted, b.state] });
      if (!valid || pass) break;
      if (plans) planner.observe(now, scene(b.frame), events.at(-1), events);
      if (decision && (!plans || arm !== 'static')) revise(misses, decision.row);
      if (t) model.train(now, i, scene(b.frame), state, path, options[legal.indexOf(i)]);
      path.push(i);
    }
    branches[arm] = [...history, { events, pass: events.some((e) => e.pass) }];
  }
  data.push({ code, split, fold, first, old, solved, branches });
}
const id =
  (guarded
    ? fresh
      ? 'AN612-control-new-'
      : 'AN612-control-fixed-'
    : joint
      ? fresh
        ? 'AN612-new-'
        : 'AN612-fixed-'
      : plans
        ? fresh
          ? 'AN611-'
          : 'AN610-'
        : fresh
          ? 'AN598-'
          : 'AN597-') + shard;
publish(id + '.json', { digest: store(id, data), games: data.length });
console.log(
  id,
  data.length,
  ...arms.map(
    (a) =>
      a +
      '=' +
      data
        .filter((g) => !g.solved && g.branches[a][2].pass)
        .map((g) => g.code)
        .join(','),
  ),
);
