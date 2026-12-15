import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { read as fromD } from '../rs09d/cadres.mjs';
import { gatePhase } from '../../../../src/sic/observed-gate-phase.ts';
import { pressureRequirements } from '../../../../src/sic/pressure-hypotheses.ts';
import { assessHandover } from '../../../../src/sic/inner-voice-handover.ts';
import { retainNativeJson } from '../../../../src/logos-engine/v6-native-owned.ts';
const read = (name) => JSON.parse(readFileSync(new URL(name + '.json', import.meta.url)));
const images = read('images');
const get = (reading, raw, shape) => {
  const pixels = [...raw].map((c) => Number.parseInt(c, 16));
  const grid = Array.from({ length: shape.pitch }, (_, i) =>
    pixels.slice(i * shape.pitch, (i + 1) * shape.pitch),
  );
  return gatePhase({ ...shape, phase: [0, 0] }, { ...reading, cell: 0 }, grid) ?? null;
};
if (process.argv[2]) {
  const folder = process.argv[2],
    out = [];
  for (const { code, at, after, history } of images) {
    const active = join(folder, '09E/active', code);
    const { revision, mode, workers, cap, credit, levels, tickets, trace, reason } = JSON.parse(
      readFileSync(active + '-active.json'),
    );
    const lines = (file) => readFileSync(file, 'utf8').trim().split(/\r?\n/).map(JSON.parse);
    const previous = lines(join(folder, code === 'SS11' ? '09D/joint' : '09C/active', code + '.actions'));
    const current = lines(active + '.actions');
    assert.equal(current.length, code === 'SS11' ? 258 : 661);
    assert.deepEqual(current, previous.slice(0, current.length));
    const notes = lines(active + '.actions.effects');
    const phase = notes.filter((t) => t.watches?.some((w) => w.evidence.source === at));
    const first = phase.find((t) => t.after === after);
    assert.ok(first);
    const actor = first.watches.find((w) => w.evidence.source === at);
    const last = phase.find((t) =>
      t.watches.some((w) => w.evidence.source === at && w.evidence.labels.every((e) => e.use)),
    );
    assert.ok(last);
    const prior = notes.find((t) => t.kind === 'refs' && t.at === at);
    const use = last.watches.find((w) => w.evidence.source === at);
    const end = phase.indexOf(last);
    assert.equal(end + 1, history.length);
    const spans = phase.slice(0, end + 1);
    for (const [i, p] of spans.entries()) {
      assert.ok(p.before.endsWith(history[i].prior) && p.after.endsWith(history[i].hash));
      assert.equal(p.frames, history[i].phases.length);
    }
    const next = notes.find((t) => t.kind === 'refs' && t.at === after);
    assert.ok(next?.refs.includes(after));
    out.push({
      code,
      revision,
      mode,
      workers,
      cap,
      credit,
      levels,
      reason,
      tickets,
      trace,
      compared: current.length,
      proof: prior?.refs,
      after: next?.refs,
      initial: actor,
      final: use,
      observed: spans.reduce((a, s) => a + s.frames, 0),
    });
  }
  writeFileSync(new URL('resultats.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
}
const samples = read('resultats');
for (const sample of samples) {
  const { code, initial, final, levels, credit } = sample;
  const expected =
    code === 'SS11'
      ? fromD('passages').summary
      : JSON.parse(readFileSync(new URL('../rs09c/ss15.json', import.meta.url)));
  assert.equal(credit, expected.credit);
  assert.deepEqual([sample.mode, sample.cap, sample.workers], ['active', 240, 1]);
  const facts = (l) => [l.level, l.actions, l.undo, l.reset, l.trace, l.tickets];
  assert.deepEqual(levels.map(facts), expected.levels.slice(0, credit).map(facts));
  const source = images.find((s) => s.code === code);
  const { sites, history, shape, at, after, group } = source;
  const step = fromD('substitution').find((t) => t.code === code);
  assert.ok(sample.proof.includes(at) && sample.after.includes(after));
  assert.deepEqual(initial.change, step.expected[0]);
  if (group) {
    assert.ok(pressureRequirements(group).mandatory.includes(sites[0]));
    assert.ok(group.samples.some((t) => !t.active.includes(sites[0]) && t.gate === 'closed'));
  }
  for (const [i, t] of history.entries()) {
    if (i) {
      assert.equal(history[i - 1].hash, t.prior);
      assert.deepEqual(history[i - 1].last, t.initial);
    }
    assert.deepEqual(t.phases.at(-1), t.last);
  }
  const first = history[0],
    test = initial.outputs.map((g, i) => {
      const read = (raw) => get(g, raw[i + 1], shape);
      return {
        id: String(g.cell),
        initial: read(first.initial),
        during: first.phases.slice(0, -1).map(read),
        final: read(first.last),
      };
    });
  const input = {
    before: at,
    after,
    contact: String(sites[0]),
    occupant: 'actor/' + step.actor,
    substitute: 'load/' + initial.change.from,
    replaced: true,
    outputs: test,
  };
  const proof = assessHandover(input);
  assert.deepEqual(proof, initial.evidence);
  retainNativeJson(proof);
  assert.equal(proof.preserved, 'confirmed');
  const direct = (rows) =>
    rows.some((t) => [t.initial, ...t.during, t.final].includes(false))
      ? 'contradicted'
      : rows.every((t) => t.initial && t.during.length && t.during.every(Boolean) && t.final)
        ? 'confirmed'
        : 'unknown';
  assert.equal(proof.continuity, direct(test));
  assert.equal(proof.continuity, code === 'SS11' ? 'unknown' : 'confirmed');
  for (const state of [null, false]) {
    const changed = structuredClone(test);
    changed[0].during[0] = state;
    const alternative = assessHandover({ ...input, outputs: changed });
    assert.equal(alternative.preserved, 'confirmed');
    assert.equal(alternative.continuity, state === false ? 'contradicted' : 'unknown');
    assert.equal(alternative.continuity, direct(changed));
  }
  for (const [i, label] of final.evidence.labels.entries()) {
    const untilUse = history
      .slice(0, -1)
      .flatMap((t) => t.phases.map((p) => get(initial.outputs[i], p[i + 1], shape)));
    assert.equal(untilUse.length, label.measured);
    assert.ok(untilUse.every((v) => v !== false));
    assert.equal(label.status, untilUse.includes(null) ? 'unknown' : 'confirmed');
    assert.equal(label.use.operation, code === 'SS11' ? 'release' : 'enter');
    assert.equal(label.use.carried, code === 'SS15');
    assert.equal(label.use.prior, label.status);
    assert.ok(label.use.after.endsWith(history.at(-1).hash));
  }
  console.log(
    code,
    credit,
    sample.compared,
    proof.continuity,
    final.evidence.labels.map((r) => [r.status, r.measured, r.use.operation]),
  );
}
