import { measurementStream } from './sic-measured-observation.mjs';
// Run after sic-choice-rationale-campaign-report.mjs over the same four arguments.
// Journal lines are streamed from the selected ZIPs. No command is replayed here.
import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { artifactEntries, artifactLines, artifactJson, artifactDigest } from './sic-choice-rationale-artifact.mjs';
import { address, hash, readFieldReviews } from './sic-exact-field-catalogue.mjs';
import { controlHoldingClause } from '../src/sic/control-language-en.ts';
import { resultClauses, resolutionSentence } from '../src/sic/resolution-language-en.ts';
import { planReading, exactFieldDigest, exactFieldPresentation, explanationClauseShapeSha256,
  explanationPresentation } from '../src/sic/resolution-explanation-migration.ts';

const fieldNames=['reason','expectation','result'];
const empty=()=>({reason:0,expectation:0,result:0});
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const digest=x=>hash(JSON.stringify(x));
const shortRef=x=>x?.slice(x.indexOf(':epoch:'));
const matches=(ref,current)=>!ref || shortRef(ref)===shortRef(current);
const viewerTargets={
  KLOT:[1,2],GORI:[1],CD82:[1],R11L:[42,43,44],UPST:[28],CATR:[44,45,49,111],
  SNAR:[104,105],RE86:[411,419,420,430],PRTL:[1,2,8],LP85:[182,183,184,185],LF52:[1,521],
  GRIL:[57,60,63,64],WA30:[81,380],GLOB:[1,2],CASC:[2,3],TRIA:[13,14,15,16],
  REGN:[1,2,3,27],GARE:[1,16],PIPE:[1,13,84],KA59:[288,289],MOTO:[1,2],VALV:[1],VOIS:[1],
  FT09:[63,64,75],SPOR:[23,70,83],ESCT:[85],
};
export function levelView(level,timeline) {
  // Individual steps are retained for review, without grouping distinct actions.
  const check=s=>s.check?.experimentVerdict==='supported' || s.check?.experimentVerdict==='refuted' || s.check?.matched!=null;
  return {level,actions:timeline.length,decisions:timeline.filter(s=>s.choice).length,
    reasons:timeline.filter(s=>s.reasoning?.why).length,checks:timeline.filter(check).length,
    contradictions:timeline.filter(s=>s.check?.matched===false).length,
    completedAt:timeline.at(-1).action,phases:timeline,timeline,omitted:0};
}

export function evidenceOf(step,known,actions) {
  if(step.decisionBoard && step.choice)known.add(step.choice.capturedAt.observationRef);
  if(step.reasoning?.evidenceRef)known.add(step.reasoning.evidenceRef);
  for(const r of step.recoveryEvents??[])if(r.choice&&r.board)known.add(r.choice.capturedAt.observationRef);
  for(const s of [...step.evidence??[],...step.recoveryEvents?.flatMap(r=>r.evidence??[])??[]]) {
    const n=s.beforeAction??s.action;
    if(s.observationRef && actions.get(n)===s.level)known.add(s.observationRef);
  }
}

export function variants(step,gameCode,palette,knownEvidence,field) {
  const clauses=field==='result'
    ? (step.controlHoldingClaim ? [controlHoldingClause(step.controlHoldingClaim), ...resultClauses(step)] : resultClauses(step))
    : [field==='reason'?step.reasoning?.why:step.reasoning?.expected];
  const legacy=field==='reason'?step.rationale:field==='expectation'?step.expected:step.result;
  return clauses.map(clause=>({gameCode,field,clause,choice:step.choice,legacy,palette,knownEvidence,projectedPaths:step.projectedPaths,
    returnedRef:step.reasoning?.evidenceRef}));
}

// The second lot hashed the public bitmap. Lots three and four hashed
// the complete public observation, including animation frames and controls.
// In both cases the native reference must independently name this bitmap.
function matchesBoard(ref, observation, approvedHash, lot) {
  const frameHash=digest(observation.frame);
  if(!ref.endsWith(':frame:'+frameHash.slice(0,16)))return false;
  if(!approvedHash)return true;
  const seen=lot===3 || lot===4 ? digest(observation) : frameHash;
  return approvedHash===seen;
}

function bound(row,step,r,field) {
  const choice=step.choice, native=row.receipt?.nativeCheck;
  if(!choice || row.projectionError || row.sourceDirty || row.audit?.invalidChoice || row.audit?.futureEvidence ||
    row.audit?.untraceableEvidence || row.audit?.foreignEvidence || row.audit?.missingChoice) return 'invalid certificate';
  if(field==='reason' && (row.audit?.restatedPlan || row.audit?.missingWhy))return 'missing or repeated reason';
  if(!row.receipt || !same(choice,row.decision?.resolutionEvidence?.choice))return 'missing or changed native choice';
  if(r.game!==row.code || r.sequence!==row.sequence || r.level!==row.level || step.action!==row.sequence
    || choice.capturedAt?.sequence!==row.sequence-1 || choice.capturedAt?.level!==row.level
    || row.receipt.sequence!==row.sequence || row.receipt.fromLevel!==row.level
    || row.receipt.command!==step.command || row.receipt.command!==row.command.id
    || row.decisionRef!==choice.capturedAt.observationRef || !matches(r.before,row.decisionRef))return 'decision identity';
  if(r.criterion && r.criterion!==choice.criterion)return 'criterion';
  if(r.cited?.length && !r.cited.every(ref=>choice.evidence.some(active=>matches(ref,active))||
    matches(ref,choice.continuation?.observationRef)||matches(ref,row.decisionRef)||
    (field==='result' && matches(ref,native?.observationRef))))return 'reviewed evidence';
  if(!row.publicBefore?.frame)return 'missing decision frame';
  if(!matchesBoard(row.decisionRef,row.publicBefore,r.beforeHash,r.lot))return 'decision frame';
  if(field==='result') {
    if(!native?.observationRef || step.reasoning?.evidenceRef!==native.observationRef ||
      !matches(r.after,native.observationRef) || !row.publicAfter?.frame)return 'return identity';
    if(r.animationHash && digest(row.publicAfter.frames??[])!==r.animationHash)return 'return animation';
    if(!matchesBoard(native.observationRef,row.publicAfter,r.afterHash,r.lot))return 'return frame';
  }
}

export function createProjection(sourceSha,directory,targets=viewerTargets,catalogue=readFieldReviews()) {
  const registry={}, proof=[], rejected=[], seen=new Map(), summaries={}, cases=[];
  const totals={actions:0,reviewedAddresses:catalogue.records.size,qualified:empty(),historical:empty(),
    exactMatches:empty(),additional:empty(),unavailable:empty(),prewritten:empty(),rejections:{}};
  const support=join(directory,'field-review-viewer');
  mkdirSync(support,{recursive:true});
  function reject(game,sequence,field,reviews,reason) {
    rejected.push({game,sequence,field,reason,files:reviews.map(r=>r.file)});
    totals.rejections[reason]=(totals.rejections[reason]??0)+1;
  }
  const measure = measurementStream();
  function ingest(row) {
    const game=row.code??row.game, sequence=row.sequence, step=measure(row);
    assert.ok(!row.game || !row.code || row.game===row.code);
    assert.equal(row.sourceSha,sourceSha,game+' source');
    assert.match(game,/^[A-Z0-9]{4}$/);
    if(!seen.has(game))seen.set(game,{known:new Set(),actions:new Map(),levels:new Map()});
    const memory=seen.get(game);
    assert.ok(!memory.actions.has(sequence),game+' repeated sequence');
    memory.actions.set(sequence,row.level);
    const counts=summaries[game]??={actions:0,additional:empty(),matched:empty(),qualified:empty()};
    totals.actions++;counts.actions++;
    if(!step) {
      for(const field of fieldNames) {
        const reviews=catalogue.records.get(address(game,sequence,field));
        if(reviews)reject(game,sequence,field,reviews,'missing native summary');
        totals.unavailable[field]++;
      }
      return;
    }
    evidenceOf(step,memory.known,memory.actions);
    const palette=row.publicBefore?.palette??row.publicAfter?.palette??[];
    const expected={};
    for(const field of fieldNames) {
      const reviews=catalogue.records.get(address(game,sequence,field));
      const options=variants(step,game,palette,memory.known,field);
      // Suppress only the game-scoped exact path for the historical baseline,
      // making reprojection deterministic after installing the new signatures.
      const old=options.map(x=>explanationPresentation({...x,gameCode:undefined}));
      const active=old.find(x=>x.status==='composed_qualified');
      if(active)totals.historical[field]++;
      let extra;
      if(reviews) {
        let reason='changed or missing composed wording';
        for(const r of reviews) {
          const invalid=bound(row,step,r,field);
          if(invalid){reason=invalid;continue}
          for(const option of options) {
            if(hash(option.legacy??'')!==r.legacyHash) {reason='changed legacy wording';continue}
            const plan=r.projection==='plan' ? planReading(option) : undefined;
            if(r.projection==='plan' && !plan)continue;
            if(r.pathHash && (!same(step.projectedPaths,row.decision.resolutionEvidence.projectedPaths)
              || digest(step.projectedPaths)!==r.pathHash)){reason='changed decision path';continue}
            const text=plan?.text??resolutionSentence(option.clause,palette,step.choice);
            if(!text || hash(text)!==r.composedHash)continue;
            // A reason catalogue binds the pre-step choice clause. A continuation
            // adds a separately checked prefix to the rendered sentence.
            const shapeSource=field==='reason' ? step.choice.clause : option.clause;
            if(r.clauseShape && explanationClauseShapeSha256(shapeSource)!==r.clauseShape){
              reason='changed clause shape';continue;
            }
            const signature=plan?.signature??exactFieldDigest(option);
            if(!signature){reason='missing evidence or non-source clause';continue}
            if(r.reviewedSignature && r.reviewedSignature!==signature){reason='changed reviewed decision';continue}
            const fields=registry[game]??={}, tokens=fields[field]??=[];
            assert.ok(!tokens[sequence-1]);
            tokens[sequence-1]=signature;
            extra=exactFieldPresentation(option,registry);
            assert.equal(extra?.text,text);
            proof.push({game,level:row.level,sequence,field,criterion:step.choice.criterion,
              before:row.decisionRef,...(field==='result'?{after:option.returnedRef}:{}),
              signature,reviewSourceSha:r.sourceSha,review:r.file,reviewId:r.reviewId,
              legacySha256:r.legacyHash,composedSha256:r.composedHash,lot:r.lot,
              alreadyQualified:Boolean(active)});
            counts.matched[field]++;totals.exactMatches[field]++;
            if(!active){counts.additional[field]++;totals.additional[field]++}
            break;
          }
          if(extra)break;
        }
        if(!extra)reject(game,sequence,field,reviews,reason);
      }
      // The actual panel selects the first qualified alternative. If the
      // same candidate is white by both paths, the exact signature wins.
      const presented=options.map((o,i)=>exactFieldPresentation(o,registry)??old[i]);
      expected[field]=presented.find(p=>p.status==='composed_qualified')??presented[0];
      if(expected[field]?.status==='composed_qualified'){totals.qualified[field]++;counts.qualified[field]++}
      else if(expected[field]?.status==='prewritten')totals.prewritten[field]++;
      else totals.unavailable[field]++;
    }
    if(Object.hasOwn(targets,game)) {
      if(!memory.levels.has(row.level))memory.levels.set(row.level,[]);
      memory.levels.get(row.level).push(step);
      memory.palette=palette;
      if(targets[game].includes(sequence))cases.push({game,level:row.level,sequence,palette,step,
        knownEvidence:[...memory.known],expected});
    }
  }
  function flush(game) {
    const memory=seen.get(game);
    if(!memory?.levels.size)return;
    const levels=[...memory.levels].map(([level,timeline])=>levelView(level,timeline));
    writeFileSync(join(support,game+'.json.gz'),gzipSync(JSON.stringify({game,sourceSha,palette:memory.palette,levels})));
    memory.levels.clear();
  }
  function finish() {
    for(const game of seen.keys())flush(game);
    const encoded=JSON.stringify(registry)+'\n';
    writeFileSync(join(directory,'field-reviews.json'),encoded);
    const results={schema:'sic.exact-field-proofs.v1',sourceSha,registrySha256:hash(encoded),
      totals,summaries,sourceFiles:catalogue.sources,omitted:catalogue.omitted,proof,rejected};
    writeFileSync(join(directory,'field-review-proof.json'),JSON.stringify(results)+'\n');
    writeFileSync(join(directory,'field-review-viewer.json'),JSON.stringify({sourceSha,cases})+'\n');
    console.log(JSON.stringify({sourceSha,totals,viewerCases:cases.length,registrySha256:results.registrySha256}));
    return results;
  }
  return {ingest,flush,finish};
}

async function main([parts,dir,attempt,sourceSha]) {
  assert.ok(parts && dir && attempt && /^[a-f0-9]{40}$/.test(sourceSha),'Expected parts output attempt sourceSha');
  const report=JSON.parse(readFileSync(join(dir,'report.json')));
  assert.equal(report.sourceSha,sourceSha);
  assert.equal(report.attempt,Number(attempt));
  assert.equal(report.totals.candidate.coverageComplete,true);
  assert.equal(report.totals.baseline.coverageComplete,true);
  assert.deepEqual(report.integrity,[]);
  assert.equal(report.games.length,109);
  assert.ok(report.games.every(g=>g.comparison.trajectoryUnchanged && g.candidate.sourceSha===sourceSha),
    'Project only verified candidate trajectories from the same common source');
  const entries=artifactEntries(parts), projection=createProjection(sourceSha,dir);
  // Object enumeration puts "10" before "01". Follow the same numeric lot
  // order as the frozen inventory so all three projections agree byte for byte.
  const selected=Object.entries(report.selectedArtifacts).sort(([a],[b])=>Number(a)-Number(b));
  assert.deepEqual(selected.map(([label])=>label),Array.from({length:26},(_,i)=>String(i+1).padStart(2,'0')));
  for(const [lot,selection] of selected) {
    const dirName=entries.get(selection.candidate);
    assert.ok(dirName,lot+' selected candidate archive');
    const root=join(parts,dirName);
    const receipt=await artifactJson(join(root,'receipt.json'));
    assert.equal(receipt.candidateSha,sourceSha);
    assert.equal(receipt.label,lot);
    const member='candidate.jsonl.audit.jsonl',audit=join(root,member);
    assert.deepEqual(await artifactDigest(audit),receipt.sides.candidate.files[member]);
    for await(const row of artifactLines(audit))if(row.kind==='action')projection.ingest(row);
    for(const game of receipt.games)projection.flush(game);
  }
  const results=projection.finish();
  for(const game of report.games)assert.equal(results.summaries[game.code]?.actions,game.candidate.actions,game.code);
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url))await main(process.argv.slice(2));
