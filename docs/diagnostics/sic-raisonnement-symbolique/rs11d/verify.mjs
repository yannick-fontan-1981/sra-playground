// Replay public observations only. Actions come from the archived native tickets.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import {
  policy,
  startHandles,
  nextHandles,
  handleGuard,
  handleCheck,
  handlePoint,
  recordHandle,
  publicFrameHash,
} from '../rs11b/verify.mjs';
const { tile } = await import('../../../../src/sic/handle-layers.ts');
const read = (name) => readFileSync(new URL(name, import.meta.url));
const native = JSON.parse(read('./HDL2.json'));
const { frames, records } = JSON.parse(gunzipSync(read('./HDL2.observations.gz')));
const start = 147;
assert.equal(native.levelStats[3].prefixHash, JSON.parse(read('../rs11c/HDL2.json')).trace);
assert.equal(native.actions, 202);
assert.equal(native.levels, 5);
assert.deepEqual(
  native.levelStats.map((t) => t.actions),
  [48, 41, 8, 50, 55],
);
const obs = (i) => ({
  observation_ref: records[i].ref,
  level_epoch: records[i].level,
  available_action_refs: Array.from({ length: 7 }, (_, j) => 'ACTION' + (j + 1)),
});
// Rebuild proof references from this session. Prefix hashes alone do not bind
// references to the same run.
let previous;
for (const [lo, hi] of [
  [0, 48],
  [48, 89],
  [89, 97],
  [97, start],
]) {
  const state = startHandles(frames[lo], obs(lo), policy, previous);
  for (let i = lo; i < hi; ) {
    const planned = nextHandles(state, frames[i], obs(i), 80 - (i - lo), policy);
    assert.equal(planned?.length, records[i].length);
    for (const s of planned) {
      const record = records[i];
      assert.equal(record.actionRef, s.input);
      if (i + 1 < hi) {
        recordHandle(state, s, frames[i], frames[i + 1], obs(i), obs(i + 1), policy);
        assert.ok(!state.suspended);
      }
      i++;
      if (!record.actual.outcome.matched) break;
    }
  }
  previous = state;
}
assert.deepEqual([previous.transfer.subject, previous.transfer.cargo], [records[23].ref, records[41].ref]);
const m = startHandles(frames[start], obs(start), policy, previous);
const { explainJointCondition } = await import('../../../../src/sic/inner-voice-joint-condition.ts');
const report = { plans: 0, pressures: [], isolated: [], transfer: [], withdrawn: [] };
const groups = (s) => [
  { site: s.access.link.site, group: s.access.circuit.group },
  ...s.access.circuit.peers,
];
assert.equal(groups(m).length, 3);
assert.ok(groups(m).every((p) => p.group.live.length === 4));
assert.deepEqual(m.joint.needs.map((x) => records.findIndex((t) => t.ref === x.source)).sort(), [50, 58]);
const [, remote] = JSON.parse(read('../rs09u/parcours.json'));
assert.equal(remote.code, 'SS15');
const changes = remote.changes.filter((t) => t.level === 5);
function paint(rows, n, fn) {
  const [x, y] = handlePoint(m.grid, n),
    d = m.grid.pitch,
    r = d >> 1;
  for (let j = 0; j < d * d; j++) {
    const a = y - r + Math.floor(j / d),
      b = x - r + (j % d);
    rows[a][b] = fn(rows[a][b], j);
  }
}
for (let i = start; i < records.length; ) {
  if (i === start + 27) {
    const choose = (state) =>
      nextHandles(state, frames[i], obs(i), 80 - (i - start), policy)?.map((s) => s.input);
    const expected = choose(structuredClone(m));
    assert.ok(expected);
    const cross = (state) => {
      const checked = [];
      for (let j = i; j < start + 31; ) {
        const path = nextHandles(state, frames[j], obs(j), 80 - (j - start), policy);
        assert.ok(path);
        for (const step of path) {
          assert.equal(step.input, records[j].actionRef);
          if (step.selection)
            assert.deepEqual(handlePoint(state.grid, step.after.actors[step.actor]), [
              records[j].data.x,
              records[j].data.y,
            ]);
          assert.ok(handleGuard(state, step, frames[j], records[j].ref, policy));
          if (j === start + 30)
            for (const need of state.joint?.needs ?? []) assert.ok(step.proofs.includes(need.source));
          checked.push(step.input);
          recordHandle(state, step, frames[j], frames[j + 1], obs(j), obs(j + 1), policy);
          assert.ok(!state.suspended);
          if (++j === start + 31) break;
        }
      }
      return checked;
    };
    const original = cross(structuredClone(m));
    const lost = structuredClone(m);
    delete lost.joint;
    report.local = cross(lost);
    assert.deepEqual(report.local, original);
    const damaged = structuredClone(m);
    damaged.joint.goal[0] = 'unsubstantiated';
    assert.equal(choose(damaged), undefined);
    for (const { site, group: g } of groups(m)) {
      assert.equal(g.live[0].id, 'all/132/578');
      for (const turn of [9, 19, 27]) {
        const cut = structuredClone(m);
        const group = groups(cut).find((c) => c.site === site).group;
        group.samples = group.samples.filter((r) => r.ref !== records[start + turn].ref);
        assert.equal(choose(cut), undefined);
      }
      for (const { cell, sites, initial } of changes[0].groups) {
        const history = [initial, ...changes.map((t) => t.groups.find((g) => g.cell === cell).result)];
        const learned = explainJointCondition(String(cell), sites, history);
        assert.equal(learned.status, 'verified');
        const other = explainJointCondition(String(cell), sites, history, m.joint);
        assert.equal(other.status, 'verified');
        const e = explainJointCondition(String(site), g.sites, g.samples, learned.schema);
        assert.equal(e.status, 'verified');
        for (const need of learned.schema.needs)
          assert.equal(
            explainJointCondition(String(site), g.sites, g.samples, learned.schema, [need.source]).required
              .length,
            0,
          );
        const swap = structuredClone(m);
        swap.joint = learned.schema;
        assert.deepEqual(choose(swap), expected);
        const path = cross(swap);
        assert.deepEqual(path, original);
        report.transfer.push({ cell, site, path });
      }
    }
  }
  const path = nextHandles(m, frames[i], obs(i), 80 - (i - start), policy);
  assert.equal(path?.length, records[i].length);
  report.plans++;
  for (const [j, s] of path.entries()) {
    const n = i - start + 1,
      t = records[i],
      reply = t.actual.outcome;
    assert.equal(t.index, j);
    assert.equal(t.actual.outcomeCount, 1);
    assert.equal(await publicFrameHash(frames[i]), t.ref.split(':frame:').at(-1));
    assert.equal(t.actionRef, s.input);
    if (s.selection) assert.deepEqual([t.data.x, t.data.y], handlePoint(m.grid, s.after.actors[s.actor]));
    assert.ok(handleGuard(m, s, frames[i], t.ref, policy));
    const withdraw = (p) => {
      assert.ok(s.proofs.includes(p));
      assert.ok(!handleGuard(m, { ...s, proofs: s.proofs.filter((x) => x !== p) }, frames[i], t.ref, policy));
      report.withdrawn.push([n, records.findIndex((t) => t.ref === p)]);
    };
    if (n === 1) {
      report.assignment = s.assignment;
      assert.deepEqual(s.assignment.carriers, [1, 2]);
      assert.equal(previous.known[s.assignment.law].source, obs(96).observation_ref);
      withdraw(previous.known[s.assignment.law].source);
    }
    if (n === 31) {
      assert.ok(groups(m).every(({ site }) => [...s.after.actors, ...s.after.bodies].includes(site)));
      for (const p of [
        ...m.joint.needs.map((x) => x.source),
        ...[9, 19, 27].map((n) => records[start + n].ref),
      ])
        withdraw(p);
    }
    if (s.activation) {
      report.transport = n;
    }

    if (s.activation) {
      for (const p of [previous.transfer.subject, previous.transfer.cargo]) {
        assert.ok(s.proofs.includes(p));
        assert.ok(
          !handleGuard(m, { ...s, proofs: s.proofs.filter((x) => x !== p) }, frames[i], t.ref, policy),
        );
      }
    }
    if (i === records.length - 1) {
      assert.equal(reply.reason, 'official_boundary');
      i++;
      break;
    }
    const out = frames[i + 1];
    assert.equal(reply.observation_ref, records[i + 1].ref);
    assert.ok(reply.matched && handleCheck(m, s, out, records[i + 1].ref, policy));
    const fork = (rows, step = s) => {
      const copy = structuredClone(m);
      recordHandle(copy, step, frames[i], rows, obs(i), obs(i + 1), policy);
      return copy;
    };
    if (s.trial) {
      assert.equal(t.index, 0);
      assert.equal(s.trial.source, t.ref);
      for (const field of ['input', 'subject', 'source']) {
        const wrong = fork(out, { ...s, trial: { ...s.trial, [field]: 'foreign' } });
        assert.ok(wrong.suspended);
        assert.deepEqual(wrong.known, m.known);
      }
    }
    if (s.pressures) {
      assert.equal(s.pressures.length, 3);
      for (const field of ['cell', 'input', 'source']) {
        const bad = structuredClone(s);
        bad.pressures[1][field] = 'wrong';
        const changed = fork(out, bad);
        assert.ok(changed.suspended);
        assert.deepEqual(changed.access.circuit.peers[0].group, m.access.circuit.peers[0].group);
      }
      report.pressures.push({
        n,
        sites: s.pressures.map((t) => t.cell),
        alternatives: s.predictions.map((p) => p.outcome),
      });
    }
    if (n === 27) {
      for (const { site } of groups(m)) {
        const altered = structuredClone(out),
          gate = tile(frames[i], m.grid, site);
        paint(altered, site, (v, k) => (m.access.link.terrain.visible.includes(k) ? gate[k] : v));
        const wrong = fork(altered);
        assert.ok(wrong.suspended);
        for (const { site: other, group } of groups(wrong)) {
          assert.equal(group.live.length, other === site ? 0 : 1);
          if (other !== site) assert.equal(group.live[0].id, 'all/132/578');
        }
        for (const key of ['known', 'transfer', 'joint']) assert.deepEqual(wrong[key], m[key]);
        paint(altered, site, () => m.ink);
        const missing = fork(altered);
        assert.ok(missing.suspended);
        assert.deepEqual(
          groups(missing).find((x) => x.site === site).group,
          groups(m).find((x) => x.site === site).group,
        );
        report.isolated.push(site);
      }
    }
    recordHandle(m, s, frames[i], out, obs(i), obs(i + 1), policy);
    assert.ok(!m.suspended);
    i++;
  }
}
if (import.meta.main) console.log(JSON.stringify(report, null, 2));
export { m, previous };
