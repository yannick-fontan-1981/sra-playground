import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { registerHooks } from 'node:module';
import { transform } from './vues.mjs';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
const raw = (n) => readFileSync(new URL(n, import.meta.url)),
  json = (n) => JSON.parse(raw(n + '.json')),
  unpack = (n) => JSON.parse(gunzipSync(raw(n + '.json.gz')));
const summary = json('parcours'),
  all = unpack('temoins'),
  prior = unpack('../rs10i/temoins')[4],
  { inputs } = unpack('../rs10i/decisions');
registerHooks({
  load(url, ctx, next) {
    const m = next(url, ctx);
    if (!url.endsWith('/sic/expected-coherences.ts')) return m;
    const s = String(m.source),
      anchor = 'if (!rule.needs.every';
    assert.equal(s.split(anchor).length, 2);
    return { ...m, source: s.replace(anchor, 'if(globalThis.suppressRS===rule.id) continue;' + anchor) };
  },
});
const { sourceRevision } = await import('../rs10g/controle.mjs');
const { planFieldCarry, measureFieldConversion, fieldReserveReview } = await import(
  '../../../../src/sic/observed-field-carry.ts'
);
const { retainConversion } = await import('../../../../src/sic/inner-voice-conversion.ts');
const restoreView = async (view, frame) => {
  if (view === 'transpose' || view === 'sans-direction') return frame;
  const original = frame.map((r, y) => r.map((_, x) => (frame[x][y] + 12) % 16));
  const raw = {
    frame: original,
    frames: [],
    palette: Array.from({ length: 16 }, (_, i) => i),
    availableActionIds: [],
  };
  return (await transform(view)({ dispatch: async () => raw }, { type: 'load' })).frame;
};
const observation = (ref) => ({
  observation_ref: ref,
  frame_hash: ref.split(':frame:')[1],
  level_epoch: 1,
  state: 'NOT_FINISHED',
  levels_completed: 0,
});
const steps = (t) => t.steps.map((s) => s.action.action_ref);
const cutAt = [],
  effects = [];
const verifyPositions = async (r, s) => {
  const { tickets, frames } = r;
  assert.equal(tickets.length, s.tickets);
  assert.equal(tickets.length + s.undo, s.actions);
  assert.equal(
    s.actions,
    s.levels.reduce((total, l) => total + l.actions, 0),
  );
  assert.ok(s.levels.every((l) => l.won && l.actions <= l.limit && l.ms <= l.cap));
  assert.equal(s.credit, s.levels.length);
  for (const [i, t] of tickets.entries()) {
    assert.ok(t.digest && t.index >= 0 && t.index < 16);
    assert.equal(t.start + t.index, sourceRevision(t.ref));
    if (i && !(i === 1 && s.undo)) assert.equal(tickets[i - 1].after, t.ref);
    if (t.level === 1) assert.equal(await publicFrameHash(frames[i]), t.ref.slice(-16));
  }
};
assert.deepEqual(
  summary.map((s) => s.mode),
  [
    'native',
    'transpose',
    'rotation',
    'recode',
    'sans-direction',
    'rotation-sans-direction',
    'recode-sans-direction',
  ],
);
assert.deepEqual(
  summary.map((s) => s.actions),
  [393, 38, 30, 36, 37, 37, 39],
);
assert.deepEqual(
  summary.map((s) => s.undo),
  [0, 1, 1, 1, 1, 1, 1],
);
assert.equal(summary[0].trace, json('../rs10i/parcours')[0].trace);
for (const [i, r] of all.entries()) {
  const { tickets, frames, decision, proposals } = r,
    s = summary[i];
  assert.equal(s.mode, r.mode);
  await verifyPositions(r, s);
  if (i === 0) continue;
  assert.deepEqual(frames[0], frames[1]);
  const t = tickets[0],
    before = observation(t.ref),
    after = observation(t.after),
    restored = tickets[1].ref;
  assert.equal(sourceRevision(restored), 3);
  const returned = await restoreView(s.view, prior.frames[1]);
  assert.equal(await publicFrameHash(returned), after.frame_hash);
  assert.deepEqual(await restoreView(s.view, prior.frames[0]), frames[0]);
  const plan = planFieldCarry(undefined, frames[0], inputs, t.ref, 44);
  assert.deepEqual(plan.inventory, proposals[0].question);
  assert.ok(decision.issued.questions.some((q) => q.id === 'C04' && q.source === t.ref));
  const args = [plan, frames[0], returned, before, after];
  const observed = measureFieldConversion(...args),
    review = fieldReserveReview(...args, true, 43);
  assert.deepEqual(review, decision.review);
  assert.equal(review.chosen, 'undo');
  assert.equal(review.comparison.undoCost, 1);
  assert.equal(review.alternatives.length, 3);
  assert.ok(review.alternatives.every((x) => x.access === 'needed' && !x.withinOne));
  assert.deepEqual(review.recovery.sources, [t.ref, t.after]);
  const refs = decision.received.questions.map((q) => q.id);
  for (const id of ['C04', 'C08', 'C17', 'C24', 'C26']) {
    assert.ok(refs.includes(id));
    globalThis.suppressRS = id;
    assert.notEqual(fieldReserveReview(...args, true, 43)?.chosen, 'undo');
  }
  globalThis.suppressRS = undefined;
  const a = proposals[1];
  assert.equal(a.at, restored);
  assert.deepEqual(a.start, plan.start);
  assert.deepEqual(a.memory.acquired, retainConversion(observed.fact, t.after, restored, before.frame_hash));
  assert.equal(a.memory.supportAt, undefined);
  assert.equal(a.memory.witness, undefined);
  assert.equal(a.memory.support, observed.fact.change.product);
  assert.ok(a.memory.tried.includes(t.action));
  assert.notEqual(t.action, a.steps[0]);
  for (const ref of [t.ref, t.after, restored]) assert.ok(a.proof.includes(ref));
  for (const ref of [t.ref, t.after])
    assert.equal(retainConversion(observed.fact, t.after, restored, before.frame_hash, ref), undefined);
  assert.equal(retainConversion(observed.fact, t.after, restored, after.frame_hash), undefined);
  if (s.cut) {
    const main = all.find((x) => x.mode === s.view);
    assert.deepEqual(decision.review, main.decision.review);
    const x = structuredClone(main.proposals[1].memory);
    delete x.controls[t.action];
    assert.deepEqual(a.memory, x);
    const diff = tickets.findIndex((x, j) => main.tickets[j]?.action !== x.action);
    assert.equal(s.first, sourceRevision(tickets[diff].ref));
    assert.deepEqual(main.frames.slice(0, diff + 1), frames.slice(0, diff + 1));
    effects.push(summary.find((x) => x.mode === s.view).actions - s.actions);
    continue;
  }
  assert.deepEqual(observed.delta, a.memory.controls[t.action].delta);
  let marks, first;
  for (const p of proposals) {
    const j = tickets.findIndex((u) => u.ref === p.at);
    assert.ok(j >= 0);
    const choose = (memory) => planFieldCarry(memory, frames[j], inputs, p.at, 45 - tickets[j].start, marks);
    const actual = choose(p.memory);
    assert.deepEqual(steps(actual), p.steps);
    if (!first && p.memory.controls[t.action]?.ref === t.after) {
      const reduced = structuredClone(p.memory);
      delete reduced.controls[t.action];
      const other = choose(reduced);
      if (!other || steps(other)[0] !== p.steps[0]) {
        assert.ok(p.proof.includes(t.after));
        first = sourceRevision(p.at);
      }
    }
    marks = actual.marks;
  }
  assert.equal(first, summary.find((x) => x.view === s.view && x.cut).first);
  cutAt.push(first);
  if (s.view === 'transpose') {
    const { at, fact } = observed;
    const support = fact.change.product.split(',').map(Number);
    const hole = review.alternatives[0].site,
      fill = Array(9).fill(plan.memory.profile.floor);
    const change = (site, pixels) => {
      const [x, y] = site.split(',').map(Number);
      const copy = structuredClone(returned);
      for (let j = 0; j < 9; j++) copy[y + Math.floor(j / 3)][x + (j % 3)] = pixels[j];
      return copy;
    };
    const alter = async (frame) => {
      const h = await publicFrameHash(frame);
      return [plan, frames[0], frame, before, observation('altered:frame:' + h)];
    };
    const bypass = await alter(change(hole, fill));
    assert.ok(measureFieldConversion(...bypass));
    assert.equal(fieldReserveReview(...bypass, true, 43), undefined);
    for (const frame of [change(at, fill), change(hole, support)])
      assert.equal(measureFieldConversion(...(await alter(frame))), undefined);
  }
}
assert.deepEqual(cutAt, [5, 6, 19]);
assert.deepEqual(effects, [1, -7, -3]);
console.log({
  actions: summary.reduce((n, s) => n + s.actions, 0),
  undo: summary.reduce((n, s) => n + s.undo, 0),
  cuts: cutAt,
  effects,
});
