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
const { tile, patternPixels } = await import('../../../../src/sic/handle-layers.ts');
const { readHandleScene } = await import('../../../../src/sic/handle-observations.ts');
const { readNetwork } = await import('../../../../src/sic/handle-network.ts');
const read = (name) => readFileSync(new URL(name, import.meta.url));
const native = JSON.parse(read('./HDL2.json'));
const { frames, records } = JSON.parse(gunzipSync(read('./HDL2.observations.gz')));
const start = 97;
assert.equal(native.levelStats[2].prefixHash, JSON.parse(read('../rs11b/HDL2.json')).trace);
assert.equal(native.actions, 147);
assert.equal(native.levels, 4);
assert.deepEqual(
  native.levelStats.map((t) => t.actions),
  [48, 41, 8, 50],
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
  [89, start],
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
const net = m.access.network;
const visual = readHandleScene(frames[start], obs(start).observation_ref, policy);
const report = {
  visibleGoals: visual.goals.length,
  recoveredGoals: m.goals.length,
  links: net.links.map((t) => [t.link.control, t.link.site]),
  plans: 0,
  trials: [],
  grips: [],
  crossings: [],
  withdrawals: [],
};
assert.deepEqual([visual.goals.length, m.goals.length, net.links.length], [2, 3, 2]);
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
const [first, other] = net.links;
const confusion = structuredClone(frames[start]);
const marker = tile(confusion, m.grid, first.link.site);
paint(confusion, other.link.site, (_, j) => marker[j]);
const detect = (r, t) =>
  readNetwork(visual, r, obs(start).observation_ref, t, obs(start).available_action_refs);
assert.equal(detect(confusion, previous.transfer), undefined);
for (const key of ['subject', 'cargo', 'input', 'pattern']) {
  const t = { ...previous.transfer, [key]: '' };
  assert.equal(detect(frames[start], t), undefined);
  report.withdrawals.push(key);
}
for (let i = start; i < records.length; ) {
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
    if (n === 2) assert.ok(s.proofs.includes(previous.known[s.test].source));
    for (const { link: l, proof } of net.links)
      if ([...s.after.actors, ...s.after.bodies].includes(l.site)) {
        assert.ok(proof && s.proofs.includes(proof));
        assert.ok(
          !handleGuard(m, { ...s, proofs: s.proofs.filter((p) => p !== proof) }, frames[i], t.ref, policy),
        );
        report.crossings.push([n, l.site]);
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
      if (s.activation) {
        const blocked = fork(frames[i]);
        assert.ok(!blocked.suspended && blocked.rejected.length === m.rejected.length + 1);
        assert.deepEqual(blocked.known, m.known);
        assert.deepEqual(blocked.transfer, m.transfer);
        assert.ok(!blocked.access.network.route);
        assert.deepEqual(blocked.pose, s.before);
      }
      if (n === 4 || n === 11) {
        const k = n === 4 ? 0 : 1;
        const panel = net.links[k];
        const altered = structuredClone(out);
        const gate = tile(frames[i], m.grid, panel.link.site);
        paint(altered, panel.link.site, (_, j) => gate[j]);
        const wrong = fork(altered),
          revised = wrong.access.network;
        assert.ok(wrong.suspended && !revised.route && !revised.links[k].proof);
        assert.equal(revised.reviews.at(-1).unique, 'change/stable');
        assert.ok(
          revised.reviews
            .at(-1)
            .answers.some((a) => a.model === 'change/' + panel.link.site && a.status === 'refuted'),
        );
        assert.equal(revised.links[1 - k].proof, net.links[1 - k].proof);
        assert.deepEqual(wrong.known, m.known);
        assert.deepEqual(wrong.transfer, m.transfer);
        paint(altered, panel.link.site, () => m.ink);
        const missing = fork(altered);
        assert.ok(missing.suspended);
        assert.deepEqual(missing.access.network.reviews, net.reviews);
        report.withdrawals.push({
          turn: n,
          refuted: panel.link.site,
          retained: !!revised.links[1 - k].proof,
        });
      }
    }
    for (const {
      link: { control },
    } of net.links) {
      if (!s.after.actors.includes(control)) continue;
      for (const grip of m.marks.filter((g) => s.after.bodies[g.index] + g.direction === control)) {
        const pixels = tile(out, m.grid, control),
          marks = patternPixels(grip.pattern, m.grid.pitch, grip.direction);
        assert.ok(marks.every((j) => pixels[j] === 11));
        report.grips.push({ turn: n, control, yellow: marks });
      }
    }
    recordHandle(m, s, frames[i], out, obs(i), obs(i + 1), policy);
    assert.ok(!m.suspended);
    if (s.trial)
      report.trials.push({
        turn: n,
        command: s.input,
        subject: s.trial.subject,
        alternatives: s.trial.predictions.map((t) => t.model),
        result: s.activation ? 'movement' : net.reviews.at(-1).unique,
      });
    i++;
  }
}
assert.equal(report.plans, 27);
assert.equal(net.reviews.length, 10);
assert.ok(report.grips.length >= 2);
assert.equal(report.trials.length, 12);
if (import.meta.main) console.log(JSON.stringify(report, null, 2));
export { m };
