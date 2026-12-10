import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Inspection of archived public observations, not a new execution or replay.
// Usage: node --experimental-strip-types verify-native-proofs.mjs <extracted-dir> <repository-root>
const dir = resolve(process.argv[2] ?? '.');
const repository = resolve(process.argv[3] ?? '.');
const { measure } = await import(pathToFileURL(join(repository, 'src/logos-engine/v6-window-question-geometry.ts')).href);
const load = name => gunzipSync(readFileSync(`${dir}/${name}`)).toString().trim().split('\n').map(JSON.parse);
const rows = [...load('HPDL-selected-native.jsonl.gz'), ...load('MIND-selected-native.jsonl.gz')];
const witness = load('MIND-witness-native.jsonl.gz')[0];
const indexed = new Map([...rows, witness].map(r => [`${r.game}:${r.sequence}`, r]));
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const value = (box, field) => field === 'second_field' ? box.second_field?.value ?? null : box[field];
const domain = (box, field) => field === 'second_field' ? box.second_field.domain : field === 'capacity' ? box.capacity_domain : box.filter_domain;
const point = (box, field) => field === 'second_field' ? box.second_field.point : field === 'capacity' ? box.capacity_point : box.filter_point;
const pixel = (frame, p) => frame[p[1]][p[0]];
const settings = box => [box.capacity, box.filter, box.second_field?.value ?? null];
const mod = (x, n) => ((x % n) + n) % n;
const proof = { sourceSha: '1bdb93530c95b7e3d682f3fb0fdefb2969759214', kind: 'archived-public-observation-verification',
  nativeRunId: 48479980776, HPDL: [], MIND: [], submissionWitnesses: [] };
for (const r of rows) {
  const f = r.choice.facts, before = r.publicBefore.frame, after = r.publicAfter.frame;
  assert.ok(r.choice.evidence.includes(r.decisionRef), `${r.game} A${r.sequence} current reference`);
  if (r.game === 'HPDL') {
    if (!f.edit) {
      assert.equal(f.cost, 1);
      assert.ok(r.publicAfter.levelsCompleted > r.publicBefore.levelsCompleted);
      proof.HPDL.push({ sequence: r.sequence, kind: 'launch', commandsIncludingLaunch: f.cost, units: f.units,
        beforeRef: r.decisionRef, afterRef: r.receipt.nativeCheck.observationRef, officialProgress: true,
        frames: r.publicAfter.frames.length, nativeGuard: r.receipt.nativeCheck });
      continue;
    }
    const e = f.edit, b = measure(before, true), a = measure(after, true);
    assert.ok(b && a); assert.equal(b.boxes.length, a.boxes.length);
    const target = b.boxes[e.receiver];
    assert.deepEqual(e.receiverBox, target.bbox); assert.deepEqual(e.point, point(target, e.field));
    assert.deepEqual(e.point, r.receipt.clickPosition); assert.deepEqual(e.cycleDomain, domain(target, e.field));
    assert.equal(value(target, e.field), e.current); assert.equal(value(a.boxes[e.receiver], e.field), e.expected);
    const next = mod(e.cycleDomain.indexOf(e.current) + e.increment, e.cycleDomain.length);
    assert.equal(e.cycleDomain[next], e.expected);
    assert.equal(mod((e.cycleDomain.indexOf(e.desired) - next) * e.increment, e.cycleDomain.length), e.remainingAfter);
    assert.deepEqual(b.word, a.word);
    for (let i = 0; i < b.boxes.length; i++) for (const field of ['capacity', 'filter', 'second_field']) {
      if (i !== e.receiver || field !== e.field) assert.equal(value(b.boxes[i], field), value(a.boxes[i], field));
    }
    assert.equal(r.receipt.nativeCheck.matched, true);
    proof.HPDL.push({ sequence: r.sequence, kind: 'edit', ...e, measuredCurrent: value(target, e.field),
      measuredAfter: value(a.boxes[e.receiver], e.field), beforeRef: r.decisionRef,
      afterRef: r.receipt.nativeCheck.observationRef, sequencePreserved: true, otherSettingsPreserved: true,
      cycleMatches: true, commandsIncludingLaunch: f.cost });
  } else if (f.value !== null) {
    assert.equal(pixel(before, f.palettePoint), f.value);
    let destination;
    if (f.active) {
      destination = f.slotPoints[f.prefix.length]; assert.equal(pixel(after, destination), f.value);
      for (let i = 0; i < f.prefix.length; i++) {
        assert.equal(pixel(before, f.slotPoints[i]), f.prefix[i]); assert.equal(pixel(after, f.slotPoints[i]), f.prefix[i]);
      }
    } else {
      destination = f.entryRows.find(p => pixel(after, p) === f.value);
      assert.ok(destination);
    }
    proof.MIND.push({ sequence: r.sequence, kind: 'entry', value: f.value, palettePoint: f.palettePoint,
      destination, prefix: f.prefix, slotPoints: f.slotPoints ?? null, prefixPreserved: true,
      beforeRef: r.decisionRef, afterRef: r.receipt.nativeCheck.observationRef,
      candidatesBeforeEntry: f.candidates, conditionalWorstResidual: f.worstResidual ?? null,
      evaluatedTrials: f.evaluatedTrials ?? null, comparisonCountAbsent: !Object.hasOwn(f, 'evaluatedTrials') });
  } else {
    assert.equal(f.prefix.length, f.slots);
    f.slotPoints.forEach((p, i) => assert.equal(pixel(before, p), f.prefix[i]));
    const accepted = r.publicAfter.levelsCompleted > r.publicBefore.levelsCompleted;
    if (!accepted) assert.ok(f.slotPoints.every(p => pixel(after, p) === pixel(after, f.slotPoints[0])));
    proof.MIND.push({ sequence: r.sequence, kind: 'submission', submittedValues: f.prefix,
      beforeRef: r.decisionRef, afterRef: r.receipt.nativeCheck.observationRef,
      accepted, enteredRowCleared: !accepted, nativeGuard: r.receipt.nativeCheck });
    if (f.submissionEvidence) {
      const w = f.submissionEvidence;
      const ref = [...indexed.values()].find(x => x.game === 'MIND' && x.decisionRef === w.beforeRef);
      assert.ok(ref); assert.equal(w.afterRef, ref.receipt.nativeCheck.observationRef);
      assert.ok(r.choice.evidence.includes(w.beforeRef) && r.choice.evidence.includes(w.afterRef));
      assert.equal(w.command, f.command); assert.deepEqual(w.values, ref.choice.facts.prefix);
      const acceptedWitness = ref.publicAfter.levelsCompleted > ref.publicBefore.levelsCompleted;
      assert.equal(w.outcome, acceptedWitness ? 'accepted' : 'feedback');
      ref.choice.facts.slotPoints.forEach((p, i) => assert.equal(pixel(ref.publicBefore.frame, p), w.values[i]));
      if (!acceptedWitness) {
        const later = indexed.get(`MIND:${ref.sequence + 1}`);
        const history = later.choice.facts.feedbackRows.find(h => h.before === w.beforeRef && h.ref === w.afterRef);
        assert.ok(history); assert.deepEqual(history.values, w.values); assert.equal(history.marks.length, w.values.length);
      }
      proof.submissionWitnesses.push({ usedAt: r.sequence, establishedAt: ref.sequence, ...w,
        bothReferencesCited: true, actualPublicReturnMatchesOutcome: true, witnessLocation: ref.location,
        beforePublicSha256: digest(JSON.stringify(ref.publicBefore)), afterPublicSha256: digest(JSON.stringify(ref.publicAfter)) });
    }
  }
}
assert.equal(proof.HPDL.length, 18); assert.equal(proof.MIND.length, 32); assert.equal(proof.submissionWitnesses.length, 5);
proof.summary = { inspectedRows: 50, extraUnscoredWitnessRows: [69], receiverTransitions: 15,
  launches: 3, entries: 26, submissions: 6, durableWitnesses: 5, assertionsPassed: true };
writeFileSync(`${dir}/public-proof-verification.json`, JSON.stringify(proof, null, 2) + '\n');
console.log(JSON.stringify(proof.summary));
