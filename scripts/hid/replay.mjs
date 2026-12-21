import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { physicalVisit } from '../../docs/diagnostics/gsr-algebra/cooperation/integration/an228c-ground.mjs';
import { replays } from '../../docs/diagnostics/gsr-algebra/cooperation/integration/an289-receipts.mjs';
import { lab, observation, hash, sample, inputs, beforeDecision, source, receipt, checkBoard, verifySample, digest } from './episode.mjs';
import { dispatcher } from './native.mjs';
import { visitPrior } from './episode.mjs';

const args = process.argv.slice(2);
assert(args.every(a => ['--write', '--cava', '--capture'].includes(a)));
const cavaOnly = args.includes('--cava');
assert(!(cavaOnly && args.includes('--write')));
const { records, games, meta } = await inputs();
const dir = args.includes('--capture') ? mkdtempSync(join(tmpdir(), 'hid01-')) : null;
const projections = {};
const visitPriors = {};
const percepts = { sha256: digest(readFileSync(lab + 'AN289-percepts.br')), games: 0, commands: 0 };
const audit = { source, receipt, percepts, arm: 'active', games: [], cases: [], anomalies: [] };
const codes = cavaOnly ? ['CAVA'] : [...new Set(sample.sample.map(x => x.code))];
assert.equal(codes[0], 'CAVA');
// AN289 verifies the full chain of receipts. Keep its data in the offline verifier only.
const reference = new Map();
for await (const { code, packets, fold } of replays()) {
  assert.equal(fold, meta.get(code).fold);
  percepts.games++;
  percepts.commands += packets.length - 1;
  if (codes.includes(code)) reference.set(code, packets.map(p => JSON.stringify(p)));
}
assert.equal(percepts.games, 137);
assert.equal(percepts.commands, 8722);
for (const code of codes) {
  const { seed, fold } = meta.get(code);
  const engine = dispatcher(seed);
  const selected = sample.sample.filter(x => x.code === code);
  const report = { code, seed, fold, checked: 0, levels: [], visits: [], status: 'blocked' };
  audit.games.push(report);
  let phase = 'level', ticket;
  const captures = [], matched = [];
  try {
    let board = await engine.send({ type: 'load', code, level: 1 });
    const packets = reference.get(code);
    assert.equal(packets.length, games.get(code).steps + 1);
    assert(JSON.stringify(observation(board)) === packets[0], 'Initial AN289 mismatch');
    let level = 0, step, pilot, pre, before;
    for (const [type, value, ref, owner, from, to, credits] of records.get(code)) {
      if (type === 'tail') continue;
      if (phase === 'pilot' && type === 'level') phase = 'level';
      assert.equal(type, phase);
      if (type === 'level') {
        assert.equal(value, ++level);
        assert.equal(board.level, level);
        assert.equal(hash(board), ref);
        step = 0;
        report.levels.push({ level, start: ref, steps: 0 });
        phase = 'pilot';
      } else if (type === 'pilot') {
        pilot = value;
        ticket = pilot.ticket;
        assert.equal(ticket, 'solo/' + (report.checked + 1));
        assert.equal(board.level, level);
        pre = board;
        before = beforeDecision(code, level, ++step, pre, pilot);
        if (before.visit) visitPriors[before.id] = visitPrior(pilot);
        const entry = selected.find(x => x.ticket === ticket);
        if (entry) verifySample(entry, before);
        phase = 'effect';
      } else if (type === 'effect') {
        assert.equal(ref, ticket);
        assert.equal(owner, 'gsa-pilot');
        assert.equal(pilot.action.action_ref, 'ACTION' + value.id);
        assert.deepEqual(pilot.action.data ?? {}, value.data ?? {});
        assert.equal(pilot.command, 'ACTION' + value.id + (value.id === 6 ? ':' + value.data.x + ',' + value.data.y : ''));
        assert(pre.availableActionIds.includes(value.id), 'Unavailable command');
        checkBoard(pre, from, pilot.source);
        board = await engine.send({ type: 'action', actionId: value.id, data: value.data });
        assert(JSON.stringify(observation(board)) === packets[report.checked + 1], 'AN289 mismatch');
        assert.equal(board.levelsCompleted, credits);
        phase = 'result';
        // Only this runner handles the receipt. Never pass effect metadata to the teacher client.
        captures.push({ before, from, to, input: value });
      } else if (type === 'result') {
        assert.equal(value.ticket, ticket);
        const event = captures.at(-1);
        checkBoard(board, event.to, value.after);
        const visit = pilot.library.agenda.model?.visit;
        const movement = value.validation.agenda.model?.movement;
        if (visit) {
          physicalVisit(pre, board, event.input, visit, movement);
          report.visits.push({ ticket, level, step, from: visit.from, to: visit.to, result: movement.result,
            witness: movement.witness?.site ?? null, reading: movement.witness?.outcome ?? null });
        }
        report.checked++;
        report.levels.at(-1).steps++;
        event.after = { id: before.id, frame: board.frame, frames: board.frames, palette: board.palette,
          level: board.level, levelsCompleted: board.levelsCompleted, state: board.state,
          outcome: value.outcome, movement, verdicts: value.validation.agenda.experiments.summary };
        if (selected.some(x => x.ticket === ticket)) matched.push({
          id: before.id, ticket, prefixLength: report.checked - 1, before: event.from, after: event.to,
          projection: digest(JSON.stringify(before)),
          returnProjection: digest(JSON.stringify(event.after)), status: 'ready',
        });
        phase = 'pilot';
      }
    }
    assert.equal(phase, 'pilot');
    assert.equal(report.checked, games.get(code).steps);
    assert.equal(matched.length, selected.length);
    assert.equal(new Set(matched.map(x => x.id)).size, selected.length);
    report.credits = board.levelsCompleted;
    if (code === 'CAVA') {
      assert.deepEqual(report.levels.slice(0, 2).map(x => x.steps), [7, 12]);
      const visits = report.visits.filter(x => x.level === 2);
      assert.equal(visits.length, 12);
      assert.deepEqual(visits.filter(x => x.reading === 'consumed').map(x => x.step), [5, 8]);
      assert.equal(visits.at(-1).result, 'credit');
    }
    if (dir) {
      mkdirSync(join(dir, code));
      for (const side of ['before', 'after']) {
        const body = captures.map(row => {
          const line = JSON.stringify(row[side]);
          (projections[row.before.id] ??= {})[side] = digest(line);
          return line;
        }).join('\n') + '\n';
        writeFileSync(join(dir, code, side + '.jsonl.gz'), gzipSync(body));
      }
    }
    report.status = 'verified';
    audit.cases.push(...matched);
  } catch (error) {
    audit.anomalies.push({ code, phase, ticket, reason: error.message });
    console.error(code, phase, ticket, error);
    for (const { id, ticket } of selected) audit.cases.push({ id, ticket, status: 'blocked' });
  } finally {
    engine.close();
  }
  console.log(code, report.status, report.checked, 'steps');
}
if (dir) console.log('Offline audit files:', dir);
const path = 'docs/hid/parity.json';
if (audit.anomalies.length) {
  const failed = join(mkdtempSync(join(tmpdir(), 'hid01-failed-')), 'parity.json');
  writeFileSync(failed, JSON.stringify(audit, null, 2));
  console.error('Failed audit:', failed);
  process.exitCode = 1;
} else if (!cavaOnly) {
  assert.equal(audit.cases.length, 50);
  if (args.includes('--write')) writeFileSync(path, JSON.stringify(audit, null, 2) + '\n');
  assert.deepEqual(audit, JSON.parse(readFileSync(path)));
  if (dir) writeFileSync(join(dir, 'verified.json'), JSON.stringify({
    source, receipt, projections, visitPriors,
  }));
  console.log('HID-01: verified', audit.cases.length, 'cases');
} else console.log(JSON.stringify(audit.games[0]));
