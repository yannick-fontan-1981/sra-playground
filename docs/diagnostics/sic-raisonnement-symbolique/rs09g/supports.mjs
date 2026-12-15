import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { stackQuestions } from '../../../../src/sic/resource-questions.ts';
import { assessHandover, extendHandover } from '../../../../src/sic/inner-voice-handover.ts';

const raw = readFileSync(new URL('../rs06v/resultats.jsonl', import.meta.url), 'utf8')
  .trim()
  .split(/\r?\n/)
  .map(JSON.parse);
const historical = raw.find((x) => x.code === 'HANO');
const sample = new URL('transferts.json', import.meta.url),
  verdict = new URL('releves.json', import.meta.url);
if (process.argv[2]) {
  const entry = JSON.parse(readFileSync(join(process.argv[2], '06V', 'HANO.jsonl')));
  assert.equal(entry.trace, historical.trace);
  const rows = entry.experiment.resources.map(
    ({ source, ref, after, stacks, from, to, config, questions, credited }) => {
      assert.deepEqual(questions, stackQuestions(source, stacks));
      return { source, ref, after, stacks, from, to, config, credited };
    },
  );
  writeFileSync(sample, JSON.stringify({ trace: entry.trace, rows }, null, 2) + '\n');
}
const { trace, rows } = JSON.parse(readFileSync(sample));
assert.equal(trace, historical.trace);
assert.equal(rows.length, 30);
const results = [];
const piece = (i, j) => 'piece/' + i + '/' + j;
for (const [index, e] of rows.entries()) {
  if (index > 0) {
    assert.equal(e.source, rows[index - 1].after);
    if (!rows[index - 1].credited) assert.deepEqual(e.stacks, rows[index - 1].config);
  }
  const expected = structuredClone(e.stacks);
  expected[e.to].push(expected[e.from].pop());
  assert.deepEqual(expected, e.config);
  const height = e.stacks[e.from].length - 1,
    old = e.stacks[e.from][height],
    site = 'support/' + e.from + '/' + height;
  const candidates = stackQuestions(e.source, e.stacks).filter(
    (q) => q.id === 'C19' && q.probe.at(-1) === site && q.probe[1] === piece(e.from, height),
  );
  const widths = e.stacks.flat();
  // Build alternative forecasts before inspecting the next transfer.
  const hypotheses = candidates.map((q) => {
    const from = Number(q.probe[2].split('/')[1]),
      width = e.stacks[from].at(-1);
    return {
      from,
      width,
      predictions: widths
        .filter((w) => w !== width && w !== old)
        .map((w) => ({ load: w, oldFits: w < old, newFits: w < width })),
    };
  });
  const next = rows[index + 1];
  if (!next || e.credited || next.credited || next.to !== e.from || next.stacks[e.from].length !== height)
    continue;
  const fit = hypotheses.find((h) => h.from === next.from && h.width === next.config[e.from][height]);
  if (!fit) continue;
  const { width, predictions } = fit;
  const condition = {
    before: e.source,
    after: next.after,
    contact: site,
    occupant: 'width/' + old,
    substitute: 'width/' + width,
    replaced: next.config[e.from][height] === width && e.config[e.from][height] === undefined,
  };
  const occupied = {
    id: 'occupied',
    initial: true,
    during: [e.config[e.from][height] !== undefined],
    final: next.config[e.from][height] !== undefined,
  };
  const assess = (outputs) => assessHandover({ ...condition, outputs });
  const coverage = assess([occupied]),
    occluded = assess([{ ...occupied, during: [null] }]);
  assert.equal(coverage.replaced, 'confirmed');
  assert.equal(coverage.preserved, 'confirmed');
  assert.equal(coverage.continuity, 'contradicted');
  assert.equal(occluded.continuity, 'unknown');
  const endpoints = assess([{ ...occupied, during: [] }]);
  assert.equal(endpoints.continuity, 'unknown');
  let use;
  for (let j = index + 2; j < rows.length; j++) {
    const step = rows[j];
    const present = step.stacks[e.from][height] === width;
    const remains = step.config[e.from][height] === width;
    const entered = present && remains && step.to === e.from && step.stacks[e.from].length === height + 1;
    extendHandover(coverage, step.source, step.after, present, remains, [
      { id: 'occupied', initial: present, during: [], final: remains, entered },
    ]);
    if (entered) {
      const load = step.stacks[step.from].at(-1),
        prediction = predictions.find((q) => q.load === load);
      assert.ok(prediction);
      assert.equal(prediction.newFits, true);
      assert.equal(step.config[e.from][height + 1], load);
      assert.equal(coverage.labels[0].use.operation, 'enter');
      assert.equal(coverage.labels[0].use.prior, 'contradicted');
      assert.equal(coverage.labels[0].use.carried, true);
      use = { step: 2 * (j + 1), ...prediction };
      break;
    }
    if (!present || !remains || step.credited) break;
  }
  results.push({
    vacated: 2 * (index + 1),
    filled: 2 * (index + 2),
    site,
    old,
    width,
    ...(use ? { nextLoad: use } : {}),
    predictions,
    coverage,
    noMiddle: occluded.continuity,
  });
}
assert.deepEqual(
  results.map(({ predictions, coverage, noMiddle, ...r }) => r),
  historical.substitutions,
);
assert.equal(results.length, 6);
assert.equal(results.filter((t) => t.nextLoad && !t.nextLoad.oldFits && t.nextLoad.newFits).length, 3);
if (process.argv[2]) writeFileSync(verdict, JSON.stringify(results, null, 2) + '\n');
else assert.deepEqual(results, JSON.parse(readFileSync(verdict)));
console.log(
  'HANO',
  results.map((t) => [t.vacated, t.nextLoad?.step, t.coverage.labels[0]?.use?.operation]),
);
