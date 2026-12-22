import assert from 'node:assert/strict';
import { start, digest, step, comparable } from './an469-native.mjs';
import { publish } from './an316-io.mjs';
import { unpack } from './an352-io.mjs';
import { basis, context } from '../../../../../src/gsa/intervention-effects.mjs';
import { proposal, judge } from '../../../../../src/gsa/causal-pair.mjs';
import { satisfaction } from '../../../../../src/gsa/joint-effects.mjs';
const archive = new Map(unpack('AN505').map((g) => [g.code, g.blocks]));
const tasks = new Map();
for (const id of ['AN562-', 'AN564-guard-'])
  for (const j of [0, 1, 2])
    for (const { code, branches } of unpack(id + j))
      for (const [arm, runs] of Object.entries(branches)) {
        for (const [p, { events }] of runs.entries())
          for (const [t, e] of events.entries()) {
            if (e.pair?.stage !== 'finish' || !e.pair.issued || !e.pair.effects?.every(Boolean)) continue;
            const seq = e.pair.seq,
              prefix = events.slice(0, t - 1).map((e) => e.i),
              key = JSON.stringify([code, prefix, seq]);
            assert.equal(events[t - 1].i, seq[0]);
            assert.equal(e.i, seq[1]);
            const task = tasks.get(key) ?? {
              code,
              prefix,
              seq,
              start: events[t - 1].state,
              middle: e.state,
              after: e.after,
              uses: [],
            };
            task.uses.push({ arm, p, t });
            tasks.set(key, task);
          }
      }
const rows = [];
for (const task of tasks.values()) {
  const {
    code,
    prefix,
    seq: [a, b],
  } = task;
  const trial = await start(code, 1);
  let plan,
    calls = 0;
  const frames = {};
  for (const tag of ['ab', 'aa', 'bb', 'ba']) {
    let f = trial.b,
      d;
    const play = async (i) => {
      if (!comparable(trial.b, f) || !f.availableActionIds.includes(trial.commands[i].id)) return false;
      if (!d) {
        const r = await trial.run(trial.commands[i]);
        d = r.d;
        f = r.end;
      } else f = await step(d, trial.commands[i]);
      calls++;
      return true;
    };
    for (const i of prefix) assert.ok(await play(i));
    assert.equal(digest(f), task.start);
    if (!plan) {
      const block = context(archive.get(code).map(basis), task.start, prefix);
      plan = proposal(block, f.frame, [a, b], 'compose', new Set([b + '/' + a]));
      assert.deepEqual(plan.seq, [a, b]);
    }
    assert.ok(await play(tag[0] === 'a' ? a : b));
    if (tag === 'ab') assert.equal(digest(f), task.middle);
    if (!(await play(tag[1] === 'a' ? a : b)) || !comparable(trial.b, f)) continue;
    frames[tag] = f.frame;
    if (tag === 'ab') {
      assert.equal(digest(f), task.after);
      assert.ok(satisfaction(f.frame, plan.domains).every(Boolean));
    }
  }
  rows.push({ ...task, calls, verdict: judge(plan, frames) });
}
publish('AN564-audit.json', rows);
console.log(rows.length, rows.filter((r) => r.verdict?.necessary).length);
