import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { PLAYGROUND_GAMES } from '../../../../../src/games/playground-catalog.ts';
import { observationStream } from '../../../../../src/sic/gsa-catalog.mjs';
import { conflict, protocol } from '../../../../../src/sic/gsa-transfer.ts';
import { sha } from './i3b-audit.mjs';
import { load } from './i1-review.mjs';
import catalog from './catalog.json' with { type: 'json' };
export const digest = (x) => createHash('sha256').update(JSON.stringify(x)).digest('hex');
// Only the evaluator knows origins. Merge related catalogue families and
// shared source files conservatively, including the legacy alignment task.
const family = (g) =>
  g.family.startsWith('sinking_star_')
    ? 'sinking_star'
    : g.family === 'legacy_shape_color_rotation_alignment'
      ? 'official_arc_agi_3'
      : g.family;
// The I4 receipts and family hashes refer to the exact population of I3B.
// A new catalogue member can change even the hash of an existing family.
const cohort = new Set(
  JSON.parse(readFileSync(join(import.meta.dirname, 'I3B-native.json'))).games.map((g) => g.code),
);
const enrolled = PLAYGROUND_GAMES.filter((g) => cohort.has(g.code));
assert.deepEqual(new Set(enrolled.map((g) => g.code)), cohort);
assert.equal(enrolled.length, cohort.size);
export const origins = Object.fromEntries(
  enrolled.map((g) => {
    assert(g.family && g.sourcePath);
    const peers = new Set([g]);
    for (const p of peers)
      for (const h of enrolled)
        if (h.sourcePath === p.sourcePath || family(h) === family(p)) peers.add(h);
    return [g.code, { game: g.code, family: digest([...peers].map((x) => x.family).sort()) }];
  }),
);
export function active(root, pin, partial = false) {
  const files = readdirSync(root, { recursive: true }).filter(
    (f) => f.endsWith('.active.json') && !f.split(/[\\/]/).some((k) => ['minus', 'reverse'].includes(k)),
  );
  return catalog
    .filter((game) => !partial || files.some((f) => f.endsWith(game.code + '.active.json')))
    .map((game) => {
      const found = files.filter((f) => f.split(/[\\/]/).at(-1) === game.code + '.active.json');
      assert.equal(found.length, 1, game.code);
      return () => load(join(root, found[0].slice(0, -5)), game, 'active', true, undefined, pin);
    });
}
export function replay(run, before, after, resolver) {
  let stream,
    question,
    forecast,
    n = 0;
  for (const [kind, x] of run.events) {
    if (kind === 'level') {
      stream = observationStream();
      question = undefined;
    }
    if (kind === 'forecast') {
      forecast = stream.predict(x.forecast.source.split(':frame:')[1], x.forecast.input);
      const assessment = resolver?.assess(forecast);
      const problem = assessment ? assessment.issue : conflict(forecast);
      if (assessment) {
        assert.deepEqual(problem, conflict(forecast));
        if (!problem) assert.equal(assessment.state, forecast.guess ?? 'unknown');
      }
      question = problem ? before(problem, n + 1) : undefined;
    }
    if (kind === 'revision') {
      n++;
      const boundary = x.revision === 'boundary';
      if (question && !boundary) after(question, x.effect, n);
      if (resolver) {
        const answer = resolver.verify(forecast, x.effect);
        if (answer) {
          const matching = forecast.experts.filter((e) => e.guess === x.effect).map((e) => e.id);
          if (x.effect === 'credit') assert.equal(answer.outside, matching.length === 0);
          else assert.deepEqual(answer.survivors.sort(), matching.sort());
        }
      }
      stream.observe(x.effect, boundary);
      question = undefined;
    }
  }
  assert.equal(n, run.r.actions);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [root, out] = process.argv.slice(2);
  const episodes = [];
  for (const fetch of active(root, sha)) {
    const run = fetch();
    replay(
      run,
      (q) => q,
      (q, effect, n) => {
        episodes.push({
          source: run.meta.code,
          step: n,
          proof: digest([sha, run.meta.hashes[2], n]),
          ...q,
          effect,
        });
      },
    );
  }
  const expected = JSON.parse(readFileSync(join(import.meta.dirname, 'I3B-stream.json')));
  assert.equal(episodes.length, expected.counts.conflicts);
  const snapshot = { protocol, sha, roster: digest(origins), episodes };
  writeFileSync(out, JSON.stringify({ ...snapshot, checksum: digest(snapshot) }, null, 2) + '\n');
  console.log({ episodes: episodes.length, games: new Set(episodes.map((e) => e.source)).size });
}
