// Scientific diagnostic. Predict from the pre-intervention image, then
// compare with the two independently controlled trials in boundary.mjs.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tile } from '../../../../src/sic/motion-corner.ts';
import { expectationFor } from '../../../../src/sic/expected-coherences.ts';
const records = readFileSync(join(process.argv[2], '08Z/start/SS15.actions.passage'), 'utf8')
  .trim()
  .split(/\r?\n/)
  .map(JSON.parse);
const prior = records.find((t) => t.kind === 'effect' && t.b.revision === 356);
const event = records.find((t) => t.kind === 'effect' && t.b.revision === 426);
const axes = [-64, 64, -1, 1];
function predict({ study: m, rows }, evidence, omit) {
  const answers = [];
  const ask = (rule, ...terms) => rule !== omit && expectationFor(rule, m.latest, ...terms);
  const mirror = evidence?.study.phase?.mirror;
  const proof = m.surfaceProof;
  if (
    !mirror ||
    proof?.after !== evidence.a.observation_ref ||
    proof.before !== evidence.b.observation_ref ||
    proof.input !== mirror.trigger
  )
    return [];
  if (
    ![proof.before, proof.after].every((ref) =>
      ask('C24', ['origine', 'projection', ref], ['utilisation', proof.input, 'projection']),
    )
  )
    return [];
  const { pitch: p, floor } = m.shape,
    mid = (p * p - 1) / 2;
  const known = new Set([...m.floor, ...m.water, ...m.position.state.reflectors]);
  const frontier = new Set(m.floor.flatMap((n) => axes.map((a) => n + a)).filter((n) => !known.has(n)));
  const sides = [-p, p, -1, 1];
  const sourceFor = (pivot, target) => {
    for (const [i, arm] of mirror.arms.entries()) {
      const span = (target - pivot) / arm;
      if (
        Number.isInteger(span) &&
        span > 0 &&
        span < 64 &&
        (Math.abs(arm) !== 1 || target >> 6 === pivot >> 6)
      ) {
        const from = pivot + span * mirror.arms[1 - i];
        if (m.floor.includes(from)) return from;
      }
    }
  };
  for (const free of m.position.state.reflectors) {
    if (tile(m, rows, free).join() !== mirror.pixels.join()) continue;
    for (const cell of frontier) {
      const pixels = tile(m, rows, cell);
      if (pixels.length !== p * p || !mirror.pixels.every((v, i) => v === floor || pixels[i] === v)) continue;
      const holes = sides.flatMap((d, i) => (pixels[mid + d] === floor ? [axes[i]] : []));
      if (holes.length !== 1) continue;
      const axis = -holes[0],
        seat = cell + axis;
      const group = m.gates.find((g) => g.group?.sites.length === 2 && g.group.sites.includes(seat));
      if (
        !group ||
        group.group.open ||
        !group.group.samples.some((s) => s.gate === 'closed' && s.active.includes(seat))
      )
        continue;
      const isolated = group.group.sites.find((c) => c !== seat);
      if (axes.some((a) => m.floor.includes(isolated + a))) continue;
      const pad = sourceFor(cell, isolated);
      const other = m.gates.find((g) => !g.group && !g.inverse && g.control === pad);
      if (!other) continue;
      for (const release of m.floor) {
        const glyph = tile(m, rows, release),
          accent = glyph[mid],
          rim = glyph[mid - 1];
        if (
          m.plates.includes(release) ||
          accent === rim ||
          accent === floor ||
          rim === floor ||
          !sides.every((d) => glyph[mid + d] === rim) ||
          !pixels.includes(accent) ||
          !pixels.includes(rim)
        )
          continue;
        const origin = sourceFor(free, release);
        if (origin === undefined || !m.position.state.loads.includes(origin)) continue;
        const mark = rim + '/' + accent;
        if (
          !ask(
            'C08',
            ['commande', String(release)],
            ['variable', String(cell)],
            ['marque', String(release), mark],
            ['marque', String(cell), mark],
          ) ||
          !ask(
            'C22',
            ['impulsionPossible', 'closing/' + cell, String(axis)],
            ['contactOrienté', 'closing/' + cell, 'mirror/' + cell, String(axis)],
          ) ||
          !ask(
            'C07',
            ['partie', 'open', String(isolated)],
            ['partie', 'open', String(seat)],
            ['offre', 'projection', String(isolated)],
            ['offre', 'translation', String(seat)],
          )
        )
          continue;
        answers.push({
          free,
          cell,
          axis,
          seat,
          isolated,
          pad,
          origin,
          release,
          rim,
          accent,
          other: other.cell,
          group: group.cell,
          trigger: proof.input,
        });
      }
    }
  }
  return answers;
}
const result = predict(event, prior);
assert.equal(result.length, 1);
const hypothesis = result[0];
const withheld = ['C24', 'C08', 'C22', 'C07'];
for (const rule of withheld) assert.deepEqual(predict(event, prior, rule), []);
assert.deepEqual(predict(event, undefined), []);
const controlled = JSON.parse(readFileSync(new URL('frontiere.json', import.meta.url)));
const { pad, origin, isolated, release, seat, cell, free } = hypothesis;
for (const [name, experiment] of Object.entries({ actor: controlled.actor, load: controlled.load })) {
  const { before, after, projected } = experiment.frames;
  assert.ok(before.actors.includes(name === 'actor' ? pad : origin));
  assert.ok(before.loads.includes(name === 'actor' ? origin : pad));
  assert.ok(after.actors.includes(name === 'actor' ? isolated : release));
  assert.ok(after.loads.includes(name === 'actor' ? release : isolated));
  assert.ok(projected[free].every((v, i) => v === event.study.shape.floor || v === projected[seat][i]));
  assert.notDeepEqual(projected[cell], experiment.frames.prepared[cell]);
}
console.log(hypothesis);
writeFileSync(
  new URL('hypotheses.json', import.meta.url),
  JSON.stringify(
    { hypothesis, withheld, source: event.a.observation_ref, prior: prior.a.observation_ref },
    null,
    2,
  ) + '\n',
);
