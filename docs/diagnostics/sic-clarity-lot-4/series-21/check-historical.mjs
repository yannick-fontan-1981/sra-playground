/** Evidence-only checks. No registry, agent state or game code is loaded or edited. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { action, count, isReasoningClause, noun, pair, renderSentence, sentences, site } from '../../../../src/sic/reasoning-english.ts';

const source = '4f9d2632957dfafcb9752a870435ca91d6ac4bc4';
const sha = s => s == null ? null : createHash('sha256').update(s).digest('hex');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const returned = r => r.nativeReturn ?? r.receipt.nativeCheck;
const xy = ([x,y], unit = 'cell') => site(x + 1, y + 1, unit);
const pixel = p => xy(p, 'pixel');
const fields = ['reason', 'expectation', 'result'];
const archive = process.argv[2];
const integrated = archive && JSON.parse(readFileSync(archive + '/index.json', 'utf8'));
const output = { source, run: 48395000648, historical: {}, checks: {}, samples: [] };
if (integrated) {
  assert.equal(integrated.sourceSha, 'fb3ba5155ed0f95a2fd41c57be6899fd77dc68c5');
  output.common = { source: integrated.sourceSha, run: integrated.runId, renderer: integrated.renderer, games: {} };
}
function read(game, length) {
  const file = new URL('../series-13/' + game + '-full-' + source.slice(0,8) + '.json.gz', import.meta.url);
  const data = readFileSync(file);
  const { sourceSha, rows } = JSON.parse(gunzipSync(data));
  assert.equal(sourceSha, source);
  assert.equal(rows.length, length);
  const seen = new Set();
  for (const [i, r] of rows.entries()) {
    assert.equal(r.sequence, i + 1);
    assert.equal(r.choice.capturedAt.observationRef, r.decisionRef);
    assert.equal(r.choice.capturedAt.sequence, i);
    assert.equal(r.choice.capturedAt.level, r.level);
    if (i) {
      assert.equal(r.beforeSha256, rows[i - 1].afterSha256);
      assert.equal(returned(rows[i - 1]).observationRef, r.decisionRef);
    }
    seen.add(r.decisionRef);
    for (const ref of r.choice.evidence) assert.ok(seen.has(ref), game + ' A' + r.sequence);
    assert.ok(!seen.has(returned(r).observationRef));
    for (const field of fields) for (const type of ['legacy','composed']) {
      assert.equal(sha(r[type][field]), r.fieldHashes[field][type]);
    }
  }
  if (archive) {
    const current = JSON.parse(gunzipSync(readFileSync(archive + '/' + game + '.json.gz')));
    assert.equal(current.length, length);
    const changes = Object.fromEntries(fields.map(k => [k, []]));
    for (const [i, r] of rows.entries()) {
      const c = current[i];
      assert.deepEqual([c.game, c.l, c.n, c.local, c.family, c.decision, c.refs, c.returned, c.before, c.after],
        [r.game, r.level, r.sequence, r.localAction ?? r.levelAction, r.family, r.decisionRef,
          r.choice.evidence, returned(r).observationRef, r.beforeSha256, r.afterSha256]);
      for (const [j, name] of fields.entries()) {
        const f = c.fields[j];
        assert.equal(f.legacy, r.legacy[name]);
        assert.equal(f.shown, f.legacy);
        assert.equal(f.status, 'prewritten');
        if ((f.composed ?? '') !== (r.composed[name] ?? '')) changes[name].push(r.sequence);
      }
    }
    output.common.games[game] = { unchangedLegacy: length * 3, changedComparedWithF: changes };
  }
  output.historical[game] = { actions: length, fieldPairs: length * 3, sha256: sha(data) };
  return rows;
}
function example(r, label, clause, proof) {
  assert.ok(isReasoningClause(clause));
  output.samples.push({ game: r.game, level: r.level, global: r.sequence, local: r.localAction ?? r.levelAction,
    field: label, legacy: r.legacy.result, candidateF: r.composed.result, diagnosticOnly: renderSentence(clause),
    proof, before: r.decisionRef, after: returned(r).observationRef, rowSha256: r.location.sha256 });
}

// Slide offsets and centre samples are independent from the native match flag.
function slide(r) {
  const { before, projected, model: { board } } = r.choice.facts;
  const centres = r.cellMeasurements;
  for (const [key, layout] of [['before', before], ['projected', projected]]) {
    assert.deepEqual(centres[key].map(c => ({ at: c.at, ink: c.ink })), layout.pieces);
    for (const c of centres[key]) {
      assert.deepEqual(c.centerPixel, c.at.map((v,i) => board.origin[i] + v * board.pitch + Math.floor(board.pitch / 2)));
      assert.equal(c.framesInk.length, r.publicMeasurements.frames.length);
    }
  }
  const conflict = centres.before.some(c => c.beforeInk !== c.ink);
  const already = centres.projected.filter(c => c.beforeInk === c.ink && c.afterInk === c.ink
    && c.framesInk.length > 0 && c.framesInk.every(ink => ink === c.ink));
  return { conflict, already };
}
const slides = read('AS66', 161);
const recorded = slides.filter(r => r.cellMeasurements);
assert.equal(recorded.length, 58);
const conflicts = recorded.filter(r => slide(r).conflict);
assert.deepEqual(conflicts.map(r => r.sequence), [91,95,110,127]);
assert.deepEqual(conflicts.map(r => returned(r).matched), [false,false,false,true]);
for (const n of [99,103]) {
  assert.equal(slide(slides[n-1]).conflict, false);
  assert.equal(returned(slides[n-1]).matched, false);
}
const stop = slides[126];
const [cell] = slide(stop).already;
assert.deepEqual(cell.centerPixel, [40,16]);
assert.equal(cell.beforeInk, 9);
assert.equal(slides[125].publicMeasurements.after, stop.publicMeasurements.before);
assert.ok(stop.publicMeasurements.frames.every(x => x === stop.publicMeasurements.before));
const missing = structuredClone(stop);
missing.cellMeasurements.projected[0].framesInk[0] = -1;
assert.deepEqual(slide(missing).already, []);
output.checks.slide = { inspected: recorded.length, staleStarts: conflicts.map(r => r.sequence) };
example(stop, 'Observed', sentences(
  action('remain', { subject: noun('center', { of: noun('cell', { location: xy(cell.at) }) }),
    state: 'unchanged', tense: 'past', destination: { preposition: 'during', term: noun('animation') } }),
  action('remain', { subject: noun('crossing', { of: noun('border') }), state: 'unconfirmed', tense: 'past' })),
  ['choice.facts.model.board', 'cellMeasurements.before', 'cellMeasurements.projected', 'publicMeasurements.frames']);

// Match the two tracked patches independently, then look for a unique
// translation outside them. The next decision only checks the result.
function coupled(r) {
  const boxes = r.choice.facts.previous;
  const patches = r.publicProof.nativePatches;
  const stationary = boxes.map(([t,l,b,right]) => patches.find(p => same(p.at, [l,t])
    && p.before.length === b-t+1 && p.before.every(row => row.length === right-l+1) && same(p.before, p.after)));
  if (stationary.length !== 2 || !stationary.every(Boolean) || stationary[0] === stationary[1]) return;
  const other = patches.filter(p => !stationary.includes(p) && !same(p.before, p.after));
  const moves = other.flatMap(p => other.filter(q => q !== p && same(p.before, q.after)).map(q => [p.at,q.at]));
  if (moves.length !== 1) return;
  return { stationary: stationary.map(p => p.at), move: moves[0] };
}
const framed = read('LS19', 332);
const trial = framed[173];
const pairMotion = coupled(trial);
assert.deepEqual(pairMotion, { stationary: [[8,36],[24,40]], move: [[16,36],[16,32]] });
assert.deepEqual(pairMotion.move[1], framed[174].choice.facts.current);
const duplicate = structuredClone(trial);
duplicate.publicProof.nativePatches.push({ ...duplicate.publicProof.nativePatches[3], at: [40,20] });
assert.equal(coupled(duplicate), undefined);
const moved = structuredClone(trial);
moved.publicProof.nativePatches[0].after[0][0] = -1;
assert.equal(coupled(moved), undefined);
const candidate = p => noun('piece', { location: pixel(p) });
example(trial, 'Observed', sentences(
  action('stay', { subject: pair(...pairMotion.stationary.map(candidate)), manner: 'in place', tense: 'past' }),
  action('move', { subject: noun('pattern', { article: 'a', modifier: 'different' }), origin: pixel(pairMotion.move[0]),
    destination: { preposition: 'to', term: pixel(pairMotion.move[1]) }, tense: 'past' })),
  ['choice.facts.previous', 'publicProof.nativePatches']);
const margins = [66,71,204,225,227].map(n => {
  const r = framed[n-1], f = r.choice.facts;
  assert.equal(f.model.layout.gauge.perMove, 1);
  return r.publicProof.litGaugeDots.before - (f.distance - f.index);
});
assert.deepEqual(margins, [-4,-4,5,0,0]);
const contact = framed[316];
const gauge = contact.publicProof.litGaugeDots;
assert.equal(contact.choice.facts.step.effect, 'charge');
assert.deepEqual(gauge, { before: 2, after: 22 });
assert.notEqual(contact.choice.facts.step.units, gauge.after);
assert.equal(framed[319].publicProof.litGaugeDots.after, 19);
output.checks.framed = { pairMotion, margins, gauge };
example(contact, 'Observed', action('change', { subject: noun('reserve'), origin: count('move', gauge.before),
  destination: { preposition: 'to', term: count('move', gauge.after) }, tense: 'past' }), ['publicProof.litGaugeDots']);

// The retained plan's first push index is zero-based and may outlive
// this committed prefix. Earlier pushes no longer identify the next one.
function approach(f) {
  const { selection, index, step } = f;
  if (selection.firstPush < 0 || selection.firstPush < index) return null;
  const moves = selection.firstPush - index;
  assert.equal(moves === 0, step.pushed);
  return moves;
}
const support = read('SS02', 546);
const transport = support.filter(r => r.choice.facts.step?.after && r.choice.facts.before?.bodies);
assert.equal(transport.length, 506);
const pressure = transport.filter(r => r.choice.facts.newMark);
assert.equal(pressure.length, 13);
for (const r of pressure) {
  const f = r.choice.facts;
  assert.ok(f.step.after.bodies.includes(f.newMark));
  assert.ok(support[r.sequence].choice.facts.before.bodies.includes(f.newMark));
}
// Historical text inventory only. It cannot establish a gate opening as
// a new structured observation, even when the occupancy is corroborated.
const reported = pressure.filter(r => returned(r).observed?.includes('The barrier opened.'));
assert.deepEqual(reported.map(r => r.sequence), [93,179,295,401,454,525]);
const placements = transport.filter(r => r.choice.facts.step.after.supports?.length > r.choice.facts.before.supports?.length);
assert.equal(placements.length, 18);
const run = support.slice(226,252);
for (const [i,r] of run.entries()) {
  const f = r.choice.facts;
  assert.equal(approach(f), 25 - i);
  assert.equal(f.selection.commands - f.index, 86 - i);
  assert.equal(f.index, i % 16);
  assert.equal(f.index, r.choice.capturedAt.stepIndex);
  assert.equal(f.step.pushed, i === 25);
  assert.equal(returned(r).matched, true);
  assert.deepEqual(f.step.after, support[r.sequence].choice.facts.before);
}
assert.equal(approach(support[525].choice.facts), null);
const push = run.at(-1).choice.facts;
assert.equal(push.step.after.actor, '14,41');
assert.deepEqual(push.step.after.bodies.filter(p => !push.before.bodies.includes(p)), ['14,44']);
assert.deepEqual(push.before.bodies.filter(p => !push.step.after.bodies.includes(p)), [push.step.after.actor]);
assert.deepEqual(push.step.after.supports, push.before.supports);
output.checks.support = { transport: transport.length, pressure: pressure.length, openingsReported: reported.length,
  placements: placements.length, walkBeforePush: [0,15,16,25].map(i => approach(run[i].choice.facts)) };

const boxes = read('SKBN', 109);
const direct = boxes.filter(r => r.family === 'sic_transport_contact');
const measured = direct.filter(r => returned(r).matched === true);
assert.equal(direct.length, 107);
assert.equal(measured.length, 102);
for (const r of measured) {
  const g = r.publicGridMeasurement;
  assert.deepEqual(g.after.actor, [g.predictedActor]);
  assert.deepEqual(g.after.bodies, g.predictedBodies);
  assert.equal(g.after.occupied.length, r.choice.facts.projected);
}
assert.deepEqual(boxes.filter(r => !r.publicGridMeasurement.after).map(r => r.sequence), [22,32,51,69,90]);
assert.equal(boxes[108].publicGridMeasurement.after.occupied.length, 4);
output.checks.transport = { direct: direct.length, measured: measured.length, official: direct.length - measured.length };
console.log(JSON.stringify(output, null, 2));
