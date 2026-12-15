import { gunzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { exposureMask, searchLightTiming } from '../../../../src/sic/lit-route-timing.ts';
import { expectationFor } from '../../../../src/sic/expected-coherences.ts';
const archive = JSON.parse(gunzipSync(readFileSync(process.argv[2])));
assert.equal(archive.sourceSha, '195f23c161021d9e74001a7eefbc99e63adbf5ea');
assert.equal(archive.examples.length, 86);
const hook = registerHooks({
  load(url, ctx, next) {
    const mod = next(url, ctx);
    if (!url.endsWith('/sic/lit-route.ts')) return mod;
    return { ...mod, source: String(mod.source) + '\nexport {paths,pitch};' };
  },
});
const { paths, pitch } = await import('../../../../src/sic/lit-route.ts');
hook.deregister();
const results = [];
let history = [];
for (const [index, e] of archive.examples.entries()) {
  const f = e.choice.facts,
    c = f.timing;
  if (!c?.period) continue;
  const before = e.publicBefore.frame,
    scene = f.scene,
    view = { ...scene, guardInk: scene.guards.ink };
  const mask = (frame) => exposureMask(frame, view, pitch);
  const prior = archive.examples[index - 1];
  if (!prior.choice.facts.timing?.period) {
    const first = prior.choice.facts.timing;
    history = [...first.samples, ...prior.publicAfter.frames.slice(1, -1).map(mask)];
  }
  assert.equal(history.length, c.elapsed + 1);
  assert.equal(history.at(-1), mask(before));
  assert.ok(history.every((s, i) => s === c.samples[i % c.period]));
  const tiles = new Map(scene.tiles.map((t) => [t.point.join(','), t]));
  const remaining = 4;
  const search = (clock) =>
    searchLightTiming(
      clock,
      view,
      pitch,
      before[0].length,
      before.length - pitch,
      (start) => paths(tiles, start),
      remaining,
    );
  const full = search(c);
  assert.deepEqual(full?.route, f.route);
  assert.deepEqual(full?.point, f.target);
  const ids = new Map([...new Set(history)].map((x, i) => [x, 'phase/' + i]));
  const transitions = new Map();
  for (let i = 1; i < history.length; i++) {
    const a = history[i - 1],
      b = history[i];
    if (!transitions.has(a)) transitions.set(a, new Map());
    const choices = transitions.get(a);
    if (!choices.has(b)) choices.set(b, []);
    choices.get(b).push(i);
  }
  function options(a) {
    return [...(transitions.get(a) ?? [])].sort((a, b) => b[1].length - a[1].length);
  }
  const from = history.at(-1),
    possible = options(from).filter(
      ([b, indices]) =>
        indices.length > 1 &&
        expectationFor(
          'C12',
          'current',
          ...indices.slice(0, 2).map((i) => ['succession', ids.get(from), ids.get(b), '1', String(i)]),
        ),
    );
  // Learn the shortest history length which separates all competing observed successors.
  let depth = 1,
    table;
  const state = (prefix) =>
    prefix
      .slice(-depth)
      .map((s) => ids.get(s))
      .join(',');
  for (; depth < history.length; depth++) {
    table = new Map();
    let ambiguous = false;
    for (let j = depth; j < history.length; j++) {
      const k = state(history.slice(0, j));
      if (table.has(k) && table.get(k) !== history[j]) {
        ambiguous = true;
        break;
      }
      table.set(k, history[j]);
    }
    if (!ambiguous) break;
  }
  function projected(context) {
    const prefix = history.slice(),
      loop = [],
      first = new Map();
    for (;;) {
      const k = context ? state(prefix) : prefix.at(-1);
      if (first.has(k)) {
        const start = first.get(k),
          period = loop.length - start;
        // For a transient prefix unroll beyond every path reachable in four commands.
        const forecast =
          start === 0
            ? loop
            : Array.from({ length: 1 + remaining * Math.max(c.waitTicks, tiles.size * pitch) }, (_, i) =>
                i < start ? loop[i] : loop[start + ((i - start) % period)],
              );
        const offered = search({ ...c, period: forecast.length, samples: forecast, elapsed: 0 });
        return { point: offered?.point ?? 'no-route', route: offered?.route, forecast };
      }
      first.set(k, loop.length);
      loop.push(prefix.at(-1));
      const next = context ? table.get(k) : options(k)[0]?.[0];
      assert.ok(next);
      prefix.push(next);
    }
  }
  const single = projected(false),
    multiple = projected(true);
  assert.deepEqual(multiple.route, full.route);
  const future = (samples, offset = 0) =>
    Array.from({ length: f.transitFrames }, (_, i) => samples[(offset + i + 1) % samples.length]);
  const predicted = future(c.samples, c.elapsed),
    local = future(single.forecast),
    contextual = future(multiple.forecast);
  const tied = [from, ...local.slice(0, -1)].some(
    (s) => options(s)[0]?.[1].length === options(s)[1]?.[1].length,
  );
  const alternative = single.point;
  const returned = e.publicAfter.frames.slice(1, f.transitFrames + 1).map(mask);
  assert.equal(returned.length, predicted.length);
  const mismatch = (a) => a.findIndex((s, i) => s !== returned[i]) + 1;
  results.push({
    step: e.sequence,
    level: e.level,
    period: c.period,
    elapsed: c.elapsed,
    phaseQuestions: possible.length,
    successors: options(from).length,
    tied,
    frames: returned.length,
    localLength: local.length,
    firstLocalDifference: mismatch(local),
    firstCycleDifference: mismatch(predicted),
    contextFrames: contextual.length,
    firstContextDifference: mismatch(contextual),
    depth,
    full: full.point,
    alternative,
  });
  history.push(...returned);
}
assert.equal(results.length, 14);
assert.ok(
  results.every(
    (r) => r.phaseQuestions === 0 && r.firstCycleDifference === 0 && r.firstContextDifference === 0,
  ),
);
assert.equal(results.filter((r) => r.firstLocalDifference).length, 10);
assert.equal(results.filter((r) => r.alternative === 'no-route').length, 8);
assert.deepEqual(
  results
    .filter((r) => Array.isArray(r.alternative) && String(r.alternative) !== String(r.full))
    .map((r) => r.step),
  [34, 60, 63],
);
console.log(JSON.stringify(results, null, 2));
