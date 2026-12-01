/** Reconstruct only the seven published synthetic controls; never run SIC here. */
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAuthorizedKernel } from './kernels.mjs';
import { sha256, replayPublicOperations } from './evidence.mjs';
import { roleGlyph } from '../sic-source-rule-kernels.mjs';

const receiptPath = 'docs/diagnostics/sic-plan-arbitration/cycle-51-recu-passage-transmis.json';
const sourcePaths = ['scripts/measure-sic-quartet-cargo-handoff.mjs', 'scripts/measure-sic-exact-roster-load.mjs'];
const expectedIds = ['quartet-handoff-23', 'quartet-handoff-24', 'quartet-handoff-25',
  'quartet-handoff-23-elbow', 'quartet-handoff-24-elbow', 'cargo-on-exit', 'dual-circuit-visible-gate'];
const root = new URL('../../', import.meta.url);
const point = (x, y) => ({ x, y });

function quartet(kernel, roles, elbow) {
  const suffix = elbow ? '-elbow' : '', recipient = roles.includes('thief') ? 'thief' : 'merchant';
  const later = roles.filter(role => role !== 'wizard' && role !== recipient);
  const cells = Array.from({ length: 20 }, () => Array(20).fill('#'));
  const put = (x, y, glyph) => { cells[y][x] = glyph; };
  put(2, 2, 'Z'); put(3, 2, '.'); put(4, 2, '.'); put(5, 2, 'o'); put(5, 3, '.');
  put(5, 4, elbow ? '.' : 'g');
  if (elbow) { put(4, 4, '.'); put(3, 4, 'g'); }
  const exit = recipient === 'merchant' ? { x: 5, y: 6, action: 2 } : { x: 4, y: 5, action: 3 };
  put(exit.x, exit.y, elbow ? '.' : 'g');
  if (elbow) put(exit.x, exit.y + 1, 'g');
  put(5, 5, 'o'); put(6, 5, roleGlyph[recipient]);
  put(11, 8, roleGlyph[later[0]]); put(12, 8, '.'); put(13, 8, 'g');
  put(13, 9, '.'); put(13, 10, '.'); put(11, 10, roleGlyph[later[1]]); put(12, 10, 'g');
  const spec = { id: 'quartet-cargo-handoff' + suffix, title: 'Deux échanges puis passage du partenaire', rows: cells.map(row => row.join('')) };
  const program = [{ select: 'wizard' }, { id: 4 }, { id: 2 }, { select: 'wizard' }, { id: exit.action },
    { select: recipient }, { id: 3 }, { id: 1 }];
  if (elbow) program.push({ id: 3 }, { id: 3 }, { select: 'wizard' }, { id: 2 });
  for (const [index, role] of later.entries()) {
    program.push({ select: role }, { id: 4 }); if (index === 0) program.push({ id: 4 });
  }
  return { id: 'quartet-handoff-' + kernel + suffix, kernel, roster: [...roles].sort(), spec, program,
    compositionId: 'historical-two-cargo-swaps-then-' + recipient + '-passage' };
}

function held(variant) {
  assert.ok(['cargo-on-exit', 'dual-circuit-visible-gate'].includes(variant));
  const independent = variant === 'dual-circuit-visible-gate', occupiedExit = variant === 'cargo-on-exit';
  const rows = Array.from({ length: 20 }, () => Array(20).fill('#'));
  const put = (x, y, ink) => { rows[y][x] = ink; };
  put(1, 2, 'W'); put(2, 2, 'o'); put(3, 2, '.'); put(2, 3, 'g');
  if (independent) { put(4, 2, '.'); put(5, 2, '.'); }
  put(4, 6, 'B'); put(5, 6, '.'); put(6, 6, occupiedExit ? 'o' : 'g');
  if (occupiedExit) { put(7, 6, 'g'); put(8, 6, '.'); }
  if (independent) { put(6, 7, 'o'); put(7, 7, '.'); }
  put(4, 8, 'Z'); put(5, 8, independent ? '.' : 'g');
  if (independent) { put(6, 8, '.'); put(7, 8, 'g'); }
  const circuits = [{ id: 'hold', color: 10, buttons: [
    ...(independent ? [] : [point(2, 2)]), point(3, 2), ...(independent ? [] : [point(4, 8)])] }];
  if (independent) circuits.push({ id: 'guard', color: 12, buttons: [point(4, 8)] });
  const gates = [
    { circuit: 'hold', at: point(4, 6), direction: 'E', closedWhen: 'pressed' },
    { circuit: 'hold', at: point(5, 6), direction: 'W', closedWhen: 'released' },
  ];
  if (independent) gates.push({ circuit: 'guard', at: point(6, 8), direction: 'E', closedWhen: 'pressed' });
  const spec = { id: variant, title: 'Appui à effectif constant', rows: rows.map(row => row.join('')), circuits, gates };
  const program = [{ select: 'warrior' }, { id: 4 }, { select: 'bard' }, { id: 4 }];
  if (occupiedExit) program.push({ id: 4 });
  program.push({ select: 'wizard' }, { id: 4 });
  if (independent) program.push({ id: 4 }, { id: 4 });
  program.push({ select: 'warrior' }, { id: 2 });
  return { id: variant, kernel: 19, roster: ['bard', 'warrior', 'wizard'], spec, program,
    compositionId: independent ? 'historical-independent-control-release-and-arrival' : 'historical-maintained-control-and-cargo-on-destination' };
}

function publicCommands(core, fixture) {
  const model = core.compileLevel(fixture.spec); let state = core.initialState(model); const commands = [];
  for (const instruction of fixture.program) {
    let command = instruction;
    if (instruction.select) {
      const hero = state.heroes.find(row => row.kind === instruction.select);
      assert.ok(hero); const p = core.cellToPixel(hero.at);
      command = { id: 6, data: { x: p.x + 1, y: p.y + 1 } };
    }
    state = core.stepDetailed(model, state, command.id, command.data).state; commands.push(command);
  }
  assert.equal(state.complete, true, 'Historical authored completion failed: ' + fixture.id);
  return commands;
}

export async function extractHistoricalControls(output) {
  const receiptBytes = await readFile(new URL(receiptPath, root)), archive = JSON.parse(receiptBytes);
  assert.equal(archive.activeCandidate, '0210bdb34ff6f7273a72f8c110a31f47752c2bea');
  const rows = archive.comparisons.map(row => row.after);
  assert.deepEqual(rows.map(row => row.fixture).sort(), [...expectedIds].sort(), 'Historical active panel changed');
  const cases = [];
  for (const recorded of rows) {
    assert.equal(recorded.reference, archive.activeCandidate); assert.equal(recorded.won, true);
    const matched = /^quartet-handoff-(23|24|25)(-elbow)?$/.exec(recorded.fixture);
    const kernel = matched ? Number(matched[1]) : 19;
    const { core, Session, roles, ruleKernel } = await loadAuthorizedKernel(kernel);
    const fixture = matched ? quartet(kernel, roles, Boolean(matched[2])) : held(recorded.fixture);
    assert.equal(sha256(fixture.spec), recorded.seal, 'Extracted map differs from its historical public seal: ' + fixture.id);
    assert.deepEqual(fixture.roster, recorded.roles); assert.equal(ruleKernel.sha256, recorded.engineRules);
    const authoredWitness = publicCommands(core, fixture);
    const replay = replayPublicOperations(core, Session, fixture, authoredWitness);
    assert.equal(replay.nativeWon, true); assert.ok(replay.operationCount <= 96);
    const { program, ...publicFixture } = fixture;
    cases.push({ ...publicFixture, kind: 'historical_mandatory_control', workstream: 'controls', mandatoryControl: true,
      novelty: 'No new composition claimed; established synthetic regression control',
      expectedPhysicalWin: true, authoredWitness, ruleKernel,
      historicalReceipt: { sourcePath: receiptPath, sourceSha256: sha256(receiptBytes), ...recorded,
        creditScope: 'Historical only; fresh receipts required for 657157bb and any candidate under 96/85000' },
      authoredQualification: { nativeSicExecuted: false, won: replay.nativeWon, operations: replay.operationCount,
        chainHead: replay.chainHead, events: replay.events } });
  }
  const result = { schema: 'sic-public-historical-controls-v1', source: { path: receiptPath, sha256: sha256(receiptBytes),
    activeHistoricalEngine: archive.activeCandidate,
    generators: await Promise.all(sourcePaths.map(async path => ({ path, sha256: sha256(await readFile(new URL(path, root))) }))) },
    cases, declaredCases: cases.length, physicalMaps: cases.length, declaredCompositions: new Set(cases.map(row => row.compositionId)).size,
    oldReceiptsUnchanged: true, nextReplayBudget: { actions: 96, activeTimeMs: 85000 },
    autonomousEpisodesExecuted: 0, newAutonomousWins: 0, independentTransferProofs: 0 };
  await mkdir(dirname(resolve(output)), { recursive: true });
  await writeFile(output, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
  return { output, sha256: sha256(await readFile(output)), cases: cases.map(row => ({ id: row.id, kernel: row.kernel,
    authorOperations: row.authoredWitness.length, oldBudget: row.historicalReceipt.budget })), autonomousEpisodesExecuted: 0 };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  assert.equal(process.argv.length, 3, 'Usage: node scripts/sic-public-replay/extract-historical-controls.mjs output.json');
  console.log(JSON.stringify(await extractHistoricalControls(process.argv[2]), null, 2));
}
