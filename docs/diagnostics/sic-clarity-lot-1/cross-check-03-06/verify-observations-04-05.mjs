// Run from the repository root. Read-only checks of the retained proof, without a replay.
// These regression cases test physical facts independently of the English phrasing.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const root = 'docs/diagnostics/sic-clarity-lot-1/';
const sources = ['17ead5ea26d49f15c37a1e45d2ae9bf143feacda', '1cbf184b1993db969491a811fd242a7ecadd962f'];
const read = path => JSON.parse(readFileSync(root + path, 'utf8'));
function load(game, source) {
  const short = source.slice(0, 8);
  const path = 'native-' + short + '/';
  const index = read(path + 'artifact-index.json');
  const name = game + '-source-proof.json.gz';
  const blob = readFileSync(root + path + name);
  assert.equal(createHash('sha256').update(blob).digest('hex'), index.files.find(x => x.path === name).sha256);
  const proof = JSON.parse(gunzipSync(blob));
  const review = read('reviews-' + short + '/' + game + '-editorial-' + short + '.json');
  for (const data of [index, proof, review]) assert.equal(data.sourceSha, source);
  const cases = proof.examples;
  assert.equal(review.examples.length, cases.length * 3);
  const fields = new Map(review.examples.map(f => [f.sequence + ':' + f.channel, f]));
  for (const [i, ex] of cases.entries()) {
    assert.equal(ex.sequence, i + 1);
    for (const key of ['reason', 'expectation', 'result']) {
      const row = fields.get(ex.sequence + ':' + key);
      assert.equal(row.composedText, ex.phrases[key]);
      assert.equal(row.legacyText, ex.legacy[key]);
    }
  }
  const approved = channel => review.examples.filter(x => x.channel === channel && x.verdict === 'approved').map(x => x.sequence);
  return { cases, approved };
}

function evas() {
  const { cases, approved } = load('EVAS', sources[0]);
  const timed = cases.filter(x => x.choice.facts.kind === 'timed_route');
  assert.deepEqual(approved('reason'), [1, 2, ...timed.map(x => x.sequence)]);
  assert.deepEqual(approved('result'), []);
  let frames = 0;
  for (const ex of timed) {
    const f = ex.choice.facts;
    const { period, samples, elapsed } = f.timing;
    assert.equal(period, f.period);
    let [ox, oy] = f.origin;
    let tick = 0;
    // One tile spans four frames. The first public image is the initial position.
    for (const [fx, fy] of f.route) {
      assert.equal(Math.abs(fx - ox) + Math.abs(fy - oy), 4);
      for (let step = 1; step <= 4; step++) {
        tick++;
        const mask = Buffer.from(samples[(elapsed + tick) % period], 'base64');
        const px = ox + step * (fx - ox) / 4, py = oy + step * (fy - oy) / 4;
        const image = ex.publicAfter.frames[tick];
        for (let dy = 0; dy < 4; dy++) for (let dx = 0; dx < 4; dx++) {
          const bit = (py + dy) * 64 + px + dx;
          assert.ok(bit < 8 * mask.length);
          assert.equal((mask[bit >> 3] >> (bit & 7)) & 1, 0, 'exposure at A' + ex.sequence);
          assert.equal(image[py + dy][px + dx], f.scene.stripe[dy % 2], 'stripe at A' + ex.sequence);
        }
      }
      [ox, oy] = [fx, fy];
    }
    assert.deepEqual([ox, oy], f.target);
    assert.equal(tick, f.transitFrames);
    frames += tick;
  }
  assert.deepEqual([timed.length, frames], [14, 544]);
  const last = cases[85].choice.facts;
  const phases = [last.timing.elapsed % last.period, (last.timing.elapsed + last.transitFrames) % last.period];
  assert.deepEqual([last.period, ...phases], [160, 116, 132]);
  return { crossings: timed.length, frames, pixelChecksPerMaskAndImage: frames * 16, phasesA86: phases };
}

function fite() {
  const { cases, approved } = load('FITE', sources[0]);
  const why = approved('reason');
  let options = 0;
  const earlyStops = [];
  for (const ex of cases.slice(32)) {
    const f = ex.choice.facts;
    const open = new Set(f.open);
    const exposure = ([x, y]) => f.rivals.reduce((sum, [u, v]) => {
      const distance = Math.abs(x - u) + Math.abs(y - v);
      return sum + 1 / (distance * distance) + (distance === 1 ? 9 : 0);
    }, 0);
    // Rivals are fixed for this projection. Only a premature stop carries a dead-end cost.
    function best([x, y], seen) {
      const depth = seen.size;
      const local = exposure([x, y]);
      if (depth === f.horizon) return { cost: local, depth };
      const continuations = [[x+1,y], [x-1,y], [x,y+1], [x,y-1]]
        .filter(p => open.has(p.join()) && !seen.has(p.join()))
        .map(p => best(p, new Set(seen).add(p.join())));
      const next = continuations.sort((a, b) => a.cost - b.cost)[0] ?? { cost: f.deadEndCost, depth };
      return { cost: local + f.discount * next.cost, depth: next.depth };
    }
    const depths = f.ranked.map(t => {
      const result = best(t.to, new Set([t.to.join()]));
      assert.ok(Math.abs(t.immediate - exposure(t.to)) < 1e-9);
      assert.ok(Math.abs(t.cost - result.cost) < 1e-9, 'cost at A' + ex.sequence);
      options++;
      return result.depth;
    });
    if (why.includes(ex.sequence)) {
      assert.ok(f.ranked[0].immediate < f.ranked[1].immediate);
      assert.ok(depths.every(d => d === f.horizon));
    }
    if (depths[1] === 1 && f.horizon > 1) earlyStops.push(ex.sequence);
  }
  assert.deepEqual([options, why.length], [70, 12]);
  assert.deepEqual(earlyStops, [34, 43, 61]);
  assert.ok(earlyStops.every(n => !why.includes(n)));
  assert.deepEqual(approved('result'), []);
  return { options, approvedReasonsWithFullHorizon: why.length, secondOptionStopsAfterOne: earlyStops };
}

function fuit() {
  const { cases, approved } = load('FUIT', sources[0]);
  const missingCheck = cases.filter(x => !x.phrases.expectation).length;
  const pickupCalledCapture = cases.filter(x => x.choice.facts.milestone === 'pickup' && x.phrases.reason.includes('capture')).length;
  assert.deepEqual([cases.length, missingCheck, pickupCalledCapture], [190, 190, 43]);
  for (const channel of ['reason', 'expectation', 'result']) assert.deepEqual(approved(channel), []);
  return { missingCheck, pickupCalledCapture };
}

function g50t() {
  const { cases, approved } = load('G50T', sources[1]);
  const unchangedRings = approved('result');
  assert.deepEqual(unchangedRings, [28, 60, 125, 157, 208, 258]);
  for (const n of unchangedRings) {
    const ex = cases[n - 1];
    const o = ex.receipt.nativeCheck.observationFacts;
    assert.deepEqual([o.from, o.actual, o.indicated, o.status], [[4,4], [4,4], [12,4], 'contradicted']);
    const ring = image => image.slice(1, 4).map(row => row.slice(1, 4));
    const start = ring(ex.publicBefore.frame);
    assert.notEqual(start[1][0], start[1][1]);
    assert.ok(ex.publicAfter.frames.length);
    for (const image of ex.publicAfter.frames) assert.deepEqual(ring(image), start);
  }
  const end = cases[300].choice.facts;
  assert.equal(end.replayTick, 17);
  assert.equal(end.projection.peers.filter(p => p.holding).length, 2);
  for (const key of ['reason', 'expectation', 'result']) assert.ok(!approved(key).includes(301));
  return { unchangedRings, heldContactsA301: 2 };
}

function gigo() {
  const { cases, approved } = load('GIGO', sources[1]);
  const fixedSource = approved('reason');
  assert.deepEqual(fixedSource, [14, 15, 66, 67, 68, 69, 70]);
  for (const n of fixedSource) {
    const f = cases[n - 1].choice.facts;
    const path = f.connection.projection.projectedPaths.paths[0];
    assert.deepEqual(f.source.before, f.source.after);
    assert.deepEqual(path[0], f.source.before);
    assert.deepEqual(path.at(-1), f.exit);
  }
  const probes = [25, 26].map(n => {
    const ex = cases[n - 1];
    const p = ex.choice.facts.preview;
    assert.deepEqual(p.peers, []);
    assert.equal(ex.receipt.nativeCheck.observationFacts.status, 'contradicted');
    assert.deepEqual(ex.publicBefore.frame, ex.publicAfter.frame);
    assert.ok(approved('expectation').includes(n) && !approved('result').includes(n));
    return p.indicated.map(x => x / 2 + 1);
  });
  assert.deepEqual(probes, [[24, 27], [23, 28]]);
  return { fixedSource, rejectedDownTargets: probes };
}

function hole() {
  const { cases, approved } = load('HOLE', sources[1]);
  const components = {};
  for (const n of [43, 67, 78]) {
    const ex = cases[n - 1];
    const f = ex.choice.facts;
    const before = ex.publicBefore.frame, after = ex.publicAfter.frames[0];
    const [left, top, right, bottom] = f.field;
    const changed = new Set();
    for (let y = top; y <= bottom; y++) {
      assert.deepEqual(after[y].slice(0, 5), before[y].slice(0, 5));
      for (let x = left; x <= right; x++) if (before[y][x] !== after[y][x]) {
        assert.equal(after[y][x], f.target);
        changed.add(y * 64 + x);
      }
    }
    const [x, y] = f.regionAnchor;
    const seed = y * 64 + x;
    assert.ok(changed.has(seed));
    const groups = [];
    while (changed.size) {
      const stack = [groups.length ? changed.values().next().value : seed];
      let count = 0;
      while (stack.length) {
        const p = stack.pop();
        if (!changed.delete(p)) continue;
        count++;
        stack.push(p - 64, p + 64);
        if (p % 64 > left) stack.push(p - 1);
        if (p % 64 < right) stack.push(p + 1);
      }
      groups.push(count);
    }
    components[n] = [groups[0], ...groups.slice(1).sort((a, b) => b - a)];
    assert.ok(approved('expectation').includes(n) && !approved('result').includes(n));
  }
  assert.deepEqual(components, {43: [340], 67: [42, 13], 78: [9, 19, 17, 17, 15]});
  return { changedComponentsWithClickedRegionFirst: components };
}

console.log(JSON.stringify({sources, EVAS: evas(), FITE: fite(), FUIT: fuit(), G50T: g50t(), GIGO: gigo(), HOLE: hole()}, null, 2));
