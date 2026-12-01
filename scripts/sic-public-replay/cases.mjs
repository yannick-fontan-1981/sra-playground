/** Evaluator-side public authored cases. No fixture metadata is sent to SIC. */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { generateF4Cases } from '../sic-f4/generator.mjs';
import { proveF4Case } from '../sic-f4/physical.mjs';
import { generateF3PhysicalFixtures, qualifyF3PhysicalFixture } from './fixtures/f3-physical.mjs';
import { generateF3EpistemicFixtures, qualifyF3EpistemicFixture } from './fixtures/f3-epistemic.mjs';
import { loadAuthorizedKernel } from './kernels.mjs';
import { replayPublicOperations, normalizeOperation, sha256 } from './evidence.mjs';

export const DEFAULT_CASE_IDS = Object.freeze([
  'f4-resource-first-public-refusal', 'f4-local-pairs-compatible', 'f4-local-pairs-incompatible',
  'F2-02-T0-A', 'F2-02-T0-B', 'F2-03-T0-B',
  'f3-goal-control-0-s0-identity', 'f3-goal-control-1-s0-identity',
  'epistemic-same-glyph-receiver:0:identity:0', 'epistemic-same-glyph-receiver:0:identity:1',
]);
export function physicalMapIdentity(fixture) {
  const { id, title, ...physics } = fixture.spec;
  return sha256({ kernel: fixture.kernel, physics });
}
export async function publicCaseCatalog({ f3Presentations = [{ seed: 0, visual: 'identity' }], externalCases = [] } = {}) {
  const f2 = JSON.parse(await readFile(new URL('./fixtures/f2-manifest.json', import.meta.url), 'utf8'));
  const cases = [
    ...generateF4Cases().map(item => ({ ...item, kernel: 10, workstream: 'F4', adapter: 'f4', compositionId: item.meta.compositionId })),
    ...f2.cases.map(item => ({ ...item, workstream: 'F2', adapter: 'f2',
      compositionId: item.pairId.replace(/-T\d+$/, ''), templateId: item.pairId.replace(/-T\d+$/, ''),
      compositionFamilyId: 'F2-maintenance-relay-release',
      compositionCounting: 'Five design contrasts/templates belong to one declared maintain-relay-release family; none is a newly attested autonomous composition' })),
    ...f3Presentations.flatMap(presentation => [
      ...generateF3PhysicalFixtures(presentation).map(item => ({ ...item, adapter: 'f3-physical' })),
      ...generateF3EpistemicFixtures(presentation).map(item => ({ ...item, adapter: 'f3-epistemic' })),
    ]).map(item => ({ ...item, workstream: 'F3', compositionId: item.contrastId })),
  ];
  for (const path of externalCases) {
    const bytes = await readFile(path), data = JSON.parse(bytes);
    for (const item of data.cases ?? data.fixtures ?? [data.fixture ?? data]) {
      assert.ok(item.id && item.spec && Number.isInteger(item.kernel), 'Malformed external authored case: ' + path);
      cases.push({ ...item, workstream: item.workstream ?? 'F4', adapter: 'external',
        compositionId: item.compositionId ?? item.meta?.compositionId ?? item.kind,
        externalSource: { path, sha256: sha256(bytes) } });
    }
  }
  assert.equal(new Set(cases.map(item => item.id)).size, cases.length, 'Duplicate authored case identifiers');
  return cases;
}

function f2Instructions(core, Session, fixture, instructions) {
  const commands = [];
  for (const instruction of instructions) {
    if (instruction.undo) { commands.push({ method: 'undo' }); continue; }
    if (instruction.reset) { commands.push({ method: 'reset' }); continue; }
    const state = replayPublicOperations(core, Session, fixture, commands).finalState;
    const hero = state.heroes.find(row => row.kind === instruction.role);
    assert.ok(hero, 'Missing author role: ' + instruction.role);
    if (state.heroes[state.active].kind !== instruction.role) {
      const pixel = core.cellToPixel(hero.at);
      commands.push({ id: 6, data: { x: pixel.x + 1, y: pixel.y + 1 } });
    }
    commands.push({ id: instruction.action });
  }
  return commands;
}

export async function qualifyPublicCase(supplied, budget) {
  const { core, Session, roles, ruleKernel } = await loadAuthorizedKernel(supplied.kernel);
  const actualRoster = core.initialState(core.compileLevel(supplied.spec)).heroes.map(hero => hero.kind).sort();
  assert.deepEqual(actualRoster, [...roles].sort(), 'Synthetic case must include the exact authorized population');
  if (supplied.roster) assert.deepEqual([...supplied.roster].sort(), actualRoster);
  const fixture = { ...supplied, roster: actualRoster, ruleKernel };
  let proof, authorOperations, expectedWin = true;
  if (fixture.adapter === 'f4') {
    proof = proveF4Case(core, fixture);
    authorOperations = proof.authorOperations;
    expectedWin = fixture.meta.expectedPhysicalWin;
  } else if (fixture.adapter === 'f2') {
    authorOperations = f2Instructions(core, Session, fixture, fixture.authoredWitness);
    proof = { status: 'executed', qualification: 'authored physical witness only; necessity checked separately',
      authoredProbe: fixture.authoredProbe };
  } else if (fixture.adapter === 'f3-physical') {
    proof = qualifyF3PhysicalFixture(core, fixture);
    authorOperations = proof.positive.commands;
  } else if (fixture.adapter === 'f3-epistemic') {
    proof = qualifyF3EpistemicFixture(core, fixture);
    authorOperations = proof.positive.executedCommands;
  } else if (fixture.adapter === 'external') {
    authorOperations = (fixture.authoredWitness ?? fixture.authorOperations).map(normalizeOperation);
    expectedWin = fixture.expectedPhysicalWin ?? true;
    proof = { qualification: 'Externally authored public fixture, independently replayed here', externalSource: fixture.externalSource };
  } else throw new Error('Unsupported authored case adapter: ' + fixture.adapter);
  const replay = replayPublicOperations(core, Session, fixture, authorOperations);
  assert.equal(replay.nativeWon, expectedWin, 'Author/native terminal mismatch: ' + fixture.id);
  assert.ok(replay.operationCount <= budget.actions, 'Authored trajectory exceeds the frozen operation budget');
  return { ...fixture, expectedPhysicalWin: expectedWin, specSha256: sha256(fixture.spec),
    physicalMapSha256: physicalMapIdentity(fixture), authorOperations,
    physicalQualification: { authorOnly: true, nativeSicExecuted: false, proof,
      replay: { nativeWon: replay.nativeWon, nativeTerminal: replay.nativeTerminal, operations: replay.operationCount,
        chainHead: replay.chainHead, effectiveOperations: replay.effectiveOperations, receipts: replay.events } } };
}
