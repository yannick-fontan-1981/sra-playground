// The existing chronological player owns all commands and all scoring. This
// reader only assembles the matching tickets from that one live session.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { continuityCohorts, checkRun } from './verify-sic-continuity.mjs';
import {
  deliveryBudgets,
  inputSnapshot,
  validateActive,
  sha256,
  reconcile,
  saveDevelopment,
  localDirectory,
} from './sic-active-receipts.mjs';
import { continuityRecorder } from './sic-continuity-recorder.mjs';
import { targets, validateStrict } from './sic-replay-reuse.mjs';

export const contracts = new Map(
  continuityCohorts().flatMap((request) =>
    request.cohort
      .replace(/^source:/, '')
      .split(',')
      .map((code) => [code, request]),
  ),
);
export const protectedGames = [...new Set([...contracts.keys(), ...Object.keys(targets)])].sort();

export async function journalFor(code) {
  const archive = process.env.GSR_EXPORT_TRACES === '1';
  if (!archive && !contracts.has(code) && code !== 'PRSM') {
    let levelCount;
    return {
      observe() {},
      before(board) {
        levelCount ??= board.levelCount;
      },
      result() {
        return { levelCount };
      },
    };
  }
  const { orientedCouplingScene: orientedScene } = await import(
    '../src/logos-engine/v6-oriented-coupling.ts'
  );
  const { measureReferencePopulation: populationScene } = await import(
    '../src/logos-engine/v6-reference-population-observation.ts'
  );
  const journal = continuityRecorder({
    orientedScene,
    populationScene,
    retain: true,
    keepFrames: archive || code === 'PRSM',
  });
  let levelCount;
  return {
    observe: journal.observe,
    before(board, snapshot, command) {
      levelCount ??= board.levelCount;
      return journal.before(board, snapshot, command);
    },
    result() {
      if (archive)
        writeFileSync(
          process.argv[4] + '.' + code + '.observations.gz',
          gzipSync(JSON.stringify({ records: journal.records, frames: journal.frames })),
          { flag: 'wx' },
        );
      const measured = { levelCount, records: journal.records };
      if (code === 'PRSM') measured.frames = journal.frames;
      if (contracts.has(code)) measured.tickets = journal.executedTickets;
      if (contracts.get(code)?.cohort.startsWith('source:')) measured.steps = journal.steps;
      return measured;
    },
  };
}

export function packageMeasurement(run, measured, input, sha, source) {
  const code = run.code;
  const request = contracts.get(code);
  assert.match(sha, /^[a-f0-9]{40}$/);
  assert.match(input, /^[a-f0-9]{64}$/);
  validateActive(run, code, { budgets: deliveryBudgets(code, run.target), allowDefeat: true });
  if (Object.hasOwn(targets, code)) validateStrict(run, code, ['SS08', 'SS09'].includes(code));
  const origin = { name: 'gsr-' + code, sha, sha256: sha256(JSON.stringify(run)), source };
  const packet = { input, origin, run };
  if (code === 'PRSM') {
    assert.equal(run.levels, 6);
    assert.equal(measured.frames.length, run.actions);
    assert.equal(measured.records.length, run.actions);
    packet.frames = measured.frames;
    packet.records = measured.records;
  }
  if (request) {
    const { end, cap } = request;
    assert.ok(run.levels >= end && measured.records.length === run.actions);
    const levels = run.levelStats.slice(0, end).map(({ level, won, actions }) => ({ level, won, actions }));
    const issued = levels.reduce((s, l) => s + l.actions, 0);
    assert.ok(measured.tickets.length >= issued);
    const tickets = measured.tickets.slice(0, issued);
    const physical = {
      code,
      solver: 'sic',
      relationMode: 'active',
      parallelWorkers: run.parallelWorkers,
      start: 1,
      initialCompleted: 0,
      finish: end,
      levels,
      issued,
      sic: issued,
      executedTickets: tickets,
      ...(measured.steps ? { steps: measured.steps.slice(0, issued) } : {}),
      resets: tickets.at(-1)?.resets ?? 0,
    };
    packet.records = measured.records;
    packet.physical = physical;
    packet.physicalOrigin = { sha, file: code + '.json.gz', sha256: sha256(JSON.stringify(physical)) };
    checkRun(reconcile(run, packet.records, physical, end, cap));
  }
  return packet;
}

// A partial trial remains in the experiment cache. It cannot displace a
// complete game. Optional output in a campaign directory travels as an artifact.
export function retainMeasurement(run, measured, input, sha, file, automatic) {
  const code = run.code;

  const required = targets[code] ?? contracts.get(code)?.end;
  if (required && run.reason !== 'target_levels_completed') return;
  if ((required && run.levels < required) || (code === 'PRSM' && run.levels < 6)) return;
  if (!automatic && !required && run.target < (measured?.levelCount ?? Infinity)) return;
  const budgets = deliveryBudgets(code, run.target);
  if (!run.levelStats.every((l, i) => JSON.stringify(l.budget) === JSON.stringify(budgets[i]))) return;
  const source = inputSnapshot(sha)(code) === input ? 'commit' : 'working-tree';
  const packet = packageMeasurement(run, measured, input, sha, source);
  // A requested prefix can meet the continuity contract without becoming
  // a verdict on the complete catalogue game.
  packet.completeTarget = automatic || measured?.levelCount === run.target;
  const output = file
    ? file + '.' + code + '.gsr.json.gz'
    : localDirectory() + '/' + code + '-' + input + '.gsr.json.gz';
  saveDevelopment(packet, output);
  console.log(
    JSON.stringify({
      game: code,
      evidence: source,
      actions: run.actions,
      matched: packet.physical?.issued ?? 0,
    }),
  );
}
