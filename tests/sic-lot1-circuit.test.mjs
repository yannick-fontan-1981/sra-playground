import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { circuitReading } from '../src/sic/circuit-reading.ts';
import { isReasoningClause, renderSentence, hasBoundWording } from '../src/sic/reasoning-english.ts';

const load = code => {
  const file = 'public/sic-lot-1-review/campaign-2/viewer/' + code + '.json.gz';
  const view = JSON.parse(gunzipSync(readFileSync(file)));
  const steps = view.levels.flatMap(level => level.timeline);
  return index => {
    const { before, after, command } = view.actions[index-1];
    const { choice } = steps.find(s => s.action === index);
    return { choice, command, before, after, palette: view.palette };
  };
};
const circuit = load('ss03'), trial = load('ther');
function texts({ choice, command, before, after, palette }) {
  const decision = circuitReading(choice, command, before);
  const outcome = circuitReading(choice, command, before, after);
  assert.equal(decision?.result, undefined);
  assert.equal(outcome?.reason, undefined);
  assert.equal(outcome?.expectation, undefined);
  return Object.fromEntries(Object.entries({ ...decision, ...outcome }).map(([field, clause]) => {
    assert.ok(isReasoningClause(clause));
    assert.ok(hasBoundWording(clause, palette));
    return [field, renderSentence(clause, palette)];
  }));
}

test('The next approach, press and measured return remain separate', () => {
  assert.match(texts(circuit(49)).reason, /pull.*row 12, column 8.*vacated square at row 12, column 9.*27 commands/);
  const first = texts(circuit(167)), near = texts(circuit(169)), ready = texts(circuit(170));
  assert.match(first.reason, /aligns.*row 9 to approach row 9, column 13/);
  assert.match(near.reason, /1 step remains.*row 9, column 13.*Down would press/);
  assert.match(ready.reason, /prepare the next press.*Down would press.*Both barriers.*if.*row 12, column 7 remains held/);
  assert.doesNotMatch(ready.result, /opened/);
  assert.match(texts(circuit(171)).result, /row 10, column 13.*row 12, column 7 remained held.*row 8, column 14 opened.*row 12, column 14 opened/);
});

test('Gate closure moves a line in the forecast, only new occupancy is observed', () => {
  const x = circuit(69), t = texts(x);
  assert.match(t.reason, /Down presses.*line of 2 pieces.*front of the line.*row 9, column 12.*row 12, column 12 should open/);
  assert.match(t.result, /front of the line occupies.*row 9, column 12/);
  assert.doesNotMatch(t.result, /pushed|followed/);
  assert.equal(circuitReading(x.choice, x.command, x.before, x.before), undefined);
  for (const alter of [
    y => y.command.id++,
    y => y.choice.continuation.matched = false,
    y => y.choice.continuation.action++,
    y => y.choice.capturedAt.stepIndex++,
    y => y.choice.facts.step.gateMotion.shifts[0].bodies.pop(),
    y => y.choice.facts.before.actor = y.choice.facts.step.after.actor,
    y => y.choice.clause = {},
    y => y.choice.evidence = [],
    y => y.before = y.after,
  ]) {
    const copy = structuredClone(x);
    alter(copy);
    assert.equal(circuitReading(copy.choice, copy.command, copy.before), undefined);
  }
});

test('The thirty circuit comparisons and twelve shape probes recompute from their decisions', () => {
  const compared = [69,74,161,162,163,164,165,166,168,177,215,271,274,294,295,296,297,298,301,302,307,315,316,317,318,331,425,441,478,479];
  for (const index of compared) assert.ok(texts(circuit(index)).reason, 'Missing comparison at ' + index);
  for (const index of [11,12,13,14,15,16,20,21,22,23,24,25]) {
    const x = trial(index), t = texts(x);
    assert.match(t.expectation, /Watch .*shape at row .*nearby shapes.*click.*animation.*settled board.*available commands change/);
    assert.equal(t.result, undefined);
    const altered = structuredClone(x);
    altered.choice.facts.target.shape.area++;
    assert.equal(circuitReading(altered.choice, altered.command, altered.before), undefined);
    const { x: u, y: v } = x.command.data;
    const prior = structuredClone(x.before);
    prior[v][u]++;
    assert.equal(circuitReading(x.choice, x.command, prior), undefined);
  }
});
