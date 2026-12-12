// Independent checks on the signed C4 archives. Usage: node check-releases.mjs /tmp/receipts/fresh
import assert from 'node:assert/strict';
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
import { createGunzip } from 'node:zlib';

async function readActions(game, source, ids) {
  const path = join(process.argv[2], game, 'native.jsonl.audit.jsonl.gz');
  const input = createReadStream(path).pipe(createGunzip());
  const rows = new Map();
  for await (const line of createInterface({ input })) {
    const row = JSON.parse(line);
    if (row.kind !== 'action' || !ids.includes(row.sequence)) continue;
    assert.equal(row.game, game);
    assert.equal(row.sourceSha, source);
    assert.equal(row.summary.choice.capturedAt.observationRef, row.decisionRef);
    assert.equal(row.summary.choice.capturedAt.sequence, row.sequence - 1);
    assert.deepEqual(row.summary.choice.facts, row.rawChoice.facts);
    assert.ok(!rows.has(row.sequence));
    rows.set(row.sequence, row);
  }
  assert.deepEqual([...rows.keys()], ids);
  return rows;
}

function checkRelease(facts) {
  const { field, previous, projected, passageDependency: dependency, route, changed } = facts;
  const { plates, gates } = field.relations[changed];
  const index = ([x, y]) => y * field.width + x;
  assert.equal(dependency.kind, 'release');
  assert.equal(dependency.unusedUntil, 'meeting');
  assert.equal(route.length, dependency.commands);
  assert.equal(previous[dependency.member], index(dependency.plate));
  assert.ok(plates.includes(index(dependency.plate)));
  assert.ok(!projected.some(cell => plates.includes(cell)));
  assert.deepEqual(projected, route[0].positions);
  assert.equal(facts.intendedOpen, false);
  for (const step of route) {
    assert.ok(!step.gateCrossings.includes(changed));
    assert.ok(!step.positions.some(cell => gates.includes(cell)));
  }
  assert.deepEqual(route.at(-1).positions, Array(2).fill(index(dependency.meeting)));
  return !previous.some(cell => gates.includes(cell));
}

const releases = await readActions('M0R0', 'bdb3c184bbfdb9cd1a26e931571075f5c1c4da31', [134, 152, 160, 190]);
let cells = 0;
for (const [sequence, row] of releases) {
  const facts = row.summary.choice.facts;
  const { field, changed } = facts;
  const { gates, ink } = field.relations[changed];
  // At A190 a piece starts inside the closing passage. Its evacuation needs separate wording.
  assert.equal(checkRelease(facts), sequence !== 190);
  const bad = structuredClone(facts);
  bad.route[1].positions[0] = gates[0];
  assert.throws(() => checkRelease(bad), assert.AssertionError);
  const other = structuredClone(facts);
  other.route[1].gateCrossings.push(changed);
  assert.throws(() => checkRelease(other), assert.AssertionError);
  // Public returns are checked independently, never used to justify the pre-action choice.
  for (const cell of gates) {
    const x = field.origin[0] + (cell % field.width) * field.unit;
    const y = field.origin[1] + Math.floor(cell / field.width) * field.unit;
    const before = facts.previous.includes(cell) ? field.paint : field.floor;
    for (let i = 0; i < field.unit; i++) for (let j = 0; j < field.unit; j++) {
      assert.equal(row.publicBefore.frame[y + i][x + j], before);
      assert.equal(row.publicAfter.frame[y + i][x + j], ink);
    }
    cells++;
  }
}
assert.equal(cells, 15);

const relays = await readActions('SS07', 'bfd8373355acf35ddb00ad0db7a2c67112d58462', [126, 127, 138, 139]);
function checkTransfer(row, next) {
  const { actor, from, to } = row.summary.choice.facts;
  const observed = row.receipt.nativeCheck.observationFacts;
  assert.equal(observed.kind, 'relay_pair');
  assert.equal(observed.beforeRef, row.decisionRef);
  assert.equal(observed.afterRef, row.receipt.nativeCheck.observationRef);
  assert.equal(observed.afterRef, next.decisionRef);
  assert.deepEqual(row.publicAfter.frame, next.publicBefore.frame);
  assert.deepEqual(observed.prior.find(p => p.ink === actor).cell, from);
  assert.deepEqual(observed.pieces.find(p => p.ink === actor).cell, to);
  assert.deepEqual(observed.pieces.find(p => p.ink !== actor), observed.prior.find(p => p.ink !== actor));
  assert.deepEqual(observed.gates.map(g => g.cell), [[12, 5], [5, 8], [7, 14]]);
  const expected = [true, true, row.sequence === 126];
  assert.deepEqual(observed.gates.map(g => g.before), expected);
  assert.deepEqual(observed.gates.map(g => g.after), expected);
  // The following choice establishes why the visible gate matters to the reader.
  const continuation = next.summary.choice.facts;
  assert.equal(continuation.actor, actor);
  assert.deepEqual(continuation.from, to);
  assert.deepEqual(continuation.to, observed.gates[0].cell);
}
for (const n of [126, 138]) {
  checkTransfer(relays.get(n), relays.get(n + 1));
  assert.throws(() => checkTransfer(relays.get(n), relays.get(n === 126 ? 139 : 127)), assert.AssertionError);
  const bad = structuredClone(relays.get(n));
  bad.receipt.nativeCheck.observationFacts.gates[0].after = false;
  assert.throws(() => checkTransfer(bad, relays.get(n + 1)), assert.AssertionError);
}
console.log(JSON.stringify({ releaseChecks: releases.size, cells, transfers: 2, negativeControls: 12 }));
