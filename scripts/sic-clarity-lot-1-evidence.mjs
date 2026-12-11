/** Lot-1 targeted receipts and pending editorial evidence; no admission or rating changes.
 * node scripts/sic-clarity-lot-1-evidence.mjs prepare MANIFEST.json
 * node scripts/sic-clarity-lot-1-evidence.mjs verify-code MANIFEST.json OUTPUT
 * node scripts/sic-clarity-lot-1-evidence.mjs replay MANIFEST.json OUTPUT
 * node scripts/sic-clarity-lot-1-evidence.mjs extract MANIFEST.json RESULT.jsonl OUTPUT
 * Outputs must be outside the checkout so the replay can retain checkoutDirty=false.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { indexedArtifactLines } from './sic-choice-rationale-campaign-extract.mjs';
import { artifactDigest } from './sic-choice-rationale-artifact.mjs';
import { frozenSourceFingerprint, verifyMeasuredSource } from './sic-frozen-source-identity.mjs';
import { historicalReplayReferences, replayCampaignBudgets } from './sic-replay-budgets.mjs';
import { choiceClauseShapeSha256 } from './sic-choice-rationale-review.mjs';
import { Lot1OperationLedger, captureLot1Recovery } from './sic-clarity-lot-1-recovery.mjs';
import { captureChoiceRationale, choiceReasonClause } from '../src/sic/choice-rationale.ts';
import { maskedPiecesChoice } from '../src/sic/choice-masked-pieces-rationale.ts';
import { animationContactChoiceRationale, regulatedContactRationaleFromFacts } from '../src/sic/choice-animation-contact-rationale.ts';
import { surfaceCopyChoice } from '../src/sic/choice-surface-copy-rationale.ts';
import { surfaceChoiceRationale } from '../src/sic/choice-route-rationales.ts';
import { pullCircuitChoiceFromFacts } from '../src/sic/choice-pull-circuit-rationale.ts';
import { boundExchangeChoiceFromFacts } from '../src/sic/choice-bound-exchange-rationale.ts';
import { branchAlignmentChoice, cavityAccessChoice } from '../src/sic/choice-motion-rationales.ts';
import { lightRouteChoice } from '../src/sic/choice-spatial-rationales.ts';
import { survivalChoiceRationale } from '../src/sic/choice-progress-rationales.ts';
import { legendRecolorRegionChoice } from '../src/sic/choice-legend-recolor-rationale.ts';
import { nestedPassageRouteChoice } from '../src/sic/choice-nested-passage-rationale.ts';
import { replayChoiceRationale } from '../src/sic/choice-replay-rationale.ts';
import { facetGrowthRationale } from '../src/sic/choice-facet-growth-rationale.ts';
import { inventoryAccessChoice } from '../src/sic/choice-inventory-access-rationale.ts';
import { slotTransferRationale } from '../src/sic/choice-slot-transfer-rationale.ts';
import { seatedAccessChoice } from '../src/sic/choice-seated-contact-rationale.ts';
import { prefixQuotaRationale } from '../src/sic/choice-prefix-quota-rationale.ts';
import { connectedMaterialChoice } from '../src/sic/choice-connected-material-rationale.ts';
import { resolutionSentence, resultClauses } from '../src/sic/resolution-language-en.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const requestPath = process.env.SIC_RECAPTURE === '1' ? 'docs/diagnostics/sic-clarity-lot-1/campaign-6/replay-request.json'
  : process.env.SERIES ? 'docs/diagnostics/sic-clarity-lot-1/campaign-2/series.json'
  : 'docs/diagnostics/sic-clarity-lot-1/replay-request.json';
const baselineDirectory = 'docs/diagnostics/sic-choice-rationale-109/candidate-f-native-receipts';
const allowed = new Set(['KLOT','GORI','REGN','CD82','DC22','ETAG','EVAS','FITE','FUIT','G50T','GIGO','HOLE','ISOS','KEYD','SB26','SP80','SS03','SS04','SWCH','THER','TU93']);
const channels = ['reason', 'expectation', 'result'];
const sourcePaths = ['src/sic/recheck-directional-controls.ts', 'src/sic/choice-input-rationale.ts', 'src/sic/observed-command-frontier.ts',
  'src/sic/move-masked-pieces.ts', 'src/sic/choice-masked-pieces-rationale.ts',
  'src/sic/animation-contact.ts', 'src/sic/choice-animation-contact-rationale.ts',
  'src/sic/surface-copy.ts', 'src/sic/choice-surface-copy-rationale.ts',
  'src/sic/switched-surface.ts', 'src/sic/observed-surfaces.ts', 'src/sic/choice-route-rationales.ts',
  'src/sic/cavity-access.ts', 'src/sic/temporal-cavity.ts', 'src/sic/choice-motion-rationales.ts',
  'src/sic/choice-input-rationale.ts', 'src/sic/observed-command-frontier.ts',
  'src/sic/lit-route.ts', 'src/sic/choice-spatial-rationales.ts',
  'src/sic/observed-survival.ts', 'src/sic/choice-progress-rationales.ts',
  'src/sic/legend-recolor.ts', 'src/sic/choice-legend-recolor-rationale.ts',
  'src/sic/nested-passage.ts', 'src/sic/choice-nested-passage-rationale.ts',
  'src/sic/replay-access.ts', 'src/sic/choice-replay-rationale.ts',
  'src/sic/facet-growth.ts', 'src/sic/choice-facet-growth-rationale.ts',
  'src/sic/inventory-access.ts', 'src/sic/choice-inventory-access-rationale.ts',
  'src/sic/slot-transfer.ts', 'src/sic/choice-slot-transfer-rationale.ts',
  'src/sic/seated-contact.ts', 'src/sic/choice-seated-contact-rationale.ts',
  'src/sic/observed-prefix-quotas.ts', 'src/sic/choice-prefix-quota-rationale.ts',
  'src/sic/material-route.ts', 'src/sic/choice-connected-material-rationale.ts',
  'src/sic/branch-alignment.ts', 'src/sic/choice-branch-alignment-rationale.ts',
  'src/sic/choice-transport-rationales.ts', 'src/sic/pull-circuit-explanation.ts',
  'src/sic/choice-pull-circuit-rationale.ts', 'src/sic/observed-exchange.ts',
  'src/sic/choice-bound-exchange-rationale.ts',
  'src/sic/choice-rationale.ts', 'src/sic/reasoning-english.ts', 'src/sic/resolution-language-en.ts',
  'src/sic/choice-prepared-rationale.ts', 'src/sic/choice-panel-rationales.ts', 'src/sic/tracked-choice.ts',
  'src/sic/tracked-return.ts', 'src/sic/located-piece-return.ts', 'src/sic/inventory-slot-return.ts', 'src/sic/verified-step-return.ts',
  'src/sic/choice-material-step.ts', 'src/sic/choice-surface-crossing.ts', 'src/sic/measure-choice-return.ts', 'src/sic/resolution-summary.ts', 'src/sic/directional-return.ts',
  ...['index','branch-return','pull-return','exchange-return','contact-return','quota-return','encounter-return']
    .map(name => 'src/sic/physical-returns/' + name + '.ts'),
  'src/sic/resolution-reasoning.ts', 'src/sic/native-resolution.ts', 'src/sic/recovery-return.ts',
  'scripts/sic-clarity-lot-1-recovery.mjs', 'scripts/sic-clarity-lot-1-evidence.mjs'];
const initialAnimationCriteria = new Set(['animation_contact.observe_transient_motion',
  'animation_contact.refine_transient_path', 'animation_contact.test_transient_contact']);
const exactFamilyComposers = new Map([
  ['branch-alignment.flow-geometry-and-placement-access.v1', branchAlignmentChoice],
  ['masked-pieces.route-vacancy-and-control-test.v1', maskedPiecesChoice],
  ['surface-copy.stroke-fit-and-control-information.v1', surfaceCopyChoice],
  ['cavity-access.measured-stop-or-contrasting-control.v1', cavityAccessChoice],
  ['lit-route.exposure-ranking-and-measured-phase.v1', lightRouteChoice],
  ['legend-recolor.example-correspondence.v1', legendRecolorRegionChoice],
  ['nested-passage.opening-connection-and-room-clearance.v1', nestedPassageRouteChoice],
  ['inventory-access.object-match-slot-and-reserve.v1', inventoryAccessChoice],
  ['seated-contact.contact-return-and-access-prerequisites.v1', seatedAccessChoice],
  ['material-route.connected-floor-and-timed-clearance.v1', connectedMaterialChoice],
]);
// Exchange trials use the same prefix but do not carry a bound door model.
export function familyComposer(criterion, facts) {
  if (criterion?.startsWith('circuit.')) return pullCircuitChoiceFromFacts;
  if (criterion?.startsWith('exchange.') && facts?.doors && facts?.exit) return boundExchangeChoiceFromFacts;
  return exactFamilyComposers.get(criterion)
  ?? (criterion?.startsWith('animation_contact.') ? initialAnimationCriteria.has(criterion)
    ? animationContactChoiceRationale : regulatedContactRationaleFromFacts
    : criterion?.startsWith('surfaces.') ? surfaceChoiceRationale
      : criterion?.startsWith('survival.') ? survivalChoiceRationale
        : criterion?.startsWith('replay.') ? replayChoiceRationale
          : criterion?.startsWith('facets.') ? facetGrowthRationale
            : criterion?.startsWith('slots.') ? slotTransferRationale
              : criterion?.startsWith('quotas.') ? prefixQuotaRationale : undefined);
}
const canonical = value => value === null || typeof value !== 'object' ? value : Array.isArray(value)
  ? value.map(canonical) : Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
const hash = value => createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value)
  ? value : JSON.stringify(canonical(value ?? null))).digest('hex');
const same = (a, b, label) => assert.equal(hash(a), hash(b), label);
const json = path => JSON.parse(readFileSync(path, 'utf8'));
const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const nonempty = value => typeof value === 'string' && value.trim().length > 0;
function salientFacts(facts) {
  if (!facts || typeof facts !== 'object') return facts ?? null;
  const wanted = new Set(['kind','phase','action','command','count','stepIndex','models','movingIndex','targetIndex',
    'isTarget','from','to','vacated','dependency','remainingMoves','finalFit','meter','projected','adjustment',
    'priorTrial','attempted','unconfirmedAim','source','peer','target','aim','invitationPair','tried',
    'measuredFrameCount','impact','expectedSign','avoidedPortals','comparison','depth','previousChange',
    'experiment','requires','point','at','factors','selected','current','expected','predictions','goal',
    'referenceBox','workBox','swatchBox','attachmentBox','tracked','openings','frontier','probe','probeChoice',
    'origin','actor','rivals','ranked','exposedSites','failedSites']);
  const selected = {}, omittedKeys = [];
  for (const [key, value] of Object.entries(facts)) {
    if (value === null || ['number','string','boolean'].includes(typeof value) || wanted.has(key)) {
      const encoded = JSON.stringify(value);
      selected[key] = encoded && encoded.length > 3000
        ? { retainedInFullSourceProof: true, ...(Array.isArray(value) ? { entries: value.length } : {}) } : value;
    } else omittedKeys.push(key);
  }
  return { ...selected, omittedKeys };
}
const write = (path, value) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, JSON.stringify(value, null, 2) + '\n'); };
const gzipJson = (path, value) => writeFileSync(path, gzipSync(JSON.stringify(value) + '\n', { level: 9 }));
const outside = path => {
  const p = resolve(path), rel = relative(root, p);
  assert.ok(rel.startsWith('..') || isAbsolute(rel), 'Evidence output must remain outside the frozen checkout');
  return p;
};
const clean = () => assert.equal(git(['status', '--porcelain']), '', 'Use a clean frozen checkout; put evidence outside it');
const baselinePath = code => join(root, baselineDirectory, code + '.json');
function verifySource(manifest) {
  assert.equal(git(['rev-parse', 'HEAD']), manifest.sourceSha, 'Frozen source SHA');
  same(frozenSourceFingerprint(manifest.sourceSha, root), manifest.frozenSource, 'Frozen source inventory');
  clean();
}
function prepare(output) {
  clean();
  const file = json(join(root, requestPath));
  const request = process.env.SERIES ? { ...file, games: file.groups[process.env.SERIES] } : file;
  assert.equal(request.schema, 'sic.clarity-lot-1-request.v1');
  assert.equal(request.branch, 'codex/sic-clarity-lot-1');
  assert.equal(request.baseSha, '966661d1a2537918c5bb9be20f980efafdabd2ef');
  assert.equal(request.baselineSha, '4f9d2632957dfafcb9752a870435ca91d6ac4bc4');
  assert.ok(Array.isArray(request.games) && request.games.length > 0 && request.games.length <= 6);
  assert.equal(new Set(request.games).size, request.games.length);
  assert.ok(request.games.every(code => allowed.has(code)));
  assert.ok(request.unitTests?.length && request.unitTests.every(path => /^tests\/[a-z0-9-]+\.test\.(ts|mjs)$/.test(path) && existsSync(join(root, path))));
  const sourceSha = git(['rev-parse', 'HEAD']);
  if (process.env.GITHUB_SHA) assert.equal(sourceSha, process.env.GITHUB_SHA);
  const reference = readFileSync(join(root, request.references.path));
  assert.equal(hash(reference), request.references.sha256, 'Frozen F additional references');
  const historical = historicalReplayReferences(json(join(root, 'docs/architecture/sic-v8-level6-campaign-7bb9f152.json')));
  const supplied = JSON.parse(reference);
  const baselines = request.games.map(code => {
    const bytes = readFileSync(baselinePath(code)), receipt = JSON.parse(bytes);
    assert.equal(receipt.sourceSha, request.baselineSha); assert.equal(receipt.startLevel, 1);
    assert.equal(receipt.parallelWorkers, 1); assert.equal(receipt.reason, 'target_levels_completed');
    same(replayCampaignBudgets(code, receipt.target, historical, supplied), receipt.levelStats.map(row => row.budget), code + ': original F budgets');
    return { code, path: baselineDirectory + '/' + code + '.json', sha256: hash(bytes),
      levels: receipt.levels, actions: receipt.actions, trace: receipt.trace,
      eventTrace: receipt.eventTrace, recoveries: receipt.recoveries, operations: receipt.rationaleAudit.operations,
      levelStats: receipt.levelStats.map(({ level, actions, prefixHash, budget }) => ({ level, actions, prefixHash, budget })) };
  });
  const manifest = { schema: 'sic.clarity-lot-1-manifest.v1', sourceSha,
    sourcePolicy: 'Exact pushed commit measured before and after; one worker and serial games from L1',
    sourceDirty: false, checkoutDirty: false, request, requestSha256: hash(readFileSync(join(root, requestPath))),
    frozenSource: frozenSourceFingerprint(sourceSha, root), baselines, preparedAt: new Date().toISOString() };
  write(outside(output), manifest);
  return manifest;
}
function verifyCode(manifest, output) {
  verifySource(manifest); output = outside(output); mkdirSync(output, { recursive: true });
  const results = [];
  for (const [name, command, args] of [
    ['targeted-tests', process.execPath, ['--test', ...manifest.request.unitTests]],
    ['typecheck', process.execPath, ['--max-old-space-size=3072', 'node_modules/typescript/bin/tsc', '--noEmit']],
  ]) {
    const log = openSync(join(output, name + '.log'), 'w'); let result;
    try { result = spawnSync(command, args, { cwd: root, stdio: ['ignore', log, log] }); }
    finally { closeSync(log); }
    results.push({ name, exitCode: result.status, signal: result.signal, error: result.error ? String(result.error) : null });
  }
  verifySource(manifest); write(join(output, 'code-validation.json'), { sourceSha: manifest.sourceSha, results });
  console.log('LOT1_CODE_VALIDATION ' + JSON.stringify({ sourceSha: manifest.sourceSha, results }));
  for (const item of results.filter(item => item.exitCode !== 0)) {
    const bytes = readFileSync(join(output, item.name + '.log'));
    console.log('LOT1_FAILED_LOG_BEGIN ' + item.name);
    console.log(bytes.subarray(Math.max(0, bytes.length - 48 * 1024)).toString('utf8'));
    console.log('LOT1_FAILED_LOG_END ' + item.name);
  }
  assert.ok(results.every(result => result.exitCode === 0), 'Targeted tests or typecheck failed; see retained logs');
}
async function extract(manifest, resultPath, output) {
  verifySource(manifest); output = outside(output); mkdirSync(output, { recursive: true });
  const results = readFileSync(resultPath, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse);
  assert.equal(results.length, manifest.request.games.length, 'Exactly one result per requested game');
  same(results.map(row => row.code), manifest.request.games, 'Serial result order');
  const files = {};
  for (const suffix of ['', '.audit.jsonl', '.audit-events.jsonl']) files[basename(resultPath) + suffix] = await artifactDigest(resultPath + suffix);
  const detailMember = basename(resultPath) + '.audit.jsonl', eventMember = basename(resultPath) + '.audit-events.jsonl';
  const location = (member, record) => ({ member, offset: record.offset, bytes: record.bytes, sha256: record.sha256 });
  const raw = new Map(), details = new Map(manifest.request.games.map(code => [code, []]));
  const recoveryDetails = new Map(manifest.request.games.map(code => [code, []]));
  const ledgers = new Map(manifest.request.games.map(code => [code, new Lot1OperationLedger(code, manifest.sourceSha)]));
  const choiceOf = row => row.decision?.resolutionEvidence?.choice ?? row.decision?.choice ?? row.choice ?? null;
  for await (const record of indexedArtifactLines(resultPath + '.audit-events.jsonl', files[eventMember])) {
    const row = record.row, code = row.game ?? row.code;
    if (!['executed', 'acquired', 'recovery', 'stop'].includes(row.kind)) continue;
    assert.ok(details.has(code)); assert.equal(row.sourceSha, manifest.sourceSha);
    ledgers.get(code).accept(row, location(eventMember, record));
    const key = code + ':' + row.sequence;
    if (row.kind === 'executed') {
      assert.equal(raw.has(key), false, key + ': unique execution');
      raw.set(key, { choice: choiceOf(row), command: row.command, before: row.before, after: row.after,
        knownEvidence: row.knownEvidence ?? [], locations: { executed: location(eventMember, record) } });
    } else if (row.kind === 'acquired') {
      assert.ok(raw.has(key), key + ': acquisition follows execution');
      assert.equal(raw.get(key).receipt, undefined, key + ': unique acquisition');
      raw.get(key).receipt = row.receipt; raw.get(key).locations.acquired = location(eventMember, record);
    }
  }
  for await (const record of indexedArtifactLines(resultPath + '.audit.jsonl', files[detailMember])) {
    const row = record.row, code = row.game ?? row.code;
    if (!['action', 'recovery'].includes(row.kind)) continue;
    assert.ok(details.has(code)); assert.equal(row.sourceSha, manifest.sourceSha);
    (row.kind === 'action' ? details : recoveryDetails).get(code).push({ row, location: location(detailMember, record) });
  }
  const sourceFingerprints = sourcePaths.map(path => {
    const frozen = execFileSync('git', ['show', manifest.sourceSha + ':' + path], { cwd: root });
    assert.equal(hash(readFileSync(join(root, path))), hash(frozen), path + ': exact frozen interpreter');
    return { path, sha256: hash(frozen) };
  });
  const routeReport = [], viewerManifest = [], readingReports = [];
  mkdirSync(join(output, 'viewer'), { recursive: true });
  for (const result of results) {
    const code = result.code, old = manifest.baselines.find(item => item.code === code);
    verifyMeasuredSource(result, manifest.frozenSource);
    assert.equal(result.checkoutDirty, false); assert.equal(result.startLevel, 1);
    assert.equal(result.parallelWorkers, 1); assert.equal(result.mode, 'sic');
    const ledger = ledgers.get(code), operations = ledger.verify(result, old);
    assert.equal(recoveryDetails.get(code).length, ledger.recoveries.length, 'Every raw recovery has its reduced detail');
    const route = { game: code, sourceSha: result.sourceSha, baselineSha: manifest.request.baselineSha,
      officialLevels: result.levels, actions: result.actions, trace: result.trace, expectedTrace: old.trace,
      sameTrace: result.trace === old.trace, sameLevelCounts: result.levels === old.levels,
      sameActionCounts: result.actions === old.actions, reason: result.reason,
      operationComparison: operations,
      levels: result.levelStats.map(level => {
        const before = old.levelStats.find(item => item.level === level.level);
        return { level: level.level, won: level.won, actions: level.actions, prefixHash: level.prefixHash,
          expectedActions: before?.actions, expectedPrefixHash: before?.prefixHash,
          sameActionsAndReturns: level.actions === before?.actions && level.prefixHash === before?.prefixHash,
          originalBudgetPreserved: hash(level.budget) === hash(before?.budget),
          activeMs: level.activeMs, budget: level.budget };
      }) };
    route.verified = route.sameTrace && route.sameLevelCounts && route.sameActionCounts && operations.verified
      && route.reason === 'target_levels_completed' && route.levels.every(level => level.won && level.sameActionsAndReturns && level.originalBudgetPreserved);
    routeReport.push(route);
    write(join(output, code + '-receipt.json'), result);
    write(join(output, code + '-route-comparison.json'), route);
    const examples = [], comparisons = [], levels = [], viewerActions = [], recoveryExamples = [];
    const actionPositions = new Map(ledger.operations.filter(entry => entry.kind === 'action').map(entry => [entry.sequence, entry.operationIndex]));
    for (const [{ row, location: detail }, index] of details.get(code).map((item, index) => [item, index])) {
      assert.equal(row.sequence, index + 1, code + ': chronological actions');
      const event = raw.get(code + ':' + row.sequence), choice = choiceOf(row);
      assert.ok(event?.locations.acquired, code + ':' + row.sequence + ': complete execution and acquisition');
      same(row.command, event.command, 'Actual public command'); same(row.receipt, event.receipt, 'Actual acquired receipt');
      same(row.publicBefore, event.before, 'Public board before'); same(row.publicAfter, event.after, 'Public board after');
      same(choice, event.choice, 'Choice captured before command');
      const cited = [...new Set([...(choice?.evidence ?? []), choice?.continuation?.observationRef].filter(Boolean))];
      assert.ok(cited.every(ref => event.knownEvidence.includes(ref)), 'Only evidence known before the action');
      let sourceFactsComposeText = false;
      const compose = familyComposer(choice?.criterion, choice?.facts);
      if (compose) {
        const draft = compose(choice.facts, choice.evidence);
        assert.ok(draft, 'The changed family must rebuild from its retained pre-command facts');
        same(captureChoiceRationale(draft, choice.capturedAt, choice.continuation), choice,
          code + ':' + row.sequence + ': exact changed-family source recomposition');
        sourceFactsComposeText = true;
      }
      const palette = row.publicBefore.palette, summary = row.summary;
      assert.ok(summary); assert.equal(summary.action, row.sequence); assert.equal(summary.count, 1);
      const reasonClause = choice ? choiceReasonClause(choice) : null;
      const expectedClause = summary.reasoning?.expected ?? null, observed = resultClauses(summary).filter(Boolean);
      const resultClause = observed.length === 1 ? observed[0] : observed.length ? { kind: 'sentences', clauses: observed } : null;
      const render = clause => clause ? resolutionSentence(clause, palette, choice) ?? null : null;
      const phrases = { reason: render(reasonClause), expectation: render(expectedClause),
        result: [...new Set(observed.map(render).filter(nonempty))].join(' ') || null };
      if (choice) assert.equal(phrases.reason, row.audit.why, 'Frozen English renders the captured reason');
      const legacy = { reason: summary.rationale || null, expectation: summary.expected || null, result: summary.result || null };
      const locations = { detail, ...event.locations };
      const example = { kind: 'action', sequence: row.sequence, level: row.level, operationIndex: actionPositions.get(row.sequence), command: row.command, choice,
        reasonClause, expectedClause, resultClause, receipt: row.receipt, phrases, legacy, palette,
        ...(summary.reasoning?.physicalEvidence ? { physicalEvidence: summary.reasoning.physicalEvidence } : {}),
        publicBefore: row.publicBefore, publicAfter: row.publicAfter,
        publicBeforeSha256: hash(row.publicBefore), publicAfterSha256: hash(row.publicAfter),
        officialCompletion: row.publicAfter.levelsCompleted > row.publicBefore.levelsCompleted, locations,
        machineChecks: { capturedBeforeCommand: true, evidenceAvailableBeforeCommand: true,
          sourceFactsComposeText, capturedClauseRendersExactText: true,
          sourceRecompositionProducer: compose?.name ?? null,
          note: 'Registered lot-1 family producers are independently rebuilt from captured facts when present. Other captured clauses retain sourceFactsComposeText=false. No machine check grants editorial approval.' } };
      examples.push(example);
      const fields = {};
      for (const channel of channels) {
        const id = code + ':' + row.level + ':' + row.sequence + ':' + channel;
        const clause = channel === 'reason' ? reasonClause : channel === 'expectation' ? expectedClause : resultClause;
        const comparison = { id, sourceSha: manifest.sourceSha, sourceDirty: false, game: code,
          level: row.level, sequence: row.sequence, channel, criterion: choice?.criterion ?? null,
          clauseShapeSha256: clause ? choiceClauseShapeSha256(clause) : null,
          composedText: phrases[channel], legacyText: legacy[channel],
          composedTextSha256: phrases[channel] ? hash(phrases[channel]) : null,
          decisiveFacts: channel === 'result' ? ['receipt', 'publicBefore', 'publicAfter', ...(example.physicalEvidence ? ['physicalEvidence'] : [])] : ['choice.facts', 'choice.evidence', 'choice.capturedAt'],
          evidence: [...new Set([...cited, ...(channel === 'result' ? [row.receipt?.nativeCheck?.observationRef].filter(Boolean) : [])])],
          verdict: 'pending', grammaticalEnglish: null, understandableWithoutProofPanel: null,
          improvesExplanation: null, faithfulToDecision: null, reviewNotes: '',
          proof: { document: code + '-source-proof.json.gz', sequence: row.sequence, locations } };
        comparisons.push(comparison);
        fields[channel] = { id, legacy: legacy[channel], candidate: phrases[channel], verdict: 'pending', reviewNotes: '' };
      }
      let level = levels.find(item => item.level === row.level);
      if (!level) { level = { level: row.level, actions: 0, decisions: 0, reasons: 0, checks: 0, contradictions: 0, phases: [], timeline: [], omitted: 0 }; levels.push(level); }
      level.timeline.push(summary); level.phases.push(summary); level.actions++; level.decisions++;
      if (reasonClause) level.reasons++; if (summary.check) level.checks++;
      if (summary.check?.matched === false) level.contradictions++;
      if (summary.completed) level.completedAt = summary.action;
      viewerActions.push({ sequence: row.sequence, level: row.level, summarySha256: hash(summary), fields,
        command: row.command, before: row.publicBefore.frame, after: row.publicAfter.frame,
        facts: choice?.facts ?? null, evidence: cited, locations });
    }
    assert.equal(examples.length, result.actions);
    for (const [index, entry] of ledger.recoveries.entries()) {
      const anchor = details.get(code).find(item => item.row.sequence === entry.sequence)?.row;
      const example = captureLot1Recovery(entry, recoveryDetails.get(code)[index], anchor,
        raw.get(code + ':' + entry.row.targetAction)?.before);
      recoveryExamples.push(example);
      const fields = {};
      for (const channel of channels) {
        const id = code + ':' + example.level + ':' + example.operation + ':' + example.sequence + ':' + example.occurrence + ':' + channel;
        const clause = channel === 'reason' ? example.reasonClause : channel === 'expectation' ? example.expectedClause : example.resultClause;
        comparisons.push({ id, sourceSha: manifest.sourceSha, sourceDirty: false, game: code, kind: 'recovery',
          operation: example.operation, occurrence: example.occurrence, operationIndex: example.operationIndex,
          level: example.level, sequence: example.sequence, channel, criterion: example.choice?.criterion ?? null,
          clauseShapeSha256: clause ? choiceClauseShapeSha256(clause) : null,
          composedText: example.phrases[channel], legacyText: example.legacy[channel],
          composedTextSha256: example.phrases[channel] ? hash(example.phrases[channel]) : null,
          decisiveFacts: channel === 'result' ? ['publicBefore', 'publicAfter', 'targetBoard', 'targetAction', 'resultFacts'] : ['choice.facts', 'choice.evidence', 'choice.capturedAt'],
          evidence: example.evidence, verdict: 'pending', grammaticalEnglish: null, understandableWithoutProofPanel: null,
          improvesExplanation: null, faithfulToDecision: null, reviewNotes: '',
          proof: { document: code + '-source-proof.json.gz', kind: 'recovery', operation: example.operation,
            sequence: example.sequence, occurrence: example.occurrence, locations: example.locations } });
        fields[channel] = { id, legacy: example.legacy[channel], candidate: example.phrases[channel], verdict: 'pending', reviewNotes: '' };
      }
      const parent = viewerActions.find(action => action.sequence === example.sequence);
      assert.ok(parent, 'The viewer retains the action preceding this recovery');
      parent.recoveries ??= [];
      parent.recoveries.push({ sequence: example.sequence, level: example.level, operation: example.operation,
        occurrence: example.occurrence, operationIndex: example.operationIndex, fields,
        before: example.publicBefore.frame, after: example.publicAfter.frame,
        facts: { ...example.choice?.facts, resultFacts: example.resultFacts, targetAction: example.targetAction },
        evidence: example.evidence, locations: example.locations });
    }
    const prioritySequences = new Set();
    for (const recovery of recoveryExamples) { prioritySequences.add(recovery.sequence); prioritySequences.add(recovery.sequence + 1); }
    for (const level of levels) { prioritySequences.add(level.timeline[0].action); prioritySequences.add(level.timeline.at(-1).action); }
    const variants = new Set();
    for (const example of examples) {
      const variant = (example.choice?.criterion ?? '<missing>') + ':' + (example.choice?.facts?.kind ?? '');
      if (!variants.has(variant)) { variants.add(variant); prioritySequences.add(example.sequence); }
    }
    const chronology = [...examples, ...recoveryExamples].sort((a, b) => a.operationIndex - b.operationIndex);
    assert.equal(chronology.length, operations.operations, 'The reading includes every native operation');
    readingReports.push({ code, sourceSha: manifest.sourceSha, operations: operations.operations, recoveries: operations.recoveries,
      chronology: chronology.map(example => ({ id: code + ':' + example.level + ':'
        + (example.kind === 'recovery' ? example.operation + ':' + example.sequence + ':' + example.occurrence : example.sequence),
        kind: example.kind, operation: example.operation ?? null, occurrence: example.occurrence ?? null, operationIndex: example.operationIndex,
        sequence: example.sequence, level: example.level, command: example.command ?? null,
        criterion: example.choice?.criterion ?? null, phrases: example.phrases, legacy: example.legacy,
        salientFacts: salientFacts(example.choice?.facts), evidence: example.choice?.evidence ?? [], proof: example.locations.detail })),
      selected: chronology.filter(example => example.kind === 'recovery' || prioritySequences.has(example.sequence)).map(example => ({
        kind: example.kind, operation: example.operation ?? null, occurrence: example.occurrence ?? null, operationIndex: example.operationIndex,
        sequence: example.sequence, level: example.level, command: example.command,
        criterion: example.choice?.criterion ?? null, facts: example.choice?.facts ?? null, phrases: example.phrases,
        legacy: example.legacy, evidence: example.choice?.evidence ?? [], locations: example.locations,
        sourceFactsComposeText: example.machineChecks.sourceFactsComposeText })) });
    const proof = { schema: 'sic.clarity-lot-1-native-proof.v1', sourceSha: manifest.sourceSha,
      sourceDirty: false, sourceTreeFingerprint: result.sourceTreeFingerprint, sourceFingerprints,
      files, baseline: old, replay: { startLevel: 1, workers: 1, mode: 'sic', actions: result.actions, levels: result.levels, trace: result.trace,
        operations: operations.operations, recoveries: operations.recoveries, eventTrace: operations.eventTrace },
      scope: 'Complete native commands and recoveries in raw chronological order. Separate field judgments are pending. No score or admission is inferred.',
      routeVerified: route.verified, examples, recoveryExamples, chronology: ledger.operations, stops: ledger.stops };
    gzipJson(join(output, code + '-source-proof.json.gz'), proof);
    write(join(output, code + '-comparisons.pending.json'), { schema: 'sic.explanation-editorial-comparisons.v1',
      sourceSha: manifest.sourceSha, sourceDirty: false, game: code, examples: comparisons });
    const payload = { schema: 'sic.clarity-lot-1-viewer.v1', sourceSha: manifest.sourceSha, code, nativeReplay: false,
      routeVerified: route.verified, palette: examples[0]?.palette ?? [], levels, actions: viewerActions,
      totals: { levels: result.levels, actions: result.actions, operations: operations.operations, recoveries: recoveryExamples.length, fields: comparisons.length },
      scope: proof.scope, artifacts: { proof: code + '-source-proof.json.gz', comparisons: code + '-comparisons.pending.json',
        receipt: code + '-receipt.json', route: code + '-route-comparison.json' } };
    gzipJson(join(output, 'viewer', code.toLowerCase() + '.json.gz'), payload);
    viewerManifest.push({ code, sourceSha: manifest.sourceSha, routeVerified: route.verified, ...payload.totals });
  }
  write(join(output, 'route-comparison.json'), { sourceSha: manifest.sourceSha, baselineSha: manifest.request.baselineSha,
    games: routeReport, verified: routeReport.every(row => row.verified), editorialApproval: false });
  write(join(output, 'viewer', 'manifest.json'), { schema: 'sic.clarity-lot-1-viewer-manifest.v1', games: viewerManifest });
  verifySource(manifest);
  console.log('LOT1_ROUTE_REPORT_BEGIN');
  console.log(JSON.stringify({ sourceSha: manifest.sourceSha, baselineSha: manifest.request.baselineSha,
    games: routeReport, verified: routeReport.every(row => row.verified), editorialApproval: false }));
  console.log('LOT1_ROUTE_REPORT_END');
  for (const report of readingReports) {
    write(join(output, report.code + '-reading.json'), report);
    console.log('LOT1_SELECTED_READING_BEGIN ' + report.code + ' ' + report.sourceSha);
    for (const row of report.selected) console.log(JSON.stringify(row));
    console.log('LOT1_SELECTED_READING_END ' + report.code);
    if (manifest.request.printChronologicalReading === true) {
      console.log('SIC_LOT1_EDITORIAL_JSONL_BEGIN ' + report.code + ' ' + report.sourceSha);
      for (const row of report.chronology) console.log(JSON.stringify(row));
      console.log('SIC_LOT1_EDITORIAL_JSONL_END ' + report.code);
    }
  }
  assert.ok(routeReport.every(row => row.verified), 'A requested path differs or did not finish. Retained artifacts are diagnostic evidence, not a successful replay.');
}
async function replay(manifest, output) {
  verifySource(manifest); output = outside(output); mkdirSync(output, { recursive: true });
  const resultPath = join(output, 'native.jsonl');
  assert.equal(existsSync(resultPath), false, 'Do not append a second run to a retained receipt');
  const log = openSync(join(output, 'native.log'), 'w'); let run;
  const startedAt = new Date().toISOString();
  try { run = spawnSync(process.execPath, ['scripts/check-sic-choice-rationale.mjs',
    manifest.request.games.join(','), 'auto', resultPath, '1', 'sic'], {
    cwd: root, stdio: ['ignore', log, log], env: { ...process.env,
      SIC_REPLAY_REFERENCES: join(root, manifest.request.references.path),
      SIC_CHOICE_RATIONALE_INSTRUMENTATION_SHA: manifest.sourceSha } }); }
  finally { closeSync(log); }
  write(join(output, 'execution.json'), { sourceSha: manifest.sourceSha, games: manifest.request.games,
    startedAt, finishedAt: new Date().toISOString(), exitCode: run.status, signal: run.signal,
    error: run.error ? String(run.error) : null, startLevel: 1, workers: 1, serial: true });
  assert.equal(run.status, 0, 'Native harness process failed; logs retained');
  await extract(manifest, resultPath, output);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [mode, manifestPath, input, destination] = process.argv.slice(2);
  if (mode === 'prepare') prepare(manifestPath);
  else if (mode === 'verify-code') verifyCode(json(manifestPath), input);
  else if (mode === 'replay') await replay(json(manifestPath), input);
  else if (mode === 'extract') await extract(json(manifestPath), input, destination);
  else throw new Error('Expected prepare, verify-code, replay or extract');
}
