// Reuse the S26 browser harness with the unabridged native timeline.
// Only the reviewed Why fields and a nearby unapproved Why are opened.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { readAuditJournal } from './sic-choice-rationale-audit.mjs';
import { measurementStream } from './sic-measured-observation.mjs';
import { evidenceOf, levelView, variants } from './build-sic-exact-field-reviews.mjs';
import { ordinaryPresentation } from '../src/sic/decision-reading.ts';

const [mode, input, view] = process.argv.slice(2);
const read = path => JSON.parse(readFileSync(path));
const write = (name, object) => writeFileSync(join(view, name), JSON.stringify(object));
const sha = value => createHash('sha256').update(value).digest('hex');
const game = 'ELAS', witness = 53, sourceSha = process.env.S26_RETAINED;
const { reviews } = read('docs/diagnostics/sic-clarity-lot-3/bindings-27.json');
const approved = new Map(reviews.map(r => [r.action, r]));
assert.ok(approved.size && approved.size === reviews.length && !approved.has(witness));

if (mode === 'prepare') {
  const measure = measurementStream(), known = new Set(), numbers = new Map(), returns = new Map();
  const timeline = new Map(), cases = [], controls = {};
  let palette;
  for (const { event: row, error } of readAuditJournal(join(input, 'native.jsonl.audit.jsonl'))) {
    assert.ok(!error);
    if (row.kind !== 'action') continue;
    const { sequence, level } = row;
    assert.equal(row.sourceSha, sourceSha);
    assert.equal(row.game, game);
    assert.equal(sequence, numbers.size + 1);
    const step = measure(row);
    numbers.set(sequence, level);
    evidenceOf(step, known, numbers);
    if (!timeline.has(level)) timeline.set(level, []);
    timeline.get(level).push(step);
    palette ??= row.publicBefore.palette;
    assert.deepEqual(row.publicBefore.palette, palette);
    const review = approved.get(sequence);
    if (review || sequence === witness) {
      const expected = {};
      for (const field of ['reason', 'expectation', 'result']) {
        const choices = variants(step, game, palette, known, field).map(o => ordinaryPresentation(o, step.reading));
        expected[field] = choices.find(c => c.status === 'composed_qualified') ?? choices[0];
      }
      if (review) {
        assert.equal(review.level, level);
        assert.equal(expected.reason.status, 'composed_qualified');
        assert.equal(expected.reason.variant, 'exact-' + review.signature);
        assert.equal(expected.reason.text, review.text);
      } else {
        assert.equal(expected.reason.status, 'prewritten');
        assert.equal(expected.reason.text, step.rationale);
      }
      const ref = step.choice.facts.controlRef;
      const key = step.evidence.find(e => e.primary && e.observationRef === ref);
      assert.ok(key?.action > 0 && key.action < sequence && returns.get(key.action) === ref);
      assert.equal(numbers.get(key.action), key.level);
      controls[sequence] = { target: key.action, targetLevel: key.level };
      assert.deepEqual(step.decisionBoard.rows, row.publicBefore.frame);
      assert.ok(step.proof.before?.length && step.proof.after?.length);
      cases.push({ game, sequence, level, step, expected });
    }
    returns.set(sequence, step.reasoning?.evidenceRef);
  }
  assert.equal(numbers.size, 268);
  assert.equal(cases.length, reviews.length + 1);
  const levels = [...timeline].map(([level, steps]) => levelView(level, steps));
  assert.equal(levels.length, 6);
  mkdirSync(join(view, 'field-review-viewer'), { recursive: true });
  writeFileSync(join(view, 'field-review-viewer/ELAS.json.gz'), gzipSync(JSON.stringify({ game, sourceSha, palette, levels })));
  copyFileSync('src/sic/exact-field-reviews.json', join(view, 'field-reviews.json'));
  write('field-review-viewer.json', { sourceSha, cases });
  write('expected-slice.json', cases.map(c => game + '-' + c.sequence));
  write('controls.json', controls);
} else {
  assert.equal(mode, 'verify');
  const report = read(join(input, 'viewer.json')), controls = read(join(view, 'controls.json'));
  assert.ok(report.verified && !report.errors.length);
  assert.equal(report.git, process.env.GITHUB_SHA);
  assert.equal(report.sourceSha, sourceSha);
  assert.deepEqual(report.cases.map(c => c.game + '-' + c.action), read(join(view, 'expected-slice.json')));
  assert.equal(report.cases.length, reviews.length + 1);
  for (const { action, fields, links, images } of report.cases) {
    assert.equal(images, 3);
    const { target, targetLevel } = controls[action];
    assert.ok(links.some(link => link.target === target && link.targetLevel === targetLevel), 'Missing control proof at ' + action);
    if (action === witness) {
      assert.equal(fields.reason.status, 'prewritten');
      assert.equal(fields.reason.color, 'rgb(232, 149, 56)');
    } else {
      assert.equal(fields.reason.status, 'composed_qualified');
      assert.equal(fields.reason.color, 'rgb(227, 225, 223)');
      assert.equal(fields.reason.textSha256, sha(approved.get(action).text));
    }
  }
  console.log('S27 ELAS', { reviewed: reviews.length, witness, fields: report.fields, images: report.images, links: report.links });
}
