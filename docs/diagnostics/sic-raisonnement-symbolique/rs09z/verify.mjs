import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { checkRun } from '../../../../scripts/verify-sic-continuity.mjs';
import { read } from './archive.mjs';
import { assessProgress, without } from './lecteur.mjs';
const receipt = JSON.parse(readFileSync(new URL('VOIS.jsonl', import.meta.url), 'utf8'));
checkRun(receipt);
let rejected = 0;
function reject(order, corrupt, why) {
  const r = structuredClone(receipt);
  corrupt(r.executedTickets[order - 1].population);
  assert.throws(() => checkRun(r), why);
  rejected++;
}
const runs = read('parcours');
assert.deepEqual(
  runs.map((x) => x.code),
  ['VOIS', 'SS08', 'SS09'],
);
for (const x of runs) {
  assert.equal(x.revision, receipt.revision);
  if (x.code === 'SS09') {
    const w = x.withdrawal;
    const scores = (xs) => xs.map(({ hash, ...l }) => l);
    assert.deepEqual(scores(x.prior.levels), scores(x.current.levels));
    assert.deepEqual(w.result.levels, x.prior.levels.slice(0, 1));
    assert.deepEqual(
      w.differences
        .filter((s) => JSON.stringify(s.now.slice(0, 2)) !== JSON.stringify(s.prior.slice(0, 2)))
        .map((s) => s.order),
      [20, 21, 22],
    );
    assert.equal(w.differences.at(-1).order, 78);
    assert.equal(w.frameDifferences[0], 21);
    const gain = x.events.at(-1);
    assert.equal(gain.order, 739);
    assert.equal(gain.result.progress, 'gain');
    assert.equal(gain.result.information, 'known');
    assert.equal(gain.origins[0].at, 11);
    assert.equal(gain.result.redundant, false);
  } else assert.deepEqual(x.prior, x.current);
  assert.equal(
    x.current.levels.every((l) => l.won && l.actions <= l.limit),
    true,
  );
  assert.equal(
    x.perLevel.reduce((n, l) => n + l.decisions, 0),
    x.decisions,
  );
  assert.equal(
    x.perLevel.reduce((n, l) => n + l.reset, 0),
    x.recoveries.reset,
  );
  const placement = x.code === 'VOIS';
  const confirmed = [],
    fresh = [];
  for (const { e, result, order, origins, level, sealCount } of x.events) {
    assert.deepEqual(assessProgress(e), result);
    const noSource = without(assessProgress, [e], 'C24');
    const noGoal = without(assessProgress, [e], 'C10');
    assert.equal(noGoal.preserved, false);
    assert.equal(result.effect, 'confirmed');
    if (result.information === 'new') fresh.push(order);
    if (result.redundant) {
      assert.equal(result.information, 'known');
      assert.ok(origins.every((o) => o && o.at < order && o.level <= level));
      assert.equal(noSource.redundant, false);
      assert.equal(noSource.information, 'unknown');
      confirmed.push(order);
    }
    if (placement) {
      const ticket = receipt.executedTickets[order - 1];
      assert.equal(ticket.population.beforeRef, e.before);
      assert.equal(ticket.population.afterRef, e.after);
      assert.equal(ticket.sealCount, sealCount);
      assert.equal(result.preserved, true);
      assert.equal(result.redundant && result.preserved, !sealCount);
      if (!sealCount) {
        reject(order, (p) => delete p.response, /continued without/);
        reject(order, (p) => p.response.required = [], /measured obligations/);
        reject(order, (p) => (p.responseEvidence = []), /unpredicted/);
        reject(order, (p) => (p.changedNeighbors = []), /differs from public/);
        reject(order, (p) => (p.response.effects[0].known.appearance = -5), /contradictory/);
      }
    } else if (result.redundant) assert.equal(origins[0].at, x.events[0].order);
  }
  if (placement) {
    assert.deepEqual([x.previousDecisions, x.decisions, x.actions], [74, 61, 196]);
    assert.deepEqual(fresh, [59, 65, 191]);
    assert.deepEqual(confirmed, [60, 99, 155, 156, 164, 165, 178, 179, 190, 192, 193, 194, 195]);
    assert.deepEqual([x.perLevel[5].decisions, x.perLevel[5].clicks], [13, 10]);
  } else {
    assert.deepEqual(fresh, [x.events[0].order]);
    assert.ok(confirmed.length >= 2);
  }
  console.log(
    x.code,
    x.actions,
    'decisions',
    x.previousDecisions,
    x.decisions,
    'observations',
    x.events.length,
    'new',
    fresh,
    'confirmed without further gain',
    confirmed.length,
  );
}
reject(192, (p) => (p.neighborEffectRef = p.learnedEvidence[0]), /preceding actual/);
reject(
  192,
  (p) => (p.learnedEvidence = p.learnedEvidence.filter((s) => s !== p.beforeRef)),
  /lost its measured selection/,
);
reject(
  191,
  (p) => (p.response.effects.find((e) => e.mask === 15).known = { appearance: 10, ref: p.afterRef }),
  /lost its measured selection/,
);
console.log(rejected, 'altered receipts rejected');
