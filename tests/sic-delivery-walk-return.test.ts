import assert from 'node:assert/strict';
import test from 'node:test';
import { measuredFinding } from '../src/sic/measured-finding.ts';
import { measureDeliveryWalk } from '../src/sic/delivery-walk-return.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const palette = ['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF'];
const family = 'sic_verify_oriented_delivery';
const reference = 'example:epoch:2:revision:7:frame:aaaa';
const resultRef = 'example:epoch:2:revision:8:frame:bbbb';
function fixture({ from = null, to = 5, delta = 0, stableInk = 4, carried = false, residual = false } = {}) {
  const part = [5 + delta, 1], second = [3 + delta, 7];
  const parts = { [second.join(',')]: stableInk, ...(from === null ? {} : { [part.join(',')]: from }) };
  const end = { [second.join(',')]: stableInk, ...(to === null ? {} : { [part.join(',')]: to }) };
  const step = (y, contents) => ({ pose: [1,y], face: [1,0], face_value: 8,
    boxes: { ...contents, ...(carried ? { ['2,' + y]: 8 } : {}) } });
  const start = step(2, parts), forecast = step(3, parts), observed = step(3, end);
  const tracked = residual ? [second] : [part, second];
  const targets = [[7,3],[9,3]];
  const facts = { command: 'ACTION2', intent: 'motion', index: 0, pose: start.pose, face: start.face,
    held: carried ? [2,2] : null, targets, partExpectation: 'projected',
    prediction: { pose: forecast.pose, face: forecast.face, cargo: carried ? [2,3] : null },
    routeParts: tracked.map(site => ({site,ink: parts[site.join(',')] ?? null})) };
  const result = measureDeliveryWalk(reference, resultRef, start, forecast, observed, targets,
    [...tracked,second], residual ? forecast.boxes : undefined);
  const plan = structuredClone({ family, resolutionEvidence: { choice: {
    criterion: 'delivery.prepare_shared_handoff', facts,
    capturedAt: { observationRef: reference, sequence: 6, level: 2, stepIndex: 0 } } } });
  const receipt = { sequence: 7, command: 2, sessionId: 'example', fromLevel: 2, toLevel: 2,
    nativeCheck: { family, matched: from === to, reason: from === to ? 'carrier_and_parts_followed_declared_route'
      : 'carrier_or_parts_diverged', observationRef: resultRef, boardFingerprint: 'bbbb', observationFacts: result } };
  return { receipt, plan, result, read: () => measuredFinding(receipt, plan, false) };
}

test('A correct landing does not confirm either remote site', () => {
  for (const [delta, to, stableInk] of [[0,5,4],[3,8,9]]) {
    const a = fixture({ delta, to, stableInk });
    const sentence = renderSentence(a.read(), palette);
    assert.match(sentence, /controlled carrier reached the expected position at row 4, column 2/);
    assert.ok(sentence.includes('expected no piece at row 2, column ' + (6+delta)));
    assert.ok(sentence.includes(to === 5 ? 'a black border' : 'a red border'));
    assert.ok(sentence.includes('piece at row 8, column ' + (4+delta) + ' had a ' + (stableInk === 4 ? 'dark gray' : 'blue') + ' border'));
    assert.equal(a.result.parts.length, 2);
  }
});

test('A changed rim differs from a new part, even outside the two tested sites', () => {
  for (const residual of [false, true]) {
    const a = fixture({ from: 4, residual });
    assert.match(renderSentence(a.read(), palette), /piece at row 2, column 6 had a black border, but the route predicted a dark gray border/);
  }
  const other = fixture({ from: 4, to: null });
  assert.match(renderSentence(other.read(), palette), /No piece occupied row 2, column 6/);
});

test('A measured carried piece requires both endpoints and the same relative position', () => {
  const a = fixture({ carried: true, to: null });
  assert.match(renderSentence(a.read(), palette), /held piece moved from row 3, column 3 to row 4, column 3/);
  a.result.end.cargo = [2,4];
  assert.equal(a.read(), undefined);
});

test('Missing, ambiguous, stale or contradictory evidence blocks the new reading', () => {
  for (const change of [
    a => a.result.parts.pop(), a => a.result.parts[0].observed = null,
    a => a.result.parts[0].expected = 5, a => a.result.parts[0].site = a.result.parts[1].site,
    a => a.result.parts[0].observed = -1, a => a.result.beforeRef = resultRef,
    a => a.result.afterRef = reference, a => a.result.end.pose[0]++, a => a.result.end.face.reverse(),
    a => a.receipt.nativeCheck.matched = true, a => a.receipt.toLevel++, a => a.receipt.command = 1,
    a => a.receipt.nativeCheck.family = 'foreign', a => a.result.family = 'foreign',
    a => a.result.targets.pop(), a => a.result.occupiedBefore.push([8,4]),
    a => delete a.plan.resolutionEvidence.choice.facts.routeParts,
  ]) {
    const a = fixture();
    change(a);
    assert.equal(a.read(), undefined);
  }
});
