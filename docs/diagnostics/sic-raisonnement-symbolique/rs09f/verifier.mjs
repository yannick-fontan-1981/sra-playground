import assert from 'node:assert/strict';
import { join } from 'node:path';
import { read, extract, frameFrom } from './recueillir.mjs';
import { loadRun, read as readD } from '../rs09d/cadres.mjs';
import { retainNativeJson } from '../../../../src/logos-engine/v6-native-owned.ts';

const root = process.argv[2],
  linked = read('linked'),
  direct = read('direct'),
  before = read('incident');
const verdict = readD('passages').summary,
  first = read('entree');
const prefix = (run) => run.summary.levels.slice(0, 7).map(({ elapsedMs, ...g }) => g);
assert.deepEqual(prefix(linked), prefix({ summary: verdict }));
assert.deepEqual(prefix(linked), prefix(direct));
assert.deepEqual(prefix(before), prefix(direct));
assert.equal(before.summary.credit, 7);
assert.equal(before.samples.length, 1);
assert.equal(before.samples[0].result, true);
assert.equal(before.divergence.strategy, 'test_reachable_object_contact');
assert.deepEqual(linked.reason.exposure, direct.reason.exposure);
assert.deepEqual(linked.reason.inquiry, direct.reason.inquiry);
assert.equal(linked.reason.inquiry.domain.length, 11);
assert.equal(first.o.observation_ref, linked.reason.source);
assert.equal(first.remaining, 240);
assert.deepEqual(linked.reason.inquiry.bounds, {
  actor: { distance: 7, gap: 1 },
  cargo: { distance: 6, gap: 3 },
});
const stamp = (t) => t[2].split(':frame:')[1];
const simple = ([action, index, ref]) => [action, ref.split(':frame:')[1]];
assert.deepEqual(
  linked.commands.filter((_, i) => i !== 3 && i !== 4).map(simple),
  direct.commands.map(simple),
);
assert.equal(stamp(linked.commands[3]), stamp(linked.commands[5]));
assert.notEqual(stamp(linked.commands[3]), stamp(linked.commands[4]));
assert.notDeepEqual(linked.commands[3][0], direct.commands[3][0]);
const evidence = linked.reason.inquiry.evidence;
assert.ok(evidence.every((r) => linked.first.proof.includes(r)));
const hist = Object.values(first.transfer.roles).find((x) => x.transpose).spans;
assert.ok(hist.every((s) => [s.before, s.after, s.control].every((r) => evidence.includes(r))));
for (const [run, folder, position, cost, exposure] of [
  [linked, 'linked', 4, 67, 159],
  [direct, 'direct', 9, 65, 193],
]) {
  const { reason: r, summary: s, samples, commands } = run;
  retainNativeJson(r);
  assert.equal(s.revision, 'a00b6012a65a50f8f9dd916472b967b740b56862');
  assert.equal(s.credit, 8);
  assert.equal(s.reason, 'target_levels_completed');
  assert.equal(s.levels.length, 8);
  assert.ok(s.levels.every((z) => z.won && !z.undo && !z.reset));
  assert.equal(s.levels[7].actions, cost);
  const earliest = samples.find((x) => x.left < 11);
  assert.equal(earliest.at, position);
  const chosen = r.exposure.find((x) => x.id === r.choices.selected);
  assert.equal(chosen.cost, cost);
  assert.equal(
    chosen.prices.reduce((a, b) => a + b, 0),
    exposure,
  );
  assert.equal(chosen.exposure, exposure);
  assert.equal(chosen.identified, samples.find((x) => x.left === 1).at);
  assert.equal(r.exposure.length, 13);
  assert.deepEqual(samples.at(-1).retained, ['open/open']);
  assert.equal(commands.length, cost);
  for (const x of samples) {
    assert.equal(commands[x.at - 1][3], x.certificate);
    assert.equal(commands[x.at - 1][2], x.before);
    assert.equal(commands[x.at][2], x.after);
    assert.ok(x.result && x.retained.length === x.left);
  }
  if (root) {
    const data = loadRun(join(root, '09F', folder));
    const ref = loadRun(join(root, '09D', 'joint'));
    assert.deepEqual(data.tickets.slice(0, 258), ref.tickets.slice(0, 258));
    assert.deepEqual(extract(data), run);
    assert.deepEqual(frameFrom(data), first);
  }
  console.log(folder, s.credit, cost, position, chosen.identified, samples.length, 'exchanges');
}
const variants = read('variantes');
assert.deepEqual(
  variants.map((v) => v.variant),
  [0, 1, 2],
);
for (const { active, C13, C20, C28 } of variants) {
  assert.equal(active.cost, 67);
  assert.equal(C13.cost, 65);
  assert.equal(C28, null);
  assert.equal(C20.initial, 9);
  assert.deepEqual(active.commands, C20.commands);
  assert.notDeepEqual(active.commands, C13.commands);
  assert.deepEqual(
    active.splits.map((z) => [z.at, z.remaining]),
    [
      [4, 3],
      [30, 1],
    ],
  );
  assert.deepEqual(
    C13.splits.map((z) => [z.at, z.remaining]),
    [
      [9, 3],
      [28, 1],
    ],
  );
}
for (const key of ['site', 'bridge']) assert.equal(new Set(variants.map((v) => v.active[key])).size, 3);
console.log('variants', variants.length, 'prior observations', hist.length);
