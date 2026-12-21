import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { inputs, beforeDecision, checkBoard, verifySample, verifySplit, sample, digest } from '../../scripts/hid/episode.mjs';
import { readCase } from '../../scripts/hid/case.mjs';

const { records, meta, games } = await inputs();
const audit = JSON.parse(readFileSync('docs/hid/parity.json'));

test('50 unique tickets, whole folds excluded, no substitution', () => {
  const check = p => verifySplit(p, [...games.values()], meta);
  check(sample);
  for (const mutate of [
    p => p.excludedFromBlindEvaluation.pop(),
    p => p.sample[0].fold++,
    p => p.sample[0] = p.sample[1],
  ]) {
    const copy = structuredClone(sample);
    mutate(copy);
    assert.throws(() => check(copy));
  }
});

test('tampering with a selected action or a public observation blocks acceptance', () => {
  const e = sample.sample[0];
  for (const k of ['command', 'strategy', 'ticket', 'issued'])
    assert.throws(() => verifySample(e, { ...e, [k]: 'modified' }));
  assert.throws(() => checkBoard({ frame: [[1]] }, audit.cases[0].before, 'invalid'));
});

test('all sampled projections precede feedback and ignore future events, outcomes and proposed routes', () => {
  const hidden = 'hidden-future';
  for (const e of sample.sample) {
    const rows = records.get(e.code);
    const i = rows.findIndex(([t, p]) => t === 'pilot' && p.ticket === e.ticket);
    assert(i >= 0);
    const board = { frame: [[1]], palette: ['white'], availableActionIds: [1, 6] };
    const project = (events, b) => beforeDecision(e.code, e.level, e.step, b, events[i][1]);
    const expected = project(rows, board);
    verifySample(e, expected);
    const pilot = structuredClone(rows[i][1]);
    pilot.result = hidden;
    pilot.library.agenda.feedback = hidden;
    pilot.library.agenda.plan.forEach(q => q.outcome = hidden);
    if (pilot.library.agenda.model?.visit) pilot.library.agenda.model.visit.proof.returnPath = [hidden];
    const events = rows.slice(0, i).concat([['pilot', pilot], ['effect', hidden], ['result', hidden]]);
    const projected = project(events, { ...board, after: hidden });
    assert.deepEqual(projected, expected);
    assert(!JSON.stringify(projected).includes(hidden));
    assert(!('after' in projected));
    board.frame[0][0] = 7;
    assert.equal(projected.frame[0][0], 1);
  }
});

test('CAVA control includes both delayed readings and the level transition', () => {
  const g = audit.games.find(x => x.code === 'CAVA');
  assert.deepEqual(g.levels.map(x => x.steps), [7, 12, 22]);
  assert.deepEqual(g.visits.filter(v => v.reading).map(v => [v.step, v.witness, v.reading]),
    [[5, '38,11', 'consumed'], [8, '31,39', 'consumed']]);
  assert.equal(g.visits.at(-1).result, 'credit');
  assert.equal(audit.cases.length, 50);
  assert.deepEqual(audit.anomalies, []);
});

test('unselected and invalid identifiers cannot request a case', () => {
  for (const id of ['CAVA/2/2', '../secret', 'CAVA/2/12']) assert.throws(() => readCase('.', id), /Unknown/);
});

const capture = process.env.HID_CAPTURE;
test('each of 50 published hashes matches its capture and reveal is explicit', { skip: !capture }, () => {
  for (const e of sample.sample) {
    const packet = readCase(capture, e.id);
    assert.deepEqual(Object.keys(packet), ['before']);
    verifySample(e, packet.before);
    const full = readCase(capture, e.id, true);
    assert.deepEqual(full.before, packet.before);
    assert.equal(full.after.id, e.id);
    assert.equal(packet.before.frame.length, 64);
    assert.equal(full.after.frame.length, 64);
  }
});

test('missing or corrupted answer cannot influence the blind view', { skip: !capture }, t => {
  const dir = mkdtempSync(join(tmpdir(), 'hid-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'CAVA'));
  const id = 'CAVA/2/4', packet = readCase(capture, id);
  const body = '\n'.repeat(10) + JSON.stringify(packet.before);
  writeFileSync(join(dir, 'CAVA/before.jsonl.gz'), gzipSync(body));
  assert.deepEqual(readCase(dir, id), packet);
  writeFileSync(join(dir, 'CAVA/after.jsonl.gz'), gzipSync('\n'.repeat(10) + JSON.stringify({id, outcome:'bogus'})));
  assert.deepEqual(readCase(dir, id), packet);
  assert.throws(() => readCase(dir, id, true));
  assert.equal(digest(JSON.stringify(packet.before)), audit.cases.find(c => c.id === id).projection);
});
