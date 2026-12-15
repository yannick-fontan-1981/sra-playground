// Held-out intervention specified in CONTRE-EPREUVE.md. The stop positions
// come from the first observed changes, before the new return is opened.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { publicFrameHash } from '../../../../src/logos-engine/v6-native-observer.ts';
import { jointAssignments } from '../../../../src/sic/inner-voice-joint-assignments.ts';
import { adjudicate } from '../../../../src/sic/inner-voice-refutations.ts';
import assert from 'node:assert/strict';
import { visible, learn, consider } from './visible.mjs';
import { contrast } from './interference.mjs';
const gz = (name) => JSON.parse(gunzipSync(readFileSync(new URL(name + '.json.gz', import.meta.url))));
const { trials } = gz('observations'),
  history = gz('visible-history');
const knowledge = learn(history.slice(0, -1));
const { risk, candidates } = consider(history.at(-1), knowledge);
const without = consider(history.at(-1), knowledge, 'C23').risk;
assert.equal(candidates.length, 1);
const { from, dest, contact, approach, input } = candidates[0];
const base = visible(trials[0]),
  g = base.grid;
const at = (x, y) => Math.floor((y - g.y) / g.pitch) * 64 + Math.floor((x - g.x) / g.pitch);
function changes(a, b) {
  const changed = new Set();
  a.rows.forEach((row, y) =>
    row.forEach((v, x) => {
      if (v !== b.rows[y][x]) changed.add(at(x, y));
    }),
  );
  return [...changed].sort((a, b) => a - b);
}
const shift = dest - from;
const sites = changes(trials[4], trials[5]);
const other = sites.filter((n) => ![1, -1, 64, -64].includes(n - risk.support));
assert.equal(other.length, 1);
const [peer] = other;
assert.equal(peer, dest + shift);
const stops = [from, dest, peer];
function feasibleWith(blocked) {
  const r = jointAssignments(
    [stops],
    [],
    blocked.map((site) => ({ id: 'projected/' + site, holds: ([k]) => k !== site })),
    128,
  );
  if (r.status !== 'supported') return r.status;
  return r.possible.map((p) => p.values[0]);
}
// The initial two stations only suggest a common scope. Extend the contact
// test to the distant effect only after its footprint has been observed.
function assess(question, observed) {
  const connected =
    question.joint?.id === 'C23' &&
    observed.includes(from) &&
    observed.includes(peer) &&
    trials[5].cmd === question.command &&
    changes(trials[1], trials[2]).length === 0;
  return feasibleWith(connected ? [from, peer] : [from]);
}
const options = {
  localOnly: assess(without, sites),
  joint: assess(risk, sites),
  missingPeerObservation: assess(
    risk,
    sites.filter((n) => n !== peer),
  ),
};
const predictions = [
  { model: 'independent-outputs', values: ['local'] },
  { model: 'common-admission', values: ['none'] },
];
const future = gz('reversal');
for (const f of future) assert.equal(await publicFrameHash(f.rows), f.ref.split('-').at(-1));
assert.deepEqual(
  future.slice(1, 4).map((x) => x.cmd),
  [approach, input, risk.command],
);
assert.deepEqual(future[0].rows, trials[0].rows);
assert.deepEqual(future[3].rows, trials[11].rows);
function measure(a, b) {
  const s = visible(a),
    t = visible(b),
    fixed = s.bodies.filter((v) => !stops.includes(v.at)),
    moving = s.bodies.filter((v) => stops.includes(v.at));
  assert.equal(moving.length, 1);
  assert.equal(b.cmd, risk.command);
  const delta = changes(a, b),
    local = delta.includes(from),
    remote = delta.includes(peer);
  const result =
    JSON.stringify(s.bodies) !== JSON.stringify(t.bodies)
      ? null
      : !delta.length
        ? 'none'
        : local && remote
          ? 'both'
          : local
            ? 'local'
            : remote
              ? 'remote'
              : null;
  const settings = {
    position: String(moving[0].at),
    ink: String(moving[0].ink),
    actors: JSON.stringify([s.actors, s.active]),
    stations: JSON.stringify(s.surfaces.map((x) => [x.at, x.pattern])),
    fixed: JSON.stringify(fixed),
    // The moved body, its old and new contacts, including grip tint, travel
    // together. Check every public pixel outside their union.
    outside: JSON.stringify(
      a.rows.map((row, y) => row.map((v, x) => ([contact, ...stops].includes(at(x, y)) ? null : v))),
    ),
  };
  return { witness: b.cmd, ref: b.ref, source: a.ref, settings, result, delta };
}
const trialsFixed = [
  measure(trials[1], trials[2]),
  measure(trials[4], trials[5]),
  measure(future[7], future[8]),
  measure(future[12], future[13]),
];
const pairs = trialsFixed.slice(1).map((b, i) => contrast('position', trialsFixed[i], b));
const reverse = trialsFixed[2];
const check = { source: reverse.source, input: reverse.witness, subject: 'paired-stations' };
const review =
  pairs.every(Boolean) && pairs.every((x) => x.witness === risk.command)
    ? adjudicate({ ...check, predictions }, { ...check, after: reverse.ref, value: reverse.result })
    : undefined;
const report = {
  source: '63f0d6b3bda4a87e1d7a0374974078e7e5623e31',
  predictions,
  options,
  direct: future.slice(1, 4).map((f) => f.cmd),
  directEffect: changes(future[2], future[3]),
  fixed: trialsFixed.map(({ settings, result, delta, source, ref }) => ({
    position: Number(settings.position),
    result,
    delta,
    source,
    ref,
  })),
  pairs,
  review: review?.answers,
  repeatedPixels: JSON.stringify(future[13].rows) === JSON.stringify(trials[5].rows),
};
writeFileSync(new URL('reversal.json', import.meta.url), JSON.stringify(report, null, 2) + '\n');
console.log(
  report.options,
  report.direct,
  report.fixed.map((a) => [a.position, a.result]),
  report.pairs.map((x) => x?.different),
  report.review,
  report.repeatedPixels,
);
