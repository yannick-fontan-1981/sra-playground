// Node 24, from the repository root. Stream a native candidate.jsonl.audit.jsonl
// extract, optionally containing other games. This does not issue a command.
import assert from 'node:assert/strict';
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { createHash } from 'node:crypto';
import { createSicRadialConnection } from '../../../../src/sic/radial-connection.ts';
import { radialFinding } from '../../../../src/sic/catalogue-and-rotation-return.ts';
import { renderSentence } from '../../../../src/sic/reasoning-english.ts';

const rows = [], missing = [], continuing = [], witnesses = new Map();
const digest = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const family = createSicRadialConnection();
const lines = createInterface({ input: createReadStream(process.argv[2]), crlfDelay: Infinity });
let sourceSha, level, local;
for await (const line of lines) {
  if (!line.includes('"PIPE"')) continue;
  const r = JSON.parse(line);
  if (r.game !== 'PIPE' || r.kind !== 'action') continue;
  sourceSha ??= r.sourceSha;
  assert.equal(r.sourceSha, sourceSha);
  assert.equal(r.sequence, rows.length + 1);
  if (level !== r.level) { level = r.level; local = 0; }
  const choice = r.decision.resolutionEvidence.choice;
  const check = r.receipt.nativeCheck, at = choice.capturedAt;
  assert.equal(at.observationRef, r.decisionRef);
  assert.equal(at.sequence, r.sequence - 1);
  assert.equal(at.level, r.level);
  assert.equal(check.family, r.family);
  const entry = { n: r.sequence, level, local: ++local, before: r.decisionRef, after: check.observationRef };
  assert.equal(r.audit.invalidChoice || r.audit.futureEvidence || r.audit.foreignEvidence || r.audit.untraceableEvidence, false);
  assert.equal(r.receipt.sequence, r.sequence);
  if (r.family !== family.id) {
    assert.equal(choice.criterion, 'animation_contact.observe_transient_motion');
    assert.equal(choice.facts.invitationPair.length, 2);
    assert.equal(choice.facts.measuredFrameCount, 0);
    assert.equal(check.matched, null);
    rows.push({ ...entry, criterion: choice.criterion });
    continue;
  }
  const proposal = r.availableDecision.proposal, i = r.decision.nextIndex;
  assert.equal(i, at.stepIndex);
  const result = r.acquiredState.trace.filter(e => e.kind === 'actual_outcome'
    && e.family === family.id && e.action === r.sequence && e.index === i && e.observation_ref === check.observationRef);
  assert.equal(result.length, 1);
  const witnessRef = choice.facts.rotationProofRef;
  if (choice.facts.turn !== null) {
    assert.ok(choice.evidence.includes(witnessRef));
    const witness = witnesses.get(witnessRef);
    assert.ok(witness && witness.level === r.level && witness.n < r.sequence && witness.turn === choice.facts.turn);
    const outcomes = r.availableDecision.trace.filter(e => e.kind === 'actual_outcome'
      && e.family === family.id && e.observation_ref === witnessRef && e.matched === true);
    assert.deepEqual(outcomes.map(e => e.action), [witness.n]);
    entry.turnMeasuredAt = witness.n;
  }
  const boards = { before: r.publicBefore.frame, after: r.publicAfter.frame, frames: r.publicAfter.frames };
  let facts = check.observationFacts;
  if (!result[0].seal_prefix) {
    if (r.acquiredState.phase === 'authorised_not_executed') continuing.push(r.sequence);
    assert.ok(i + 1 < proposal.actions.length);
    const measured = await family.after(proposal, i, {
      observation_ref: r.decisionRef, levels_completed: r.publicBefore.levelsCompleted,
    }, { observation_ref: check.observationRef, levels_completed: r.publicAfter.levelsCompleted },
    boards.before, boards.after, boards.frames);
    assert.equal(measured.matched, check.matched);
    assert.equal(measured.reason, check.reason);
    assert.equal(measured.seal_prefix, false);
    assert.ok(measured.resolutionObservation);
    if (!facts) {
      missing.push(r.sequence);
      facts = measured.resolutionObservation;
    } else assert.deepEqual(measured.resolutionObservation, facts);
  }
  assert.equal(facts.beforeObservationRef, r.decisionRef);
  assert.equal(facts.observationRef, check.observationRef);
  assert.equal(facts.selectedCell, proposal.rotations[i].cell);
  const receipt = { ...r.receipt, nativeCheck: { ...check, observationFacts: facts } };
  const won = r.summary.completed === true;
  const clause = radialFinding(receipt, choice, won, boards);
  assert.ok(clause, 'Missing physical finding at action ' + r.sequence);
  if (choice.facts.turn === null) {
    assert.ok(facts.uniqueQuarterTurn);
    witnesses.set(check.observationRef, { n: r.sequence, level, turn: facts.uniqueQuarterTurn });
  }
  rows.push({ ...entry, kind: facts.kind, openings: facts.after, turn: facts.uniqueQuarterTurn,
    frame: facts.completionFrameIndex === undefined ? undefined : facts.completionFrameIndex + 1,
    factsHash: digest(facts), observed: renderSentence(clause), inherited: r.summary.result });
}
assert.equal(rows.length, 84);
assert.equal(rows.filter(row => row.kind).length, 83);
assert.equal(rows.filter(row => row.turnMeasuredAt).length, 77);
assert.equal(witnesses.size, 6);
assert.equal(rows.filter(row => row.frame).length, 6);
assert.equal(continuing.length, 48);
assert.equal(rows.filter(row => row.turn === null).length, 14);
console.log(JSON.stringify({ sourceSha, continuing, recomputedFromPublicBoards: missing, rows }, null, 2));
