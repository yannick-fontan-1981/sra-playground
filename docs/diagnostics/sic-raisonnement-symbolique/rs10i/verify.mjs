import { readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { gunzipSync } from 'node:zlib';
import assert from 'node:assert/strict';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
const read = (n) => readFileSync(new URL(n, import.meta.url)),
  json = (n) => JSON.parse(read(n + '.json')),
  unpack = (n) => JSON.parse(gunzipSync(read(n + '.json.gz')));
let excluded;
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/expected-coherences.ts')) return m;
    const s = String(m.source),
      anchor = 'if (!rule.needs.every';
    assert.equal(s.split(anchor).length, 2);
    return { ...m, source: s.replace(anchor, 'if(globalThis.excludeRS(rule.id)) continue;' + anchor) };
  },
});
globalThis.excludeRS = (id) => id === excluded;
const { planFieldCarry, observeFieldCarry } = await import('../../../../src/sic/observed-field-carry.ts');
const { sourceRevision } = await import('../rs10g/controle.mjs');
const results = json('parcours'),
  all = unpack('temoins'),
  { inputs, decisions, evidence } = unpack('decisions'),
  prior = json('avant');
const get = (d) => planFieldCarry(d.state ?? undefined, d.frame, inputs, d.ref, d.left, d.marks ?? undefined);
for (const d of decisions) {
  const p = get(d);
  assert.ok(p);
  assert.deepEqual(
    p.steps.map((s) => s.action.action_ref),
    d.steps,
  );
}
const from = decisions.find((d) => d.order === 19);
for (const id of ['C08', 'C25', 'C13']) {
  excluded = id;
  const alt = get(from);
  assert.ok(!alt.control);
  assert.deepEqual(
    alt.steps.map((s) => s.action.action_ref),
    prior.alternative,
  );
}
excluded = undefined;
const [native, palette, mirror, masked, transposed, removed] = all;
assert.deepEqual(
  all.map((t) => t.mode),
  ['native', 'palette-active', 'mirror-active', 'mirror-C25', 'transpose-active', 'sans-garde'],
);
const tile = (r, k, site) => {
  const [x, y] = site.split(',').map(Number);
  return r.frames[k].slice(y, y + 3).map((row) => row.slice(x, x + 3));
};
for (const [j, r] of all.entries()) {
  const s = results[j];
  assert.equal(r.mode, s.mode);
  assert.equal(s.revision, r === removed ? prior.revision : '7317a209b885d04f7b261eb6f0303c1ce3706c50');
  assert.equal(s.actions, r.tickets.length);
  assert.equal(
    s.levels.reduce((n, t) => n + t.actions, 0),
    s.actions,
  );
  assert.equal(s.credit, s.levels.filter((t) => t.won).length);
  assert.ok(s.levels.every((l) => l.ms <= l.cap && l.actions <= l.limit));
  assert.equal(r.frames.length, s.levels[0].actions);
  for (const [i, t] of r.tickets.entries()) {
    assert.ok(t.digest && t.index >= 0 && t.index < 16);
    assert.equal(t.index + t.start, sourceRevision(t.ref));
    if (i) assert.equal(t.ref, r.tickets[i - 1].after);
    if (t.level === 1) assert.equal(t.ref.split(':frame:').at(-1), await publicFrameHash(r.frames[i]));
  }
  for (const t of r.phases) {
    const item = r.tickets[t.revision - 1];
    assert.equal(item.action, t.command);
    assert.equal(item.ref, t.at);
    assert.equal(item.after, t.after);
    assert.equal(item.index, t.index);
    assert.ok(t.proof.every((p) => r.tickets.some((k) => k.ref === p && sourceRevision(p) <= item.start)));
  }
  if ([native, palette, mirror, masked].includes(r)) {
    const first = r.plans.find((p) => p.control?.placement);
    assert.equal(first.order, 2);
    assert.equal(first.source, r.tickets[0].after);
    assert.equal(first.reused[first.actions[0]].ref, first.source);
    assert.equal(first.control.placement.id, 'C08');
    const q = first.control.placement,
      site = q.probe[1],
      gate = q.forecasts[0][1];
    assert.deepEqual(tile(r, 0, gate), tile(r, 2, gate));
    assert.notDeepEqual(tile(r, 2, gate), tile(r, 3, gate));
    assert.notDeepEqual(tile(r, 2, site), tile(r, 3, site));
    assert.deepEqual(
      r.phases.slice(0, 2).map((p) => [p.revision, p.phase, p.matched]),
      [
        [2, 'preparation', true],
        [3, 'intervention', true],
      ],
    );
    if (r === masked) {
      for (const k of [site, gate]) {
        assert.deepEqual(tile(r, 3, k), tile(r, 21, k));
        assert.deepEqual(tile(r, 0, k), tile(r, 22, k));
      }
      continue;
    }
    const p = r.plans.find((p) => p.control?.protected.length),
      loss = p.control.protected[0];
    assert.equal(p.order, s.protect);
    assert.equal(loss.source, p.at);
    assert.equal(loss.control, site);
    assert.equal(loss.effect, gate);
    assert.deepEqual([loss.dependency.id, loss.release.id, loss.contrast.id], ['C08', 'C25', 'C13']);
    assert.deepEqual(
      loss.cases.map((c) => [c.compatible, c.losesAccess]),
      [
        [true, true],
        [true, false],
      ],
    );
    assert.equal(loss.risk, 'needed');
    assert.equal(loss.preserve, true);
    assert.equal(p.source, first.source);
    const event = r.opened.find((t) => t.order === p.order);
    assert.ok(event.calls['inner-voice-access-conditions.accessConditions'] > 0);
    assert.ok(event.ids.includes('C25'));
    assert.ok(
      r.phases.some((t) => t.revision === p.order && t.phase === 'preparation' && t.rules.includes('C25')),
    );
    assert.ok(r.phases.every((t) => t.phase !== 'intervention' || !t.rules.includes('C25')));
    assert.equal(s.levels[0].actions, 36);
    assert.equal(s.levels[0].won, true);
    for (let i = 3; i < 35; i++) assert.deepEqual(tile(r, 3, site), tile(r, i, site));
  }
}
assert.deepEqual(
  results[0].levels.map((l) => l.actions),
  [36, 65, 51, 87, 31, 26, 59, 38],
);
assert.equal(results[0].trace, 'abc0ae249bc5b543b5b608f8c4fad4c3ec85050825580fd5eae64045ca5c0aa7');
assert.deepEqual(
  results.slice(3).map((x) => [x.credit, x.actions, x.protect]),
  Array(3).fill([0, 44, null]),
);
for (const [a, b, i] of [
  [native, removed, 23],
  [mirror, masked, 19],
]) {
  assert.equal(a.tickets.findIndex((t, j) => b.tickets[j].action !== t.action) + 1, i);
  assert.deepEqual(a.frames.slice(0, i), b.frames.slice(0, i));
}
assert.equal(results.at(-1).trace, prior.trace);
assert.deepEqual(
  removed.frames,
  evidence.map((e) => e.frame),
);
assert.equal(removed.tickets[23].action, evidence[23].action);
const l = get(from).control.protected[0];
assert.deepEqual(l.steps.slice(0, 5), prior.alternative.slice(0, 5));
assert.notEqual(l.steps[5], prior.alternative[5]);
const before = evidence[23],
  after = evidence[24];
const observe = (m, f, at = before.ref, to = after.ref) =>
  observeFieldCarry(
    m,
    before.frame,
    f,
    { action_ref: before.action, data: {} },
    to,
    inputs.map((i) => i.action_ref),
    from.marks,
    at,
  );
assert.equal(observe(from.state, after.frame, before.ref, before.ref).releases, undefined);
const closed = observe(from.state, after.frame);
assert.deepEqual(Object.values(closed.releases), [{ before: before.ref, source: after.ref, active: false }]);
const unchanged = structuredClone(after.frame),
  [x, y] = l.effect.split(',').map(Number);
tile(removed, 23, l.effect).forEach((line, k) => unchanged[y + k].splice(x, 3, ...line));
assert.equal(Object.values(observe(from.state, unchanged).releases)[0].active, true);
assert.equal(Object.values(observe(closed, unchanged, 'later', 'last').releases)[0].active, null);
const ss = json('releve');
assert.equal(ss.code, 'SS11');
assert.deepEqual(
  ss.handover.map((t) => t.levelOrder),
  [30, 33, 37],
);
assert.deepEqual(
  ss.handover[0].questions.map((q) => q.id),
  ['C19', 'C05'],
);
console.log({
  tickets: all.reduce((n, x) => n + x.tickets.length, 0),
  plans: decisions.length,
  firstChanged: [23, 19],
  credit: results.map((t) => t.credit),
  handover: ss.handover.map((t) => t.order),
});
