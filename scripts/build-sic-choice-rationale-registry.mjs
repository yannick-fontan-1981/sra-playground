/** Compile reviewed exact variants; this script never turns a pending review into an approval. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validReviewMatch, matchesReviewedFacts, choiceClauseShapeSha256 } from './sic-choice-rationale-review.mjs';
import { validateEditorialReview } from './sic-explanation-editorial-review.mjs';

const catalogueNames = ['review-root.json', 'review-architecture.json', 'review-audit.json', 'review-scope.json', 'review-prepared-audit.json', 'review-recovery.json', 'review-scope-b.json', 'review-ft09.json', 'review-spor.json', 'review-esct.json', 'review-architecture-b.json'];
const directory = 'docs/diagnostics/sic-choice-rationale-109';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const field = (path, op, value) => ({ path, [op]: value });
const all = (...parts) => ({ all: parts });
const absent = path => field(path, 'exists', false);
const present = path => field(path, 'exists', true);
const no = path => ({ not: field(path, 'eq', true) });

// The audit catalogue explicitly requested independent narrowing of its human-readable
// OR guards. Only the sampled branch below was actually read; siblings stay pending.
const independentlyNarrowedAudit = {
  'window-coverage.covering-configuration.v1/capacity_preparation': all(field('edit.field', 'eq', 'capacity'), present('edit.desired'), no('edit.reused')),
  'window-coverage.covering-configuration.v1/launch': absent('edit'),
  'legend-recolor.example-correspondence.v1/known_shell_or_pocket': all(field('relation', 'eq', 'shell'), present('pockets'), no('partialTopology'), field('selecting', 'eq', true)),
  'contrast-controls.observed-coupling-distance.v1/initial_or_distance_extreme': all(no('initial'), no('continuing'), field('distanceOrder', 'eq', 'farthest'), field('changedControls', 'gt', 0), field('changedIndicators', 'gt', 0)),
  'display-coupling.new-setting-or-measured-spacing.v1/novel_setting_or_acquired_spacing': all(present('spacing'), no('repeated'), no('coupled'), field('spacing.fromRight', 'eq', true)),
  'surface-copy.stroke-fit-and-control-information.v1/control_compared_models': all(field('phase', 'eq', 'control'), present('alternative'), no('agreed'), no('attachment'), field('variants', 'gt', 1)),
  'queued-placement.robust-clears-and-probe-order.v1/ambiguous_probe': all(field('phase', 'eq', 'probe'), field('ambiguity', 'gt', 1), field('eligibleProbes', 'eq', 1)),
  'preview-placement.disjoint-partition-and-measured-route.v1/selection_and_probe': all(field('phase', 'eq', 'select_piece_for_partition'), field('packing.unique', 'eq', true)),
  'seated-contact.contact-return-and-access-prerequisites.v1/shortest_or_entry': all(no('darkProbe'), no('probe'), absent('roomIntent'), no('seated'), no('entersFrame')),
  'glyph-editing.derived-target-and-measured-edit-route.v1/cycle_or_initial_control': all(absent('expected'), field('openCycle', 'eq', true), field('observedEdit', 'eq', true)),
  'material-assembly.retained-marks-and-compatible-delivery.v1/combination_replacement_orientation': all(field('strategy', 'eq', 'combine_compatible_material'), field('marked', 'eq', true), no('replacement')),
  'transport-contact.push-stance-and-joint-occupation.v1/stance_improvement_or_vacancy': all(no('onlyStart'), no('push'), field('nextPush', 'eq', true), present('stance'), no('learned')),
  'cavity-access.measured-stop-or-contrasting-control.v1/candidate_with_frontier': all(field('strategy', 'eq', 'compare_access_to_slot'), field('slots', 'gt', 0), present('frontier')),
  'reproduce-cue.pattern-evidence-and-route-prerequisites.v1/copy': all(field('kind', 'eq', 'reproduce'), field('variant', 'eq', 'plain'), no('visible'), no('learnedMotion')),
};
const independentlyPendingAudit = {
  'panel-matching.material-preconditions-and-reservations.v1/local_matching_edit': 'Read the revised material/dependency clause on B before accepting the matching-material-only sentence.',
  'band-alignment.measured-transfer-and-passage-thresholds.v1/door_or_nonzero_change': 'The sampled transfer improves mismatch; a guard accepting every projected transfer would also admit unchanged mismatch. Retain a precise mismatch-branch guard before qualification.',
};
const normalizeSource = source => normalize(typeof source === 'string' ? source : source?.path ?? '').replaceAll('\\', '/');
function sourcePaths(entry) {
  const paths = (Array.isArray(entry.source) ? entry.source : [entry.source]).filter(Boolean).map(normalizeSource);
  if (entry.constructor && typeof entry.constructor === 'object' && entry.constructor.path) paths.push(normalizeSource(entry.constructor));
  return [...new Set(paths)].filter(path => /^(src|scripts)\//.test(path) && !path.includes('..'));
}
function normalizedTests(entry, variant) {
  const base = Array.isArray(entry.tests) ? entry.tests : [];
  const requested = Array.isArray(variant.tests) && variant.tests.length ? variant.tests : base;
  return requested.flatMap(test => {
    const value = typeof test === 'string' ? base.find(candidate => (candidate.name ?? candidate.testName) === test) : test;
    return value?.path && (value.name ?? value.testName) ? [{ path: value.path, name: value.name ?? value.testName }] : [];
  });
}
export function compileReviewRegistry(root, { requireAll = false, actionExamples } = {}) {
  const criteria = {}, pending = {}, catalogues = [], missingCatalogues = [], diagnostics = [];
  const editorialDocuments = new Map();
  const postpone = (criterion, record) => { (pending[criterion] ??= []).push(record); };
  for (const filename of catalogueNames) {
    const catalogue = `${directory}/${filename}`, path = join(root, catalogue);
    if (!existsSync(path)) { missingCatalogues.push(catalogue); continue; }
    const bytes = readFileSync(path), data = JSON.parse(bytes);
    assert.equal(data.schema, 'sic.choice-criteria-review.v1', `${catalogue}: explicit review schema`);
    assert.ok(Array.isArray(data.entries), `${catalogue}: explicit entries`);
    const reviewedHashes = new Map([...(data.sourceFingerprints ?? []), ...(data.sourceFiles ?? [])]
      .map(source => [normalizeSource(source), source.sha256]));
    catalogues.push({ path: catalogue, sha256: digest(bytes), entries: data.entries.length });
    const localNames = new Set();
    for (const entry of data.entries) {
      assert.ok(typeof entry.criterion === 'string' && /^[a-zA-Z0-9_.-]+$/.test(entry.criterion)
        && !['__proto__', 'constructor', 'prototype'].includes(entry.criterion), `${catalogue}: exact criterion, no wildcard`);
      assert.ok(!localNames.has(entry.criterion), `${catalogue}: duplicate criterion ${entry.criterion}`); localNames.add(entry.criterion);
      const paths = sourcePaths(entry);
      for (const [index, variant] of (entry.variants ?? []).entries()) {
        const id = variant.id ?? `variant-${index + 1}`, key = `${entry.criterion}/${id}`;
        let match = variant.match;
        const reasons = [];
        if (variant.sourceAndCounterexampleReviewed === false) reasons.push('counterexample_not_reviewed');
        if (!variant.actionReview?.sourceSha || !variant.actionReview?.game || !Number.isSafeInteger(variant.actionReview?.sequence)) reasons.push('real_action_not_reviewed');
        if (variant.actionReview?.sourceDirty === true) reasons.push('reviewed_action_source_not_frozen');
        if (filename === 'review-audit.json') {
          if (independentlyNarrowedAudit[key]) match = independentlyNarrowedAudit[key];
          else if (variant.reviewed) reasons.push(independentlyPendingAudit[key] ?? 'independent_variant_guard_pending');
        }
        if (!validReviewMatch(match)) reasons.push('exact_variant_guard_missing_or_invalid');
        if (variant.clauseShapeSha256 !== undefined && !/^[0-9a-f]{64}$/.test(variant.clauseShapeSha256)) reasons.push('invalid_reviewed_clause_shape');
        const tests = normalizedTests(entry, variant);
        if (!tests.length || tests.some(test => !existsSync(join(root, test.path)))) reasons.push('counterexample_test_missing');
        if (!paths.length || paths.some(source => !existsSync(join(root, source)))) reasons.push('source_file_missing');
        if (paths.some(source => !reviewedHashes.has(source))) reasons.push('reviewed_source_fingerprint_missing');
        if (paths.some(source => existsSync(join(root, source)) && reviewedHashes.has(source)
          && digest(readFileSync(join(root, source))) !== reviewedHashes.get(source))) reasons.push('reviewed_source_changed');
        if (!entry.reviewDocument) reasons.push('review_document_missing');
        if (actionExamples && variant.actionReview && !reasons.includes('real_action_not_reviewed')) {
          const action = actionExamples[entry.criterion]?.find(row => row.game === variant.actionReview.game
            && row.level === variant.actionReview.level && (row.action ?? row.sequence) === variant.actionReview.sequence);
          if (!action) reasons.push('reviewed_action_not_found_in_retained_examples');
          else if (validReviewMatch(match) && !matchesReviewedFacts(action.choice?.facts, match)) reasons.push('review_guard_does_not_match_its_actual_example');
          if (action && variant.clauseShapeSha256 && choiceClauseShapeSha256(action.choice?.clause) !== variant.clauseShapeSha256)
            reasons.push('reviewed_clause_shape_does_not_match_its_actual_example');
          if (action?.sourceSha && action.sourceSha !== variant.actionReview.sourceSha)
            reasons.push('reviewed_action_source_does_not_match_retained_example');
        }
        const editorial = validateEditorialReview(root, variant.editorialReview, 'reason',
          variant.actionReview, variant.clauseShapeSha256, editorialDocuments);
        const reasonProblems = [...reasons, ...(variant.reviewed === true ? [] : ['variant_not_reviewed']), ...editorial.reasons];
        const reasonReviewed = reasonProblems.length === 0;
        if (!reasonReviewed) {
          postpone(entry.criterion, { catalogue, id, when: variant.when, match: match ?? null,
            reasons: reasonProblems, remainingReview: variant.remainingReview ?? variant.pending ?? null });
        }
        // Source identity, actual capture and the exact factual branch remain common
        // gates. A rejected Why sentence does not reject an independently read Check
        // or Observed sentence, and those channels never approve Why in return.
        if (reasons.length) continue;
        const channels = {};
        for (const [field, review] of Object.entries({ expectation: variant.expectedReview, result: variant.resultReview })) {
          if (!review) continue;
          const fieldTests = normalizedTests(entry, review);
          if (review.reviewed !== true || review.actionReview?.sourceDirty === true
            || !/^[0-9a-f]{64}$/.test(review.clauseShapeSha256 ?? '') || !review.actionReview?.sourceSha
            || !review.actionReview?.game || !Number.isSafeInteger(review.actionReview?.sequence)
            || !fieldTests.length || fieldTests.some(test => !existsSync(join(root, test.path)))
            || review.sourceAndCounterexampleReviewed !== true) {
            diagnostics.push({ criterion: entry.criterion, id, field, note: 'Independent field review incomplete; legacy wording retained.' });
            continue;
          }
          const fieldEditorial = validateEditorialReview(root, review.editorialReview, field,
            review.actionReview, review.clauseShapeSha256, editorialDocuments);
          if (fieldEditorial.reasons.length) {
            diagnostics.push({ criterion: entry.criterion, id, field, reasons: fieldEditorial.reasons,
              note: 'Independent human clarity comparison incomplete; legacy wording retained.' });
            continue;
          }
          channels[field] = { clauseShapeSha256: review.clauseShapeSha256, actionReview: review.actionReview,
            tests: fieldTests, editorialReview: fieldEditorial.attestation };
        }
        if (!reasonReviewed && !Object.keys(channels).length) continue;
        const record = { id, catalogue, reviewed: reasonReviewed, reasonReviewed, match, tests, reviewDocument: entry.reviewDocument,
          ...(Object.keys(channels).length ? { channels } : {}),
          decisivePremise: entry.decisivePremise, epistemicStatus: variant.epistemicStatus ?? entry.epistemicStatus,
          sourceFingerprints: paths.map(source => ({ path: source, sha256: reviewedHashes.get(source) })),
          ...(variant.clauseShapeSha256 ? { clauseShapeSha256: variant.clauseShapeSha256 } : {}),
          actionReview: variant.actionReview, ...(reasonReviewed ? { editorialReview: editorial.attestation } : {}) };
        (criteria[entry.criterion] ??= { variants: [] }).variants.push(record);
      }
    }
  }
  if (requireAll) assert.deepEqual(missingCatalogues, [], 'All delegated review catalogues must be present before freezing the campaign');
  for (const [criterion, entry] of Object.entries(criteria)) {
    const sources = new Set(entry.variants.map(variant => variant.catalogue));
    if (sources.size > 1) diagnostics.push({ criterion, catalogues: [...sources], note: 'Independent exact variants retained; no union of their fact guards.' });
  }
  return { schema: 'sic.choice-reviewed-registry.v1', editorialStandard: 'human-causal-clarity-v1', catalogues, missingCatalogues, diagnostics,
    counts: { reviewedCriteria: Object.values(criteria).filter(entry => entry.variants.some(variant => variant.reasonReviewed)).length,
      reviewedVariants: Object.values(criteria).reduce((sum, entry) => sum + entry.variants.filter(variant => variant.reasonReviewed).length, 0),
      channelOnlyVariants: Object.values(criteria).reduce((sum, entry) => sum + entry.variants.filter(variant => !variant.reasonReviewed).length, 0),
      independentlyReviewedChannels: Object.fromEntries(['expectation', 'result'].map(channel => [channel,
        Object.values(criteria).reduce((sum, entry) => sum + entry.variants.filter(variant => variant.channels?.[channel]).length, 0)])),
      pendingCriteria: Object.keys(pending).length, pendingVariants: Object.values(pending).reduce((sum, variants) => sum + variants.length, 0) },
    criteria, pending };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
  const examplesArg = process.argv.find(arg => arg.startsWith('--examples='));
  const actionExamples = examplesArg ? JSON.parse(readFileSync(examplesArg.slice('--examples='.length), 'utf8')) : undefined;
  const registry = compileReviewRegistry(root, { requireAll: process.argv.includes('--require-all'), actionExamples });
  writeFileSync(join(root, 'scripts/sic-choice-rationale-reviewed.json'), JSON.stringify(registry, null, 2) + '\n');
  // Built from current source hashes; stale source reviews never reach the UI.
  const browser = { schema: 'sic.choice-browser-review.v1', criteria: Object.fromEntries(Object.entries(registry.criteria)
    .map(([criterion, entry]) => [criterion, { variants: entry.variants.map(variant => ({ id: variant.id, match: variant.match,
      reasonReviewed: variant.reasonReviewed,
      ...(variant.clauseShapeSha256 ? { clauseShapeSha256: variant.clauseShapeSha256 } : {}),
      ...(variant.channels ? { channels: variant.channels } : {}),
      actionReview: variant.actionReview, editorialReview: variant.editorialReview,
      reviewDocument: variant.reviewDocument })) }])) };
  writeFileSync(join(root, 'src/sic/choice-rationale-reviewed.json'), JSON.stringify(browser) + '\n');
  console.log(JSON.stringify({ counts: registry.counts, missingCatalogues: registry.missingCatalogues, diagnostics: registry.diagnostics }, null, 2));
}
