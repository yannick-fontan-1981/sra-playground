// The same reconciler runs over fresh native receipts and integrated retained evidence.
import {reviewed} from './revalidate-26.mjs';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,copyFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {readAuditJournal} from '../../../scripts/sic-choice-rationale-audit.mjs';
import {choiceClauseShapeSha256} from '../../../scripts/sic-choice-rationale-review.mjs';
import {selectDecisiveMoments} from '../../../scripts/sic-explainability-rating.mjs';
import {createProjection,evidenceOf,variants} from '../../../scripts/build-sic-exact-field-reviews.mjs';
import {resolutionSentence,resultClauses} from '../../../src/sic/resolution-language-en.ts';
import {exactFieldDigest,explanationPresentation} from '../../../src/sic/resolution-explanation-migration.ts';
import {projectResolutionReasoning} from '../../../src/sic/resolution-reasoning.ts';
const [root,base,out]=process.argv.slice(2);
const read=p=>JSON.parse(readFileSync(p)),local=n=>read(new URL(n,import.meta.url));
const report=read(join(root,'report.json')),source=report.sourceSha;
assert.ok(report.verified && (source===process.env.GITHUB_SHA || source===process.env.S26_RETAINED));
const basis=local('series-26-baseline.json'),votes=local('series-26-review.json').decisions;
const targets=read(join(base,'targets.json'));
const keys={Why:'reason',Check:'expectation',Observed:'result'};
const registry=read('src/sic/exact-field-reviews.json');
const historical=local('series-25-signatures.json');
const indexed=new Map(votes.map(v=>[[v.game,v.action,v.channel].join('/'),v]));
assert.equal(indexed.size,votes.length);
for(const v of votes)if(!targets[v.game].includes(v.action))targets[v.game].push(v.action);
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const proj=createProjection(source,out,targets);
const results={};
const id=e=>(e.kind==='recovery'?e.operation+':':'')+e.sequence;
const pick=e=>e.kind==='recovery'?e.choice:e.decision?.resolutionEvidence?.choice??e.decision?.choice??e.choice??e.rawChoice??null;
for(const game of report.games){
 const g=game.code,b=basis[g],dir=join(root,g);
 assert.ok(game.verified&&Object.values(game.comparison.checks).every(Boolean));
 const receipt=read(join(dir,'native.jsonl')),prior=read(join(base,g+'.json'));
 for(const k of ['trace','resumes','actions','levels','recoveries'])assert.deepEqual(receipt[k],b[k],g+k);
 const native=readFileSync(join(dir,'chronological-reading.jsonl'),'utf8').trim().split('\n').map(l=>JSON.parse(l));
 const known=new Set(),levels=new Map(),events=new Map(),rows=[],negative={},counts={},distribution=[0,0,0,0],retained=[];
 const journal=suffix=>readAuditJournal(join(dir,'native.jsonl.'+suffix+'.jsonl'));
 for(const k of Object.keys(keys)){
  negative[k]=0;counts[k]={prior:b.fields[k].white.length,white:0,changed:0,legacyChanged:0,identicalToLegacy:0,newText:0,existing:0,renewed:0};
 }
 for(const {event:e,error} of journal('audit-events')){
  assert.ok(!error);
  if(!['executed','recovery'].includes(e.kind))continue;
  const c=pick(e)??e.rawChoice??null;
  const refs=[...new Set([...(c?.evidence??[]),c?.continuation?.observationRef].filter(Boolean))];
  assert.ok(!events.has(id(e)));events.set(id(e),[digest(c),refs.filter(r=>e.knownEvidence?.includes(r))]);
 }
 let last;
 for(const {event:e,error} of journal('audit')){
  assert.ok(!error);if(!['action','recovery'].includes(e.kind))continue;
  const n=e.sequence,choice=pick(e),event=events.get(id(e));events.delete(id(e));
  assert.equal(event?.[0],digest(choice??e.rawChoice??null));
  const recovery=e.kind==='recovery',r=native[n-1],old=prior[n-1];
  const render=c=>c&&resolutionSentence(c,e.before?.palette??[],choice);
  const texts=recovery?{Why:e.audit?.why,Check:render(choice?.expected),Observed:render(e.resultClause)}:r.candidate;
  rows.push({game:g,kind:e.kind,operation:e.operation,level:e.level,sequence:n,criterion:choice?.criterion,
    clauseShapeSha256:choice?.clause&&choiceClauseShapeSha256(choice.clause),choice:choice&&{facts:!!choice.facts,clause:!!choice.clause},
    knownCitedEvidence:event[1],summary:{check:e.summary?.check},fields:Object.fromEntries(Object.entries(keys).map(([k,f])=>[f,{structured:texts[k]}]))});
  if(recovery){last=undefined;continue;}
  assert.equal(n,levels.size+1);
  for(const key of ['command','level','completed','action','criterion'])assert.deepEqual(r[key],old[key],g+n+key);
  for(const key of ['beforeSha256','afterSha256'])assert.equal(r.proof[key],old.proof[key],g+n+key);
  const step=e.summary;
  if(process.env.S26_RETAINED){
    const recomputed=projectResolutionReasoning(e.receipt,e.decision,!!step.completed,
      {before:e.publicBefore.frame,after:e.publicAfter.frame,frames:e.publicAfter.frames,previous:last});
    const projected={...step,reasoning:recomputed};
    const display=c=>resolutionSentence(c,e.publicBefore.palette,choice)??null;
    const compare={Why:display(recomputed?.why),Check:display(recomputed?.expected),
      Observed:[...new Set(resultClauses(projected).filter(Boolean).map(display).filter(Boolean))].join(' ')||null};
    assert.deepEqual(compare,r.candidate,g+n+' integrated wording');
    step.reasoning=recomputed;
  }
  last={board:e.publicBefore.frame,returnedRef:step.reasoning?.evidenceRef,decisionRef:e.decisionRef};
  proj.ingest(e);levels.set(n,e.level);evidenceOf(step,known,levels);
  let total=0;
  for(const [k,field] of Object.entries(keys)){
    const key=[g,n,k].join('/'),v=indexed.get(key),before=b.fields[k].white.includes(n),target=before||!!v;
    const c=counts[k];c.changed+=+(r.candidate[k]!==old.candidate[k]);c.legacyChanged+=+(r.legacy[k]!==old.legacy[k]);
    c.identicalToLegacy+=+(r.legacy[k]===r.candidate[k]);
    assert.equal(r.legacy[k],old.legacy[k],key+' inherited');
    const options=variants(step,g,e.publicBefore.palette,known,field);
    const active=options.filter(o=>explanationPresentation(o).status==='composed_qualified');
    assert.equal(active.length>0,target,key+' admission');
    if(target){
      const input=active[0],signature=exactFieldDigest(input);
      const bound=reviewed(key,registry[g][field][n-1],r);
      assert.ok(signature);assert.equal(bound.signature,signature,key);
      assert.equal(explanationPresentation(input).text,bound.text??v?.text??old.candidate[k],key+' text');
      assert.equal(r.candidate[k],explanationPresentation(input).text,key+' candidate');
      if(v){
        assert.equal(signature,v.signature);assert.equal(v.renewed,before);assert.equal(v.previous,old.candidate[k]);
        c[before?'renewed':v.text===v.previous?'existing':'newText']++;
      }
      c.white++;total++;
    }
    for(const o of options)if(exactFieldDigest(o)){
      const stripped=new Set(known);assert.ok(stripped.delete(field==='result'?o.returnedRef:o.choice.capturedAt.observationRef));
      assert.equal(exactFieldDigest({...o,knownEvidence:stripped}),undefined);negative[k]++;
    }
  }
  distribution[total]++;
 }
 assert.equal(events.size,0);assert.equal(levels.size,b.actions);
 const moments=selectDecisiveMoments(rows,Array.from({length:b.levels},(_,i)=>({level:i+1,status:'won'})));

 assert.ok(moments.every(m=>m.hasDynamicTriplet&&m.sourceChoiceRetained&&m.priorEvidenceLinked));
 const previous=g.startsWith('SS')?local('series-25-coverage.json')[g].moments:read(join(base,g+'-moments.json'));
 // The single-trigger hypothesis has an additional clause shape on the
 // retained native decision. All S25 anchors must survive in order.
 assert.equal(previous.length,b.coverage.total);
 const expected=[...previous];
 if(g==='LP85'&&source==='b5e5c440a9b937ceb92eca6e4a0c627a1db22174'){
   const id='LP85:L8:action:142',row=rows.find(r=>r.kind==='action'&&r.sequence===142);
   assert.equal(row.criterion,'scope.first_candidate');
   assert.equal(row.clauseShapeSha256,'7e7f8e1c9da2befd46b576075eb82b74fc1f803ab1cb66592ce2190b277716d1');
   assert.deepEqual(moments.find(m=>m.id===id)?.reasons,['first_observed_decision_variant']);
   const proof=native[141].proof;
   assert.equal(proof.beforeSha256,'9e4f0aaedbb9b3f76d29ec4ad7996037efa4b4b9e45f3773b1f5c230d126e16f');
   assert.equal(proof.afterSha256,proof.beforeSha256);
   assert.ok(targets[g].includes(142));
   for(const k of Object.keys(keys))assert.ok(!b.fields[k].white.includes(142)&&!indexed.has([g,142,k].join('/')));
   expected.splice(expected.indexOf('LP85:L8:action:182'),0,id);
 }
 assert.deepEqual(moments.map(m=>m.id),expected,g+' decisive moments');
 proj.flush(g);
 const result={game:g,source,actions:b.actions,resumes:b.resumes,levels:b.levels,trace:b.trace,wallMs:receipt.wallMs,
   coverage:moments.length,counts,negative,distribution,targets:targets[g].length};
 results[g]=result;
 writeFileSync(join(out,g+'-moments.json'),JSON.stringify(moments));
 console.log('MEASURE26 '+JSON.stringify(result));
}
const summary=proj.finish();
const projected=read(join(out,'field-reviews.json'));
const channel={reason:'Why',expectation:'Check',result:'Observed'};
for(const g of Object.keys(results))for(const [field,k] of Object.entries(channel)){
  const target=registry[g][field]??[],computed=projected[g]?.[field]??[];
  for(let i=0;i<Math.max(target.length,computed.length);i++){
    const active=basis[g].fields[k].white.includes(i+1)||indexed.has([g,i+1,k].join('/'));
    if(active)assert.equal(computed[i],reviewed([g,i+1,k].join('/'),target[i]).signature,g+(i+1)+k+' independently compiled signature');
    else if(target[i]||computed[i])assert.ok(historical.dormant.some(([code,n,f])=>code===g&&n===i+1&&f===field),g+(i+1)+field);
  }
}
for(const x of summary.rejected)assert.ok([...historical.dormant,...historical.unregistered].some(([g,n,f])=>g===x.game&&n===x.sequence&&f===x.field),JSON.stringify(x));
copyFileSync('src/sic/exact-field-reviews.json',join(out,'field-reviews.json'));
writeFileSync(join(out,'measurements.json'),JSON.stringify(results));
