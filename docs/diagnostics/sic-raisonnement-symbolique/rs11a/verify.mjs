// Inspect the actual run without issuing any game command.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { loadHandlePolicy } from '../../../../src/logos-engine/v6-handle.ts';
import {
  startHandles,
  nextHandles,
  recordHandle,
  handleGuard,
  handleCheck,
} from '../../../../src/sic/handle-study.ts';
import { handlePoint } from '../../../../src/sic/handle-observations.ts';
import { explainJointCondition } from '../../../../src/sic/inner-voice-joint-condition.ts';
import { updateContacts } from '../../../../src/sic/handle-circuit.ts';
import { tile } from '../../../../src/sic/handle-layers.ts';
import { jointAssignments } from '../../../../src/sic/inner-voice-joint-assignments.ts';
import {
  groupFor,
  pressureTest,
  revisePressure,
  crossingRoles,
} from '../../../../src/sic/pressure-hypotheses.ts';
const read = (name) => readFileSync(new URL(name, import.meta.url));
const { frames, records } = JSON.parse(gunzipSync(read('./HDL2.observations.gz')));
const run = JSON.parse(read('./HDL2.json'));
const policy = await loadHandlePolicy();
const observation = (i) => ({
  observation_ref: records[i].ref,
  level_epoch: records[i].level,
  available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
});
assert.equal(run.actions, records.length);
assert.equal(run.levels, 2);
assert.equal(run.levelStats[0].prefixHash, JSON.parse(read('../rs10z/HDL2.json')).trace);
assert.deepEqual(
  run.levelStats.map((t) => [t.actions, t.won]),
  [
    [48, true],
    [41, true],
  ],
);
assert.deepEqual(run.recoveries, { reset: 0, undo: 0 });
const report = {
  actions: [],
  plans: [],
  changes: [],
  mismatches: [],
  contacts: [],
  removals: [],
  transfer: [],
};
let prior, learned;
report.layers = [];
for (const [start, end] of [
  [0, 48],
  [48, 89],
]) {
  const m = startHandles(frames[start], observation(start), policy, prior);
  if (start) {
    assert.equal(m.access.circuit.group.live.length, 4);
    assert.equal(m.access.circuit.transfer.subject, records[23].ref);
    assert.equal(m.access.circuit.transfer.cargo, records[41].ref);
    for (const field of ['pattern', 'input', 'subject', 'cargo']) {
      const copy = structuredClone(prior);
      copy.transfer[field] = '';
      const altered = startHandles(frames[start], observation(start), policy, copy);
      assert.ok(altered.access.circuit);
      assert.equal(altered.access.circuit.transfer, undefined);
    }
  }
  const changes = {};
  let plans = 0;
  for (let i = start; i < end; ) {
    const propose = (state) => nextHandles(state, frames[i], observation(i), 80 - (i - start), policy);
    const turn = i - start + 1;
    if (start && turn === 12) {
      for (const [at, expected] of [
        [34, 1],
        [56, 3],
      ]) {
        const q = structuredClone(m);
        const key = Object.keys(q.known).find((k) => q.known[k].source === records[at].ref);
        assert.ok(key);
        delete q.known[key];
        const alternative = propose(q)?.length;
        assert.equal(alternative, expected);
        report.removals.push({ turn, drop: 'grip@' + at, actual: records[i].length, alternative });
      }
      const domains = m.goals.map((goal) => m.colors.flatMap((ink, i) => (ink === goal.ink ? [i] : [])));
      const options = jointAssignments(
        domains,
        [],
        [{ id: 'distinct', holds: (t) => new Set(t).size === domains.length }],
        2048,
      );
      const allowed = options.possible.map((o) => o.values);
      assert.deepEqual(allowed, [
        [0, 1],
        [1, 0],
      ]);
      const [holding] = m.pose.bodies.filter((x) => m.access.circuit.group.sites.includes(x));
      assert.equal(holding, m.pose.bodies[0]);
      report.resources = { allowed, holding, transported: m.pose.bodies[1] };
    }
    if (start && [11, 17, 19].includes(turn)) {
      for (const drop of [2, 8, 'proof', 'transfer']) {
        const q = structuredClone(m);
        if (typeof drop === 'number')
          q.access.circuit.group.samples = q.access.circuit.group.samples.filter(
            (t) => t.ref !== records[start + drop].ref,
          );
        else if (drop === 'proof') delete q.access.proof;
        else delete q.access.circuit.transfer;
        const path = propose(q);
        if (drop !== 'transfer' || turn === 19) assert.equal(path, undefined);
        else assert.equal(path.length, turn === 17 ? 6 : 1);
        report.removals.push({ turn, drop, actual: records[i].length, alternative: path?.length ?? 0 });
      }
    }
    const path = propose(m);
    assert.equal(path?.length, records[i].length, 'path ' + i);
    plans++;
    for (const [j, s] of path.entries()) {
      const ticket = records[i],
        reply = ticket.actual.outcome,
        n = i - start + 1;
      assert.equal(ticket.index, j);
      assert.equal(await publicFrameHash(frames[i]), ticket.ref.split(':frame:').at(-1));
      assert.equal(ticket.actionRef, s.input);
      if (s.selection)
        assert.deepEqual([ticket.data.x, ticket.data.y], handlePoint(m.grid, s.after.actors[s.actor]));
      assert.equal(ticket.actual.outcomeCount, 1);
      assert.ok(handleGuard(m, s, frames[i], ticket.ref, policy));
      if (i === end - 1) {
        assert.equal(reply.reason, 'official_boundary');
        i++;
        break;
      }
      assert.equal(records[i + 1].ref, reply.observation_ref);
      assert.equal(handleCheck(m, s, frames[i + 1], records[i + 1].ref, policy), reply.matched);
      if (!reply.matched) report.mismatches.push(i + 1);
      if (!start && [12, 13].includes(n)) {
        const pixels = tile(frames[i], m.grid, m.access.link.control);
        const held = pixels.flatMap((v, j) => (v === 11 ? [j] : []));
        assert.deepEqual(held, [8, 13, 14, 18]);
        assert.equal(pixels[12] === 0, n === 13);
        report.layers.push({ after: n - 1, held, selected: pixels[12] === 0 });
      }
      if (start && n === 10) {
        const update = (step, open) =>
          updateContacts(
            structuredClone(m.access.circuit),
            m.access.link.site,
            step,
            ticket.ref,
            records[i + 1].ref,
            open,
          );
        assert.ok(update(s, true));
        assert.ok(!update(s, null));
        assert.ok(!update(s, false));
        assert.ok(!update({ ...s, predictions: undefined }, true));
      }
      if (start && n === 19)
        for (const ref of [records[23].ref, records[41].ref]) assert.ok(s.proofs.includes(ref));
      recordHandle(m, s, frames[i], frames[i + 1], observation(i), observation(i + 1), policy);
      assert.ok(!m.suspended);
      for (const key of ['proof', 'entered', 'replaced', 'transit', 'carried'])
        if (m.access[key]) changes[key] ??= n;
      if (start) {
        const { group: g, released } = m.access.circuit;
        if (g.samples.at(-1).ref === records[i + 1].ref)
          report.contacts.push({
            n,
            occupants: g.samples.at(-1).occupants,
            open: g.open,
            live: g.live.length,
          });
        if (n === 10) {
          const examine = (sample = g.samples, cut = []) =>
            explainJointCondition(String(m.access.link.site), g.sites, sample, undefined, cut);
          learned = examine();
          assert.equal(learned.status, 'verified');
          report.cuts = [2, 8, 10].map((k) => examine(g.samples, [records[start + k].ref]).required.length);
          assert.deepEqual(report.cuts, [1, 1, 0]);
          const altered = structuredClone(g.samples);
          altered[1].occupants[altered[1].active[0]] = 'weight';
          assert.equal(examine(altered).required.length, 1);
        }
        if (n >= 12 && n <= 25) {
          assert.equal(s.after.bodies[0], report.resources.holding);
          assert.ok(g.open);
        }
        if (n === 15) assert.equal(s.after.bodies[1], m.access.link.site);
        if (n === 25) assert.equal(s.after.bodies[1], m.goals[1].at);
        if (n === 27) assert.equal(released, records[i + 1].ref);
        if (n === 36) {
          assert.ok(s.after.actors.includes(report.resources.holding));
          assert.ok(!s.after.bodies.includes(report.resources.holding));
        }
      }
      i++;
      if (!reply.matched) break;
    }
  }
  report.plans.push(plans);
  report.actions.push(end - start);
  report.changes.push(changes);
  if (!start) prior = m;
}
assert.deepEqual(report.actions, [48, 41]);
assert.deepEqual(report.plans, [22, 18]);
assert.deepEqual(report.mismatches, [34]);
assert.deepEqual(report.changes[1], { proof: 10, entered: 15, carried: 19 });
const [, remote] = JSON.parse(read('../rs09u/parcours.json'));
assert.equal(remote.code, 'SS15');
const twins = remote.changes.filter((t) => t.level === 5);
assert.deepEqual(
  twins.map((t) => t.step),
  [2, 3, 4, 6],
);
for (const { cell, sites, initial } of twins[0].groups) {
  const history = [initial, ...twins.map((t) => t.groups.find((g) => g.cell === cell).result)];
  const evaluate = (cut = []) => explainJointCondition(String(cell), sites, history, learned.schema, cut);
  assert.equal(evaluate().status, 'verified');
  const cuts = history.map((t) => evaluate([t.ref]).required.length);
  assert.deepEqual(cuts, [2, 1, 2, 1, 0]);
  for (const { source } of learned.schema.needs) assert.equal(evaluate([source]).required.length, 0);
  for (const p of evaluate().required) assert.ok(p.refs.every((ref) => history.some((t) => t.ref === ref)));
  // SS15 supplies the proposed command and public occupancy of each control.
  // Reconstruct only the pressure decision, without generating any trajectory.
  const state = (t) => ({ actors: [], loads: [], reflectors: [], supports: [], subjects: t.active });
  let group = groupFor(sites, state(initial), initial.gate === 'open', initial.ref);
  const retained = [];
  for (const [i, trial] of twins.entries()) {
    const record = trial.groups.find((g) => g.cell === cell);
    const expected = [trial.test, ...(trial.test.peers ?? [])].find((t) => t.cell === cell);
    const forecast = pressureTest(group, cell, trial.ref, {
      action: trial.command,
      before: state(history[i]),
      after: state(record.result),
    });
    assert.deepEqual(forecast.forecasts, expected.forecasts);
    group = revisePressure(
      group,
      forecast,
      trial.ref,
      record.result.ref,
      state(record.result),
      record.result.gate === 'open',
    );
    assert.deepEqual(
      group.live.map((r) => r.id),
      record.live,
    );
    retained.push(group.live.length);
  }
  const required = (g) => crossingRoles(g, cell, state(history.at(-1)), history.at(-1).ref);
  assert.deepEqual(required(group), sites);
  for (const j of [1, 3, 4])
    assert.equal(required({ ...group, samples: group.samples.filter((_, i) => i !== j) }), undefined);
  report.transfer.push({ cell, sites, necessary: evaluate().required.length, cuts, retained });
}
assert.ok(report.transfer.length);
export { prior };
if (import.meta.main) console.log(JSON.stringify(report, null, 2));
