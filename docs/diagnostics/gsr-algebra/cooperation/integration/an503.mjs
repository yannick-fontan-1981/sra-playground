import { start, step, digest, progress, comparable } from './an469-native.mjs';
import { read, publish } from './an316-io.mjs';
import { unpack, store } from './an352-io.mjs';
import { profiles, rankRoles } from '../../../../../src/gsa/actor-response.mjs';
import { investigate } from '../../../../../src/gsa/phase-choice.mjs';
import { outcome } from '../../../../../src/gsa/opening-laws.mjs';
import { trainGate } from '../../../../../src/gsa/phase-gate.mjs';
import { timingPlans } from '../../../../../src/gsa/phase-schedule.mjs';
import assert from 'node:assert/strict';
const old = unpack('AN489'),
  source = unpack('AN487'),
  baseline = unpack('AN491'),
  models = read('AN481.json').models;
const records = [];
for (const [j, g] of unpack('AN486').entries()) {
  const { code, split, fold, policy } = g;
  const { ids, trials } = source[j];
  assert.equal(source[j].code, code);
  const model = trainGate(trials, old[j].chosen);
  const actor = models.find((m) => !m.folds.includes(fold));
  const s = await start(code, 1),
    { commands } = s;
  // Test whether the actor's opening move benefits from synchronisation.
  // When it has no measured clock, extrapolate ONLY if both calibrated
  // commands share a time law. This extension is scored separately.
  const first = policy.first.A;
  const own = ids.indexOf(first);
  const same = JSON.stringify(model.rules[0]) === JSON.stringify(model.rules[1]);
  const applicable = own >= 0 || (same && model.guard.mode === 'time' && model.rules[0]?.period > 1);
  const probe = own >= 0 ? own : 0,
    wait = ids[1 - probe];
  const plans = applicable ? timingPlans(model, s.root, [], probe) : { gated: 0, shifted: 0, old: 0 };
  const delays = {
    base: 0,
    gated: plans.gated,
    old: plans.old,
    shifted: plans.shifted,
    one: plans.gated ? 1 : 0,
  };
  const runs = {};
  for (const delay of new Set(Object.values(delays))) {
    let b = s.b,
      d,
      waiting = true;
    const steps = [],
      history = [];
    for (let t = 0; t < 8; t++) {
      const before = digest(b);
      const pause = waiting && t < delay;
      const index = history.length;
      let i = pause ? wait : index % 2 ? policy.second : first;
      if (!pause && index >= 2) {
        let views;
        i = investigate(
          commands,
          (k) => {
            views ??= profiles(b.frame, b.availableActionIds, commands);
            const roles = views[k];
            return { roles, rank: rankRoles(roles, actor) };
          },
          history,
          i,
        );
      }
      const c = commands[i];
      if (!b.availableActionIds.includes(c.id)) break;
      const frame = b.frame;
      if (d) b = await step(d, c);
      else {
        const start = await s.run(c);
        b = start.end;
        d = start.d;
      }
      const changed = before !== digest(b);
      steps.push({
        i,
        pause,
        changed,
        progress: progress(s.b, b),
        level: b.level,
        completed: b.levelsCompleted,
        state: b.state,
      });
      if (!comparable(s.b, b)) break;
      if (!pause) history.push({ c, actual: Object.fromEntries(outcome(frame, b.frame)) });
      else if (changed) waiting = false;
    }
    runs[delay] = { steps, pass: steps.some((t) => t.progress) };
  }
  assert.deepEqual(
    runs[0].steps.map((t) => t.i),
    baseline[j].branches.actor.path,
  );
  assert.equal(runs[0].pass, baseline[j].branches.actor.pass);
  records.push({ code, fold, split, own, applicable, delays, runs });
}
const stats = {};
for (const arm of Object.keys(records[0].delays)) {
  const passes = records.filter((g) => g.runs[g.delays[arm]].pass).map((g) => g.code);
  const delays = records.filter((g) => g.delays[arm] > 0).map((g) => g.code);
  stats[arm] = { passes, delays, steps: records.reduce((n, g) => n + g.runs[g.delays[arm]].steps.length, 0) };
  console.log(arm, passes.join(','), delays.length);
}
publish('AN503.json', { digest: store('AN503', records), games: records.length, stats });
