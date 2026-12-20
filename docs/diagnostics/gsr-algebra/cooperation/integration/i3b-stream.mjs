// Chronological replay of the active receipts. This never chooses a gesture or consumes a later frame.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { load } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
import { sha } from './i3b-audit.mjs';
import { observationStream } from '../../../../../src/sic/gsa-catalog.mjs';
const [root, out, cache] = process.argv.slice(2);
const digest = (x) => createHash('sha256').update(x.replaceAll('\r\n', '\n')).digest('hex');
const version = digest(
  ['gsa-catalog-router.ts', 'gsa-stream.ts', 'gsa-routing.ts', 'gsa-catalog.mjs']
    .map((k) => readFileSync('src/sic/' + k))
    .join('') +
    readFileSync(import.meta.filename) +
    readFileSync(join(import.meta.dirname, 'i3b-ports.json')),
);
const reports = [];
if (cache) mkdirSync(cache, { recursive: true });
const metric = () => ({ attempts: 0, hits: 0 });
function review(run) {
  const result = {
    actions: 0,
    noNativePrior: 0,
    eligible: 0,
    conflicts: 0,
    unscoredConflicts: 0,
    accepted: 0,
    correct: 0,
    controlCorrect: 0,
    all: metric(),
    control: metric(),
    pair: metric(),
    local: metric(),
    calls: {},
  };
  const sum = (obj, calls) => {
    for (const [key, n] of Object.entries(calls)) obj[key] = (obj[key] ?? 0) + n;
  };
  let next, stream;
  const previous = new Map();
  for (const [kind, x] of run.events) {
    if (kind === 'level') {
      if (stream) sum(result.calls, stream.counts());
      previous.clear();
      stream = observationStream();
      next = undefined;
    }
    if (kind === 'forecast') {
      assert(!next);
      next = stream.predict(x.forecast.source.split(':frame:')[1], x.forecast.input);
    }
    if (kind !== 'revision') continue;
    result.actions++;
    const { experts, guess, frontier } = next;
    next = undefined;
    const boundary = x.revision === 'boundary';
    const good = stream.observe(x.effect, boundary);
    if (boundary) {
      if (frontier) result.unscoredConflicts++;
      previous.clear();
      continue;
    }
    const before = previous.get(x.input);
    previous.set(x.input, x.effect);
    assert.equal(experts.find((e) => e.id === 'control')?.guess, before);
    result.eligible++;
    if (!experts.length) continue;
    const baseline = experts.find((e) => e.id === 'control').guess;
    // The native recovery counter may additionally clear SIC's recent prior.
    const native = x.predictions.find((p) => p.model === 'same-control');
    if (native) assert.equal(native.values[0], baseline);
    else result.noNativePrior++;
    assert.deepEqual(
      good.slice().sort(),
      experts
        .filter((e) => e.guess === x.effect)
        .map((e) => e.id)
        .sort(),
    );
    for (const e of [...experts, { id: 'all', guess }]) {
      if (e.guess === undefined) continue;
      result[e.id].attempts++;
      if (e.guess === x.effect) result[e.id].hits++;
    }
    if (new Set(experts.map((e) => e.guess)).size > 1) {
      result.conflicts++;
      const survivors = experts.filter(
        (b) =>
          !experts.some(
            (a) => a.hits >= b.hits && a.latest >= b.latest && (a.hits > b.hits || a.latest > b.latest),
          ),
      );
      assert.deepEqual(frontier.slice().sort(), survivors.map((e) => e.id).sort());
      assert.equal(
        guess,
        survivors.every((e) => e.guess === survivors[0].guess) ? survivors[0].guess : undefined,
      );
      if (guess) {
        result.accepted++;
        result.controlCorrect += Number(baseline === x.effect);
        result.correct += Number(guess === x.effect);
      }
    }
  }
  if (next?.frontier) result.unscoredConflicts++;
  sum(result.calls, stream.counts());
  assert.equal(result.actions, run.r.actions);
  assert.equal(result.calls.D02 ?? 0, result.eligible);
  assert.equal(result.calls.L01 ?? 0, result.control.attempts);
  for (const id of ['K03', 'E5-14'])
    assert.equal(result.calls[id] ?? 0, result.conflicts + result.unscoredConflicts);
  return result;
}
for (const file of readdirSync(root, { recursive: true })
  .filter((f) => f.endsWith('.active.json'))
  .sort()) {
  const path = join(root, file),
    meta = JSON.parse(readFileSync(path)),
    game = catalog.find((g) => g.code === meta.code);
  const run = load(path.slice(0, -5), game, 'active', true, undefined, sha);
  const p = cache && join(cache, game.code + '-' + version + '-' + meta.hashes[2] + '.json');
  const data = p && existsSync(p) ? JSON.parse(readFileSync(p)) : review(run);
  if (p) writeFileSync(p, JSON.stringify(data));
  reports.push({ code: game.code, ...data });
}
reports.sort((a, b) => a.code.localeCompare(b.code, 'en'));
const counts = {};
for (const g of reports) {
  for (const [k, v] of Object.entries(g)) {
    if (k === 'code') continue;
    if (typeof v === 'number') counts[k] = (counts[k] ?? 0) + v;
    else
      for (const [name, n] of Object.entries(v)) {
        const bucket = (counts[k] ??= {});
        bucket[name] = (bucket[name] ?? 0) + n;
      }
  }
}
console.log(reports.length, counts);
if (!cache) assert.deepEqual(reports.map((g) => g.code).sort(), catalog.map((g) => g.code).sort());
writeFileSync(out, JSON.stringify({ sha, version, counts, reports }, null, 2) + '\n');
