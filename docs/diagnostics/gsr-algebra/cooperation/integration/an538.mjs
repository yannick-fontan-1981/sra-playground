import { start, digest, comparable, step, progress } from './an469-native.mjs';
import { unpack, store } from './an352-io.mjs';
import { publish, read } from './an316-io.mjs';
import { CausalRevision, afterFailure } from '../../../../../src/gsa/causal-revision.mjs';
import { hash } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
import { InventiveRevision } from '../../../../../src/gsa/inventive-revision.mjs';
import { PairRevision } from '../../../../../src/gsa/pair-revision.mjs';
import { GoalRevision } from '../../../../../src/gsa/goal-revision.mjs';
import { ObjectiveRevision } from '../../../../../src/gsa/objective-revision.mjs';
import { selectModel } from '../../../../../src/gsa/win-hypotheses.mjs';
const objectives = process.argv.includes('--objectives');
const fits = objectives ? read('AN582.json').models : null;
const protect = process.argv.includes('--protect');
const review = protect || process.argv.includes('--review');
const goals = objectives || review || process.argv.includes('--goals');
const guard = process.argv.includes('--guard');
const pairs = guard || process.argv.includes('--pairs');
const recursive = process.argv.includes('--closure');
const discover = recursive || process.argv.includes('--discover');
const adaptive = goals || pairs || discover || process.argv.includes('--adaptive');
const control = process.argv.includes('--control');
const shard = Number(process.argv.find((k) => k.startsWith('--part='))?.slice(7));
assert.ok([0, 1, 2].includes(shard));
const data = unpack('AN513'),
  archive = unpack('AN505'),
  effects = unpack('AN510'),
  models = read('AN522.json').models;
const refs = unpack(
    (objectives
      ? 'AN576-protected-'
      : goals
        ? 'AN564-guard-'
        : pairs || discover
          ? 'AN540-adaptive-'
          : 'AN527-recall-') + shard,
  ),
  records = [];
for (const [j, g] of data.entries()) {
  if (j % 3 !== shard) continue;
  const { code, plans, seal, fold, split } = g,
    initial = archive[j],
    ref = refs[records.length];
  assert.equal(hash(plans), seal);
  assert.ok([ref, initial, effects[j]].every((t) => t.code === code));
  const s = await start(code, 1);
  assert.deepEqual(s.commands, initial.commands);
  assert.equal(s.root, initial.blocks[0].origin.digest);
  const model = models.find((t) => t.exclude === fold) ?? models[0];
  assert.ok(!model.folds.includes(fold));
  const branches = {},
    states = new Map();
  assert.ok(!(adaptive && control));
  for (const arm of objectives
    ? ['witness', 'rank', 'visual', 'investigate', 'rotate']
    : protect
      ? ['protected']
      : review
        ? ['observed', 'cautious', 'challenge']
        : goals
          ? ['reference', 'amplitude', 'matched', 'backward']
          : guard
            ? ['guard']
            : pairs
              ? ['baseline', 'single', 'blind', 'checked']
              : recursive
                ? ['closure']
                : discover
                  ? ['baseline', 'attempt', 'strict', 'question', 'shift']
                  : adaptive
                    ? ['adaptive']
                    : control
                      ? ['fixed', 'local', 'rotate', 'avoidOnly', 'contrastOnly']
                      : ['recall', 'anchor', 'predict', 'inquiry']) {
    const Agent = objectives
      ? ObjectiveRevision
      : goals
        ? GoalRevision
        : pairs
          ? PairRevision
          : discover
            ? InventiveRevision
            : CausalRevision;
    const world = new Agent(
      s.commands,
      {
        lead: initial.blocks[1].lead,
        slots: effects[j].blocks,
        origins: initial.blocks.map((b) => b.origin),
      },
      model,
      initial.blocks,
      objectives ? { arm, fit: selectModel(fits, fold) } : arm,
    );
    const runs = [];
    for (const [p, plan] of plans.causal.entries()) {
      const events = [],
        prefix = [];
      let d,
        b = s.b;
      if (adaptive) world.arm = afterFailure(runs);
      world.begin(plan, s.root);
      for (let t = 0; t < 8; t++) {
        const state = digest(b),
          frame = b.frame;
        const decision = world.planStep(frame, b.availableActionIds, state, 8 - t);
        if (!decision) break;
        const i = decision.f.i,
          c = s.commands[i];
        assert.ok(b.availableActionIds.includes(c.id));
        if (!t) {
          assert.equal(i, plan.path[0]);
          const launch = await s.run(c);
          d = launch.d;
          b = launch.end;
          assert.equal(digest(b), initial.blocks[0].results[i].digest);
        } else b = await step(d, c);
        const after = digest(b),
          pass = progress(s.b, b),
          valid = comparable(s.b, b);
        prefix.push(i);
        const key = prefix.join('/');
        if (states.has(key)) assert.equal(states.get(key), after);
        states.set(key, after);
        if (arm === 'recall') {
          const e = ref.branches.recall.runs[p].events[t];
          assert.equal(i, e.i);
          assert.equal(after, e.after);
        }
        if (arm === 'baseline' || ((discover || pairs) && p === 0)) {
          const refStep = ref.branches.adaptive[p].events[t];
          assert.equal(refStep.i, i);
          assert.equal(refStep.after, after);
        }
        if (objectives && (arm === 'witness' || p < 2)) {
          const e = ref.branches.protected[p].events[t];
          assert.equal(e.i, i);
          assert.equal(e.after, after);
        } else if (!objectives && goals && (arm === 'reference' || p === 0)) {
          const sample = ref.branches.guard[p].events[t];
          assert.equal(sample.i, i);
          assert.equal(sample.after, after);
        }
        const e = world.feedback(decision, frame, b.frame, after, pass, valid);
        events.push({ ...e, status: [b.level, b.levelsCompleted, b.state] });
        if (!valid) break;
      }
      if (arm === 'baseline') assert.equal(events.length, ref.branches.adaptive[p].events.length);
      if (arm === 'recall') assert.equal(events.length, ref.branches.recall.runs[p].events.length);
      runs.push({ events, pass: events.some((e) => e.pass) });
    }
    branches[arm] = runs;
  }
  records.push({ code, fold, split, branches });
}
const id =
  (objectives
    ? 'AN586-'
    : protect
      ? 'AN576-protected-'
      : review
        ? 'AN576-'
        : goals
          ? 'AN574-'
          : guard
            ? 'AN564-guard-'
            : pairs
              ? 'AN562-'
              : recursive
                ? 'AN551-live-'
                : discover
                  ? 'AN550-'
                  : adaptive
                    ? 'AN540-adaptive-'
                    : control
                      ? 'AN539-'
                      : 'AN538-') + shard;
publish(id + '.json', { digest: store(id, records), games: records.length });
console.log(
  id,
  records.length,
  ...Object.keys(records[0].branches).map((k) =>
    records
      .filter((g) => g.branches[k].some((r) => r.pass))
      .map((g) => g.code)
      .join(','),
  ),
);
