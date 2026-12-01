/** Public component diagnostic; received commands are replayed, no arena result is credited. */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { reconstructPublicPrefix } from './replay-sic-public-contact-prefix.mjs';

const sourcePath = 'src/sic/observed-actor-composition.ts';
const root = fileURLToPath(new URL('../', import.meta.url));
const base = 'e6308bba902a7e92f17cad33d83f6de86627a3df';
const sha256 = value => createHash('sha256').update(value).digest('hex');
const [manifestPath, receiptPath, outputDirectory] = process.argv.slice(2);
assert.ok(manifestPath && receiptPath && outputDirectory,
  'Usage: node scripts/audit-sic-pending-experiment.mjs MANIFEST RECEIPT OUTPUT_DIR');
const source = execFileSync('git', ['show', base + ':' + sourcePath],
  {cwd: root, env: {...process.env, GIT_NO_LAZY_FETCH: '1'}, maxBuffer: 8 * 1024 * 1024}).toString();
const manifestBytes = await readFile(manifestPath), receiptBytes = await readFile(receiptPath);
const manifest = JSON.parse(manifestBytes), receipt = JSON.parse(receiptBytes);
assert.equal(receipt.engine, base, 'Diagnostic must reconstruct the measured union');
const selected = new Set([61, 81, 82, 83, 84, 85, 88, 89, 90, 91]);
const instrumentation = String.raw`
export function inspectPendingExperimentDiagnostic(history, observation, rows, sourceOffer) {
  const h=structuredClone(history), scene=h.shape&&decode(rows,h.shape,h);
  if(!scene)return {decoded:false};
  const candidates=[...draft(scene,h,observation),revisionGateTrial(scene,h)].filter(Boolean);
  const remaining=sourceOffer.steps[0]?.select!==undefined?sourceOffer.steps.slice(1):[];
  const carried=remaining.length?{...sourceOffer,steps:remaining}:undefined;
  const family=createObservedActorComposition(undefined,true);
  family.restore(h);
  const describe=offer=>({offer,firstRisk:occupiedGateRisk(scene,h,offer.steps[0]),
    refuted:refutedMovement(scene,h,offer.steps[0]),
    guard:family.before(proposed(observation,offer,offer.steps,[observation.observation_ref]),0,
      {frame_rows:rows},observation)});
  return {decoded:true,active:scene.active,actors:scene.actors,roles:h.roles,
    goals:scene.goals,controls:scene.plates,gateObservation:gateObservation(scene,h),
    gateLaws:h.arrivalGateLaws,revisionGateLaws:h.revisionGateLaws,revisionCause:h.revisionCause,
    guarded:h.guarded,carried:carried&&describe(carried),
    selectedOffer:{kind:sourceOffer.kind,ink:sourceOffer.ink,target:sourceOffer.target,test:sourceOffer.test},
    matching:candidates.filter(offer=>offer.ink===sourceOffer.ink
      &&(offer.kind===sourceOffer.kind||offer.kind==='test_gate_response_after_repeated_route'
        ||offer.kind==='test_displacement_on_withdrawal')).map(describe)};
}
`;
const modulePath = resolve(root, 'src/sic', '.pending-experiment-diagnostic-' + process.pid + '.ts');
const output = resolve(outputDirectory);
await mkdir(output, {recursive: true});
const captures = [];
try {
  await writeFile(modulePath, source + instrumentation);
  const module = await import(pathToFileURL(modulePath).href);
  const family = module.createObservedActorComposition(undefined, true);
  const result = await reconstructPublicPrefix({manifest, receipt, through: 91, family,
    async onReturn(context) {
      if (!selected.has(context.row.index)) return;
      captures.push({...context, diagnostic: module.inspectPendingExperimentDiagnostic(context.current,
        context.after.observation, context.after.packet.frame_rows, context.proposal.offer)});
    }});
  const evidence = {schema:'sic-pending-experiment-public-diagnostic-v1',
    scope:'Received-command reconstruction and component observations; no autonomous win or transfer credit',
    source:{base,sourcePath,bodySha256:sha256(source),instrumentedSha256:sha256(source + instrumentation),
      manifestSha256:sha256(manifestBytes),receiptSha256:sha256(receiptBytes),
      finalReceiptHash:receipt.finalReceiptHash},
    complete:result.complete,firstMismatch:result.firstMismatch??null,
    matchedOperations:result.rows.filter(row=>row.same).length,captures};
  await writeFile(resolve(output, 'union-diagnostic.json'), JSON.stringify(evidence,null,2)+'\n');
  console.log(JSON.stringify({complete:result.complete,matchedOperations:evidence.matchedOperations,
    firstMismatch:result.firstMismatch,captures:captures.map(context=>({operation:context.row.index,
      strategy:context.proposal.offer.kind,carried:context.diagnostic.carried,
      matching:context.diagnostic.matching})),output},null,2));
} finally {
  await rm(modulePath, {force:true});
}
