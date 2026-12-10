import fs from 'node:fs';
import assert from 'node:assert/strict';
import { stripTypeScriptTypes } from 'node:module';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const load = path => fs.readFileSync(root + path, 'utf8');
const sha = text => crypto.createHash('sha256').update(text).digest('hex');
const moduleFrom = async source => import('data:text/javascript;base64,' + Buffer.from(stripTypeScriptTypes(source, { mode: 'transform' })).toString('base64'));
const pressureSource = load('src/sic/pressure-coupled-route.ts');
const pressure = await moduleFrom(pressureSource.replace(/^import[^\n]*\n/gm, ''));
const routeSource = load('src/sic/observed-route-intervention.ts');
const geometry = routeSource.slice(routeSource.indexOf('const directions ='), routeSource.indexOf('function cellBox('));
const shelter = routeSource.slice(routeSource.indexOf('function shelterChoice('), routeSource.indexOf('function protectApproach('));
const route = await moduleFrom(geometry + shelter + '\nexport { shelterChoice };');

const terrain = Array(20).fill(0);
for (const cell of [6, 12, 13]) terrain[cell] = 3;
for (const cell of [3, 8, 9]) terrain[cell] = 4;
const gateOf = Array(20).fill(-1);
for (const cell of [12, 13]) gateOf[cell] = 0;
for (const cell of [8, 9]) gateOf[cell] = 1;
const field = { unit: 4, origin: [0, 0], width: 5, height: 4, floor: 0, paint: 2, terrain,
  relations: [{ ink: 3, plates: [6], gates: [12, 13] }, { ink: 4, plates: [3], gates: [8, 9] }], gateOf };
const commonDown = [[0, 1], [0, 1]];
const checks = [];
const record = (name, value, interpretation) => checks.push({ name, value, interpretation });

const premature = pressure.projectPressureControl(field, [6, 7], 'ACTION2', commonDown);
assert.equal(premature, null);
record('release_holder_while_other_enters_gate', premature, 'Rejected: before-open is insufficient when the move removes the last plate occupant and leaves the other member in the gate.');
const held = pressure.projectPressureControl(field, [6, 7], 'ACTION2', commonDown, 11);
assert.deepEqual(held.positions, [6, 12]);
assert.deepEqual(held.gateCrossings, [0]);
record('same_move_with_stop_preserving_holder', held, 'Accepted projected step: a stop blocks only the holder, preserving the gate while the other member enters.');
const consumed = pressure.projectPressureControl(field, [6, 12], 'ACTION2', commonDown);
assert.deepEqual(consumed.positions, [11, 17]);
assert.deepEqual(consumed.changes, [0]);
record('release_when_other_leaves_gate', consumed, 'The projection allows closure once no member remains in the gate. This does not prove that the remaining full plan succeeds.');
const establish = pressure.projectPressureControl(field, [1, 7], 'ACTION2', commonDown, 11);
assert.deepEqual(establish.positions, [6, 7]);
assert.deepEqual(establish.gateCrossings, []);
record('establish_and_try_consume_in_same_move', establish, 'The engine checks entry against the opening before the command; opening and entering in one step are not interchangeable.');

const examples = JSON.parse(load('docs/diagnostics/sic-choice-rationale-109/esct-g-editorial-source-proof.json')).examples;
for (const sequence of [85, 86]) {
  const facts = examples.find(x => x.sequence === sequence).choice.facts;
  const memory = { grid: facts.grid, shelter: facts.source.shelter, visited: [] };
  const result = route.shelterChoice(facts.before, memory);
  assert.equal(result.kind, facts.selected.kind);
  assert.equal(result.action, facts.selected.action);
  assert.equal(result.toggle, true);
  record('esct_native_choice_' + sequence, result, 'Reproduces this archived native branch from its retained structured facts, not a new game execution.');
  const counter = { ...facts.before, ...(sequence === 85 ? { cue: 29 } : { carrier: 28 }) };
  const denied = route.shelterChoice(counter, memory);
  assert.equal(denied, null);
  record('esct_counterfactual_guard_' + sequence, denied, sequence === 85
    ? 'At the release position, a cue away from the prepared opening prevents release.'
    : 'If the carrier has not left its held square, sealing is not proposed.');
}

const result = { schema: 'sra.workflow-temporal-source-probe.v1', analyzedCommit: '6f7c4cda8648ab2e91ac9b6a4273764de80da0fc',
  nativeEsctSource: '81e97572a31cb2b1592d21ab0f71e86de0d32066', node: process.version,
  scope: 'Read-only source function probes on one abstract pressure state and two archived ESCT public decision states. No game replay, no transfer test, no held-out content.',
  sourceFingerprints: { 'src/sic/pressure-coupled-route.ts': sha(pressureSource), 'src/sic/observed-route-intervention.ts': sha(routeSource) },
  passed: checks.length, checks };
fs.writeFileSync(root + 'temporal-guard-probe-results.json', JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({ passed: checks.length, output: root + 'temporal-guard-probe-results.json' }));
