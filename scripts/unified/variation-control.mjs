import assert from 'node:assert/strict';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {evidence,read,digest,save} from './harness.mjs';
import {inspect} from './panel.mjs';

export const experiments=['CAVA','PORT'];
const noVariation='pulseslikenessorderedanalogiessignaltests';
export const base='counted-factoredenclosures',watch='counted-factoredobservations';
const eight=['','redirect','redirect'+noVariation,noVariation];
export const profiles=[...eight.map(m=>base+(m?'without'+m:'')),watch,watch+'withoutredirect'];
export function assemble(folder,policy,code){
  assert(experiments.includes(code));
  const dir=join(folder,'native',policy);
  const {manifest,rows}=read(join(dir,'panel.json.gz'));
  assert.equal(manifest.policy,policy);
  assert.equal(manifest.view,'native');
  const t=read(join(dir,code+'.json.gz')),r=inspect(t,manifest),q=t.receipt;
  assert.deepEqual(r,rows.find(s=>s.code===code));
  const runs=read(join(dir,'replay.json.gz')).runs.filter(v=>v.code===code);
  assert.equal(runs.length,1);
  const [run]=runs;
  for(const k of ['hash','code','won','state','view','policy'])assert.equal(run[k],r[k]);
  assert.equal(run.count,r.steps.length);
  const {steps,unified,memoryDigest}=q,{decisions,knowledge}=unified;
  assert.equal(steps.length,decisions.length);
  assert.equal(digest(decisions),r.audit);
  const {likeness,pulse,signalTests,activity,extrapolations,visitCopies,retained,rechecks,paired}=knowledge.factored;
  return {code,policy,source:manifest.source,memory:memoryDigest,run,steps,
    decisions:decisions.map(({modeling,modelReceipt},i)=>({plan:modeling?.question?.steps,
      destination:modeling?.question?.spatial?.target,relay:modelReceipt?.spatial?.relay,
      relation:modeling?.question?.relation,
      ...modeling?.question?.spatial?.comparison&&{comparison:modeling.question.spatial.comparison},
      ...modeling?.question?.counterfactual&&{forecast:modeling.question.counterfactual},
      ...modeling?.question?.spatial?.extrapolation&&{extrapolation:modeling.question.spatial.extrapolation},
      ...modelReceipt?.spatial?.revision&&{revision:modelReceipt.spatial.revision},
      ...modelReceipt?.spatial?.extrapolation&&{result:modelReceipt.spatial.extrapolation}})),
    likeness,pulse,signalTests,activity,extrapolations,visitCopies,retained,rechecks,paired};
}
const first=(a,b)=>a.findIndex((r,i)=>digest(r)!==digest(b[i]??null));
function compare(firstArm,second){
  assert.equal(firstArm.memory,second.memory);
  assert.equal(firstArm.code,second.code);
  const divergence=first(firstArm.steps,second.steps);
  const planning=first(firstArm.decisions.map(t=>t.plan??null),second.decisions.map(t=>t.plan??null));
  return {divergence,planning};
}
export function analyze(rows){
  assert.equal(rows.length,experiments.length*profiles.length);
  const scores=[];
  for(const code of experiments){
    const byPolicy=profiles.map(p=>rows.find(t=>t.policy===p&&t.code===code));
    const [whole,cut,stripped,legacy,diag,diagCut]=byPolicy;
    for(const r of byPolicy){
      assert.equal(r.run.hash,digest(r.steps));
      assert.equal(r.decisions.length,r.steps.length);
      assert.equal(r.run.code,r.code);assert.equal(r.run.policy,r.policy);
      assert.equal(r.source,r.policy.startsWith(base)?whole.source:diag.source);
      assert.match(r.memory,/^[0-9a-f]{64}$/);
    }
    for(const [a,b] of [[whole,legacy],[cut,stripped],[whole,diag],[cut,diagCut]]){
      assert.equal(a.memory,b.memory);
      assert.deepEqual(a.steps,b.steps);assert.equal(a.run.physical,b.run.physical);
    }
    assert.equal(whole.run.won,6);
    assert(cut.run.won<whole.run.won);
    for(const x of [diag,diagCut]){
      assert.equal(x.activity.called,x.steps.length);
      assert.equal(x.activity.eligible+x.activity.protected,x.activity.prior);
      assert.equal(x.activity.chosen,x.signalTests.changed);
    }
    assert.equal(diagCut.activity.stable,0);
    assert.equal(diagCut.activity.eligible,0);
    const {divergence,planning}=compare(whole,cut);
    const at=whole.steps.findIndex(t=>t.level===whole.steps[divergence].level);
    let observation;
    if(code==='CAVA'){
      const k=whole.decisions.findIndex(x=>!!x.relay);
      const relay=whole.decisions[k].relay;
      assert.deepEqual(cut.decisions[k].relay,relay);
      assert.equal(k,at+3);assert.equal(planning,k+1);assert.equal(divergence,k+2);
      observation={after:k-at+1,relay,plans:[whole,cut].map(w=>w.decisions[planning].plan)};
    }
    scores.push({code,controls:byPolicy.map(v=>v.run.won),
      atLevel:whole.steps[divergence].level,changeOfPlan:planning-at+1,changeOfAction:divergence-at+1,
      ...observation&&{observation}});
  }
  return scores;
}
if(fileURLToPath(import.meta.url)===process.argv[1]){
  const [op,tag,baseline,observations]=process.argv.slice(2);
  assert(/^U\d+[a-z]$/.test(tag));
  const path=evidence+tag+'-observation-control.json.gz';
  if(op==='--save'){
    const rows=profiles.flatMap(p=>experiments.map(c=>assemble(p.startsWith(base)?baseline:observations,p,c)));
    const scores=analyze(rows);
    save(path,{rows,scores});
  }else assert.equal(op,'--check');
  const {rows,scores}=read(path);
  assert.deepEqual(analyze(rows),scores);
  console.log(scores);
}
