import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { validReviewMatch, matchesReviewedFacts, findReviewedChoice, choiceClauseShapeSha256 } from '../scripts/sic-choice-rationale-review.mjs';
import { compileReviewRegistry } from '../scripts/build-sic-choice-rationale-registry.mjs';
import { editorialFixture } from './helpers/sic-editorial-review-fixture.mjs';

const review = { exact: { variants: [{ id: 'known-effect', reviewed: true,
  match: { all: [{ path: 'known', eq: true }, { path: 'route.length', gt: 0 }] },
  tests: [{ path: 'tests/fixture.test.ts', name: 'known and unknown effect' }], sourceFingerprints: [],
  actionReview: { sourceSha: 'reviewed-source', game: 'FIXTURE', level: 1, sequence: 3 } }] } };

test('an exact reviewed variant does not qualify an unknown-effect sibling or a name prefix', () => {
  assert.equal(findReviewedChoice({ criterion: 'exact', facts: { known: true, route: [1] } }, review)?.variant, 'known-effect');
  assert.equal(findReviewedChoice({ criterion: 'exact', facts: { known: false, route: [1] } }, review), null);
  assert.equal(findReviewedChoice({ criterion: 'exact', facts: { known: true, route: [] } }, review), null);
  assert.equal(findReviewedChoice({ criterion: 'exact.unreviewed', facts: { known: true, route: [1] } }, review), null);
  assert.equal(findReviewedChoice({ criterion: 'constructor', facts: { known: true, route: [1] } }, review), null);
});

test('a local test without a reviewed real action and stale source fingerprints remain gaps', () => {
  const choice = { criterion: 'exact', facts: { known: true, route: [1] } };
  const variant = review.exact.variants[0];
  for (const patch of [{ reviewed: false }, { actionReview: null }, { tests: [] },
    { sourceFingerprints: [{ path: 'src/sic/choice-rationale.ts', sha256: '0'.repeat(64) }] }]) {
    assert.equal(findReviewedChoice(choice, { exact: { variants: [{ ...variant, ...patch }] } }), null);
  }
});

test('malformed or unrecognized guards cannot become true through negation', () => {
  assert.equal(validReviewMatch({ not: { unsupported: true } }), false);
  assert.equal(matchesReviewedFacts({}, { not: { unsupported: true } }), false);
  assert.equal(validReviewMatch({ path: '__proto__.known', eq: true }), false);
  assert.equal(validReviewMatch({ path: 'known', eq: true, unreviewedFallback: true }), false);
  assert.equal(matchesReviewedFacts({}, { path: 'known', exists: false }), true);
  assert.equal(matchesReviewedFacts({ known: null }, { path: 'known', exists: false }), true);
  assert.equal(matchesReviewedFacts({ known: false }, { path: 'known', exists: true }), true);
  assert.equal(matchesReviewedFacts({ stage: 'measure', cost: 2 }, { all: [
    { path: 'stage', in: ['measure', 'test'] }, { path: 'cost', lte: 3 }] }), true);
});

test('a reviewed clause shape binds its logical branch while coordinates and counts stay parameters', () => {
  const clause = { kind: 'link', relation: 'so',
    lead: { kind: 'action', verb: 'require', subject: { kind: 'noun', head: 'transfer' },
      object: { kind: 'count', head: 'slot', count: 2 } },
    follow: { kind: 'action', verb: 'prepare', tense: 'may', object: { kind: 'site', row: 3, column: 4, unit: 'cell' } } };
  const variant = { ...review.exact.variants[0], clauseShapeSha256: choiceClauseShapeSha256(clause) };
  const registry = { exact: { variants: [variant] } };
  const choice = { criterion: 'exact', facts: { known: true, route: [1] }, clause };
  assert.ok(findReviewedChoice(choice, registry));
  const moved = structuredClone(choice); moved.clause.lead.object.count = 5; moved.clause.follow.object.row = 9;
  assert.ok(findReviewedChoice(moved, registry));
  for (const changed of [
    { ...clause, relation: 'and' },
    { ...clause, follow: { ...clause.follow, tense: 'past' } },
    { ...clause, lead: { ...clause.lead, negative: true } },
    { kind: 'sentences', clauses: [clause, clause.follow] }, undefined,
  ]) assert.equal(findReviewedChoice({ ...choice, clause: changed }, registry), null);
});

test('registry compilation never refreshes an old source review or silently accepts a missing catalogue', () => {
  const root = mkdtempSync(join(tmpdir(), 'sic-review-registry-'));
  try {
    mkdirSync(join(root, 'src/sic'), { recursive: true });
    mkdirSync(join(root, 'tests'), { recursive: true });
    mkdirSync(join(root, 'docs/diagnostics/sic-choice-rationale-109'), { recursive: true });
    const path = 'src/sic/fixture.ts', source = 'export const reviewed = true;\n';
    writeFileSync(join(root, path), source); writeFileSync(join(root, 'tests/fixture.test.ts'), '// counterexample fixture\n');
    const variant = structuredClone(review.exact.variants[0]); editorialFixture(root, variant);
    const catalogue = { schema: 'sic.choice-criteria-review.v1', sourceFingerprints: [{ path,
      sha256: createHash('sha256').update(source).digest('hex') }], entries: [{ criterion: 'exact',
      source: [path], reviewDocument: 'reviewed-fixture.md', tests: review.exact.variants[0].tests,
      variants: [variant] }] };
    const location = join(root, 'docs/diagnostics/sic-choice-rationale-109/review-root.json');
    writeFileSync(location, JSON.stringify(catalogue));
    const first = compileReviewRegistry(root);
    assert.equal(first.counts.reviewedVariants, 1);
    assert.deepEqual(first.catalogues.map(item => item.path), [
      'docs/diagnostics/sic-choice-rationale-109/review-root.json',
    ], 'the populated fixture catalogue is recognized');
    assert.deepEqual(first.missingCatalogues, [
      'review-architecture.json', 'review-audit.json', 'review-scope.json',
      'review-prepared-audit.json', 'review-recovery.json', 'review-scope-b.json',
      'review-ft09.json', 'review-spor.json', 'review-esct.json', 'review-architecture-b.json',
    ].map(name => 'docs/diagnostics/sic-choice-rationale-109/' + name),
    'each required but absent catalogue is reported by its path');
    assert.throws(() => compileReviewRegistry(root, { requireAll: true }), /All delegated review catalogues/);
    writeFileSync(join(root, path), 'export const changedAfterReview = true;\n');
    const stale = compileReviewRegistry(root);
    assert.equal(stale.counts.reviewedVariants, 0);
    assert.ok(stale.pending.exact[0].reasons.includes('reviewed_source_changed'));
    catalogue.entries[0].criterion = 'exact.*'; writeFileSync(location, JSON.stringify(catalogue));
    assert.throws(() => compileReviewRegistry(root), /exact criterion, no wildcard/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test('independent channels stay pending until explicitly reviewed on a frozen action', () => {
  const root = mkdtempSync(join(tmpdir(), 'sic-channel-registry-'));
  try {
    mkdirSync(join(root, 'src/sic'), { recursive: true });
    mkdirSync(join(root, 'tests'), { recursive: true });
    mkdirSync(join(root, 'docs/diagnostics/sic-choice-rationale-109'), { recursive: true });
    const path = 'src/sic/fixture.ts', source = 'export const reviewed = true;\n';
    writeFileSync(join(root, path), source);
    writeFileSync(join(root, 'tests/fixture.test.ts'), '// counterexample fixture\n');
    const variant = structuredClone(review.exact.variants[0]);
    const independent = { reviewed: false, sourceAndCounterexampleReviewed: true,
      clauseShapeSha256: 'a'.repeat(64), actionReview: { ...variant.actionReview }, tests: variant.tests };
    variant.expectedReview = structuredClone(independent);
    variant.resultReview = structuredClone(independent);
    editorialFixture(root, variant);
    const catalogue = { schema: 'sic.choice-criteria-review.v1', sourceFingerprints: [{ path,
      sha256: createHash('sha256').update(source).digest('hex') }], entries: [{ criterion: 'exact',
      source: [path], reviewDocument: 'reviewed-fixture.md', tests: variant.tests, variants: [variant] }] };
    const location = join(root, 'docs/diagnostics/sic-choice-rationale-109/review-root.json');
    const compile = () => { writeFileSync(location, JSON.stringify(catalogue)); return compileReviewRegistry(root); };
    assert.equal(compile().criteria.exact.variants[0].channels, undefined);
    variant.expectedReview.reviewed = true;
    let compiled = compile().criteria.exact.variants[0];
    assert.ok(compiled.channels.expectation);
    assert.equal(compiled.channels.result, undefined);
    variant.resultReview.reviewed = true;
    variant.resultReview.actionReview.sourceDirty = true;
    assert.equal(compile().criteria.exact.variants[0].channels.result, undefined);
    delete variant.resultReview.actionReview.sourceDirty;
    assert.ok(compile().criteria.exact.variants[0].channels.result);
    // A factually sound capture can retain an editorial defect in Why while its
    // prediction and observed return have independent exact positive reviews.
    variant.reviewed = false;
    const channelOnly = compile();
    assert.equal(channelOnly.counts.reviewedVariants, 0);
    assert.equal(channelOnly.counts.channelOnlyVariants, 1);
    compiled = channelOnly.criteria.exact.variants[0];
    assert.equal(compiled.reviewed, false);
    assert.equal(compiled.reasonReviewed, false);
    assert.ok(compiled.channels.expectation);
    assert.ok(compiled.channels.result);
    assert.ok(channelOnly.pending.exact[0].reasons.includes('variant_not_reviewed'));
    assert.equal(findReviewedChoice({ criterion: 'exact', facts: { known: true, route: [1] } }, channelOnly.criteria), null);
    variant.actionReview.sourceDirty = true;
    const dirty = compile();
    assert.equal(dirty.criteria.exact, undefined);
    assert.ok(dirty.pending.exact[0].reasons.includes('reviewed_action_source_not_frozen'));
  } finally { rmSync(root, { recursive: true, force: true }); }
});
