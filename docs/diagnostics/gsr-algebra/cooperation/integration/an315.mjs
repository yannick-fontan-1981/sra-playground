import { hash, load } from './an313-receipts.mjs';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { replays } from './an289-receipts.mjs';
import { publicCommand } from './an313-input.mjs';
import frozen from './AN313.json' with { type: 'json' };
import { MotionTree } from '../../../../../src/gsa/motion-tree.mjs';
import { GapTree, distinguish, response } from '../../../../../src/gsa/knowledge-gaps.mjs';

const receipts = load('AN297-episodes.gz');
const games = [],
  trees = [];
const add = (o, k, n = 1) => (o[k] = (o[k] ?? 0) + n);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const plus = (p, d) => p.map((x, i) => x + d[i]);
let cursor = 0;
for await (const { code, fold, packets, effects } of replays()) {
  const spec = frozen.games.find((g) => g.code === code);
  assert.equal(spec.fold, fold);
  assert.equal(spec.digest, hash([packets, effects.map((e) => e[1])]));
  const stats = {},
    graph = new GapTree(),
    seen = new Set();
  const before = graph.snapshot(),
    revisited = [];
  const frames = packets.map((p) => hash(p[0]));
  const commands = effects.map((e) => publicCommand(e[1]));
  const record = (kind, subject, prior, miss, partner) => {
    // One open question per visible discrepancy. Retain repeated visits in counters.
    const key = hash([
      kind,
      miss.frame,
      miss.command,
      miss.at,
      miss.predicted,
      miss.actual,
      prior?.frame,
      prior?.at,
      kind === 'history' ? [prior.history, miss.history] : null,
      miss.driver,
      miss.anchor,
    ]);
    if (seen.has(key)) {
      add(stats, 'repeat');
      return;
    }
    seen.add(key);
    if (graph.open(kind, subject, prior, miss, partner)) add(stats, kind);
  };
  for (const [start, end] of spec.episodes) {
    const tree = new MotionTree(packets[start][0]),
      memory = new Map(),
      byScene = new Map();
    const track = (id) => start + '/' + id;
    for (let i = start; i < end; i++) {
      const command = commands[i],
        [, , ticket] = effects[i],
        frame = frames[i];
      const windowStart = Math.max(start, i - frozen.budget.history);
      const history = hash([frames.slice(windowStart, i), commands.slice(windowStart, i)]);
      const stamp = { ref: i, frame, history, command };
      add(stats, 'steps');
      add(stats, 'ambiguousComponents', tree.stats.ambiguous);
      add(stats, 'unresolvedFills', tree.unresolvedFills.length);
      const next = tree.forecast(command);
      const pending = [];
      // Freeze all forecasts before observing the next raster, including zero responses.
      for (const p of tree.unique.values()) {
        const key = JSON.stringify([p.id, command]),
          prior = memory.get(key);
        const at = p.bbox.slice(0, 2),
          step = prior && response(prior);
        const predicted = prior ? plus(at, step) : null;
        const outside =
          prior && p.bbox.some((x, j) => x + step[j % 2] < 0 || x + step[j % 2] >= tree.size[j % 2]);
        const inertia = plus(at, p.step ?? [0, 0]);
        const sceneKey = frame + '/' + key,
          previousVisit = byScene.get(sceneKey);
        const scenePrediction = previousVisit && plus(at, response(previousVisit));
        pending.push({
          key,
          id: p.id,
          prior,
          at,
          predicted,
          outside,
          inertia,
          sceneKey,
          previousVisit,
          scenePrediction,
        });
      }
      const result = tree.observe(packets[i + 1][0]);
      for (const {
        key,
        id,
        at,
        prior,
        predicted,
        outside,
        inertia,
        sceneKey,
        previousVisit,
        scenePrediction,
      } of pending) {
        const actual = tree.unique.get(id)?.bbox.slice(0, 2);
        if (!actual) {
          add(stats, tree.censored.get(id));
          continue;
        }
        // Store only an observation. The next prediction reuses its displacement.
        const observed = { ...stamp, at, actual };
        memory.set(key, observed);
        // A return to the same raster can be separated by many other contexts.
        byScene.set(sceneKey, observed);
        if (previousVisit) {
          add(stats, 'revisits');
          const cause = distinguish(previousVisit, observed);
          if (cause && spec.split === 'development') {
            const j = previousVisit.ref;
            const post = packets[j + 1][0].flat(),
              actualPost = packets[i + 1][0].flat();
            revisited.push({
              refs: [j, i],
              level: packets[i][2],
              samePacket: hash(packets[i]) === hash(packets[j]),
              sameCommand: hash(effects[i][1]) === hash(effects[j][1]),
              differentCells:
                post.length === actualPost.length ? post.filter((p, k) => p !== actualPost[k]).length : null,
              history: Array.from({ length: Math.min(j - start, frozen.budget.history) }, (_, k) => ({
                sameFrame: frames[j - k - 1] === frames[i - k - 1],
                sameCommand: same(commands[j - k - 1], commands[i - k - 1]),
              })),
            });
          }
          if (cause && previousVisit !== prior) {
            add(stats, 'additionalCollisions');
            record(
              cause,
              track(id),
              { ...previousVisit, predicted: previousVisit.actual, source: 'observation' },
              { ...observed, predicted: scenePrediction },
            );
          }
        }
        if (!prior) {
          add(stats, 'cold');
          continue;
        }
        add(stats, 'comparable');
        if (!same(actual, at)) {
          add(stats, 'moving');
          add(stats, 'movingHits', +same(predicted, actual));
          add(stats, 'movingBoundaryHits', +same(outside ? at : predicted, actual));
        }
        for (const [model, pos] of Object.entries({
          individual: predicted,
          still: at,
          inertia,
          boundary: outside ? at : predicted,
        })) {
          add(stats, model + 'Hits', +same(pos, actual));
          add(stats, model + 'Distance', Math.abs(pos[0] - actual[0]) + Math.abs(pos[1] - actual[1]));
        }
        if (same(predicted, actual)) continue;
        if (outside) {
          add(stats, 'outside');
          continue;
        }
        const miss = { ...observed, predicted },
          kind = distinguish(prior, miss);
        assert.ok(kind);
        // The earlier displacement defines the prediction, not an out-of-sample hit.
        record(kind, track(id), { ...prior, predicted: prior.actual, source: 'observation' }, miss);
      }
      for (const q of result.questions) {
        const proof = receipts[cursor++];
        assert.equal(proof.id, [code, ticket, q.a, q.b].join('/'));
        assert.deepEqual(proof.actual, q.actual.b);
        add(stats, 'joint');
        add(stats, 'joint:' + q.verdict);
        if (q.verdict !== 'contradiction') continue;
        const miss = {
          ...stamp,
          at: q.at,
          predicted: q.alternatives[0].models[0].position,
          actual: q.actual.b,
          driver: [q.from, q.to],
          anchor: q.reference.fixed,
        };
        record('transport', track(q.b), null, miss, track(q.a));
      }
    }
  }
  assert.equal((stats.steps ?? 0) + spec.excluded.length, effects.length);
  assert.equal(
    (stats.comparable ?? 0) -
      (stats.individualHits ?? 0) +
      (stats['joint:contradiction'] ?? 0) +
      (stats.additionalCollisions ?? 0),
    graph.seen.size + (stats.repeat ?? 0) + (stats.outside ?? 0),
  );
  const coverage = graph.seen.size
    ? 'open'
    : stats.comparable
      ? 'no interior discrepancy'
      : 'no repeatable track';
  games.push({
    code,
    fold,
    split: spec.split,
    coverage,
    questions: graph.seen.size,
    stats,
    ...(revisited.length ? { revisited } : {}),
  });
  if (spec.split === 'development' && graph.seen.size) trees.push({ code, before, after: graph.snapshot() });
}
assert.equal(cursor, receipts.length);
assert.equal(games.length, 137);
function summarize(rows) {
  const counts = {};
  for (const { stats } of rows) for (const [k, v] of Object.entries(stats)) add(counts, k, v);
  return {
    games: rows.length,
    groups: new Set(rows.map((g) => g.fold)).size,
    withQuestions: rows.filter((g) => g.questions).length,
    questions: rows.reduce((n, g) => n + g.questions, 0),
    counts,
  };
}
const total = summarize(games);
const splits = Object.fromEntries(
  Object.keys(frozen.partitions).map((k) => [k, summarize(games.filter((g) => g.split === k))]),
);
const archive = JSON.stringify(trees);
const result = JSON.stringify({ total, splits, games, archive: hash(archive) }) + '\n';
const file = (n) => new URL(n, import.meta.url);
if (process.argv.includes('--write')) {
  writeFileSync(file('AN315-trees.gz'), gzipSync(archive));
  writeFileSync(file('AN315.json'), result);
}
assert.equal(hash(gunzipSync(readFileSync(file('AN315-trees.gz'))).toString()), hash(archive));
assert.equal(hash(readFileSync(file('AN315.json'), 'utf8')), hash(result));
console.log(JSON.stringify(total));
