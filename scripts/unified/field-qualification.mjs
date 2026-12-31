// Examiner only. Do not accept a trajectory or log until its panel
// belongs to the development roster and the native policy was checked.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,digest,check,sum} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {validate} from './replay.mjs';
import {codeAudit} from './graduate-test.mjs';
import {verifyAdvice} from './model-comparison.mjs';
import {cohort,edition} from './field-pilot.mjs';
import {agrees} from '../../src/gsa/factors/public-learner.mjs';

const profiles=['reference','passive','relay','joint','simple','direct','private'];
const column=(row,keys)=>Object.fromEntries(keys.split(' ').map(k=>[k,row[k]]));
const count=(list,fn)=>list.filter(fn).length;
const fields='code levels seed opening won hash finished steps state cost view policy source cpuUs decisionAndReturnMs physical reached memoryDigest';
function packet(step){
  return {d:step.action,...step.point&&{p:[step.point.x,step.point.y]}};
}
function record(dir,row,history){
  const steps=row.steps;
  const {decisions}=read(join(dir,row.code+'.json.gz')).receipt.unified;
  const advice=row.learning.modelAdvice;
  assert.equal(decisions.length,steps.length);
  verifyAdvice(advice,steps.length,row.won);
  const events=[];
  for(const [i,d]of decisions.entries()){
    const q=d.modeling?.question,u=q?.modelReview,reply=d.modelReceipt?.modelAnswer;
    if(history==='deprived')assert(!q?.regularity);
    if(!u?.derivation?.field&&!reply?.field)continue;
    const step=steps[i];
    const before={at:i+1,prior:i?steps[i-1].after:row.opening,
      level:step.level,plan:q?.relation,history:!!q?.regularity,
      role:q?.referenceFrame,trial:u,command:packet(step)};
    const after={visible:step.after,changed:step.changed,reply};
    events.push({before,seal:digest(before),after});
  }
  return {...column(row,fields),advice,events};
}

export function inspect(root,set,arm,history){
  return inspectPolicy(root,set,arm,history,edition(arm,history));
}
export function inspectPolicy(root,set,arm,history,policy){
  const names=cohort(set);
  assert(/^counted-factoredmodel[a-z]+$/.test(policy));
  const dir=join(root,set,'native',policy);
  const panel=read(join(dir,'panel.json.gz'));
  assert.deepEqual(panel.rows.map(t=>t.code).sort(),names);
  assert.equal(panel.manifest.policy,policy);
  assert.equal(panel.manifest.view,'native');
  for(const t of panel.rows){
    assert.equal(t.view,'native');
    assert.equal(t.policy,policy);
    assert.equal(t.source,panel.manifest.source);
  }
  const {manifest,modules,rows,proof}=collect(dir);
  const code=codeAudit('.',manifest.source,Object.values(modules).flat());
  assert.deepEqual(code.literalMatches,[]);
  return {set,arm,history,manifest,proof,code,records:rows.map(t=>record(dir,t,history))};
}

export function verifyEvent(r,ev,address){
  const {before,after,seal}=ev,{at,command,trial:u}=before;
  assert.equal(digest(before),seal);
  assert.equal(before.prior,at===1?r.opening:r.steps[at-2].after);
  assert.equal(before.level,r.steps[at-1].level);
  assert.deepEqual(command,packet(r.steps[at-1]));
  assert.equal(after.visible,r.steps[at-1].after);
  assert.equal(after.changed,r.steps[at-1].changed);
  const field=u?.derivation?.field?.project;
  if(field?.kind==='address'||after.reply?.field?.kind==='address'){
    assert(address,'Missing address verifier');
    return address(ev);
  }
  if(field){
    assert(field.residual.length<=u.derivation.field.remaining);
    assert(field.branches<=32);
    if(u?.compared)assert.equal(field.residual.length,u.field.cost);
    if(u?.chosen)assert(!u.same&&u.eligible&&!u.busy);
  }
  const answer=after.reply;
  if(!answer?.field)return;
  assert(answer.branches<=32);
  const f=answer.field;
  if(answer.credit)assert(!f.measured);
  if(answer.withdrawn)assert(f.measured&&!answer.issued);
  if(!f.measured)return;
  const actual=u.actualField;
  assert(actual);
  assert.equal(actual.issued,answer.issued);
  assert.equal(actual.forecast.site,f.site);
  // The internal action can be in a perceptual frame. Keep both
  // addresses. The comparison across runs uses the native command.
  assert.equal(actual.command.d,6);
  if(answer.issued)assert(agrees(actual.command,u.proposed));
  const predictions=actual.forecast.expected;
  const survivors=predictions.filter(t=>digest(t.changes)===digest(f.changed));
  assert.deepEqual(survivors.map(t=>t.scope),f.live);
  assert.deepEqual(predictions.filter(t=>!f.live.includes(t.scope)).map(t=>t.scope),
    f.contradicted.map(t=>t[0]));
  for(const [scope,i]of f.contradicted){
    const expected=predictions.find(t=>t.scope===scope).changes;
    assert.notEqual(new Map(f.changed).get(i),new Map(expected).get(i));
  }
}

export function summary(run){
  const {records:rows,manifest,arm,set,history}=run;
  assert.equal(manifest.policy,edition(arm,history));
  assert.equal(manifest.view,'native');
  assert.deepEqual(rows.map(r=>r.code).sort(),cohort(set));
  for(const r of rows){
    check(r);
    assert.equal(r.source,manifest.source);
    assert.equal(r.policy,manifest.policy);
    assert.equal(r.view,manifest.view);
    verifyAdvice(r.advice,r.steps.length,r.won);
    for(const ev of r.events)verifyEvent(r,ev);
  }
  const events=rows.flatMap(t=>t.events);
  const offers=events.map(t=>t.before.trial).filter(t=>t?.derivation?.field);
  const reasons={};
  for(const t of offers){
    const why=t.field?.reason??'not-compared';
    reasons[why]=(reasons[why]??0)+1;
  }
  const receipts=events.map(t=>t.after.reply).filter(t=>t?.field);
  const measurements=receipts.filter(t=>t.field.measured);
  const changes=measurements.filter(t=>t.field.contradicted.length>0&&t.field.live.length);
  const countChoice=count(offers,t=>t.chosen);
  if(arm==='passive'||arm==='reference')assert.equal(countChoice,0);
  if(arm==='reference')assert.equal(offers.length,0);
  const steps=rows.flatMap(r=>r.steps);
  return {games:rows.length,won:sum(rows,t=>t.won),levels:sum(rows,t=>t.levels),
    complete:count(rows,t=>t.finished),gestures:steps.length,cpuUs:sum(rows,t=>t.cpuUs),
    ms:sum(rows,t=>t.decisionAndReturnMs),undo:count(steps,t=>t.action==='undo'),
    reset:count(steps,t=>t.action==='reset'),offers:offers.length,reasons,
    chosen:countChoice,eligible:count(offers,t=>t.eligible),issued:count(receipts,t=>t.issued),
    measured:measurements.length,unexpected:count(receipts,t=>t.field.status==='unexplained-effect'),
    reduced:changes.length,reducedOnPeer:count(changes,t=>!t.issued),
    withdrawn:count(receipts,t=>t.withdrawn),credits:count(receipts,t=>t.credit&&t.issued),
    branches:Math.max(0,...receipts.map(t=>t.branches)),
    ...Object.fromEntries(['inferences','queries','checks','expansions','transitions'].map(k=>[k,sum(rows,t=>t.advice[k])]))};
}

export function contrast(a,b){
  const changes=[];
  for(const x of a.records){
    const y=b.records.find(r=>r.code===x.code);
    for(const key of ['opening','view','levels','seed','memoryDigest'])assert.equal(x[key],y[key]);
    if(x.hash===y.hash){
      assert.equal(x.physical,y.physical);
      continue;
    }
    let j=0;
    while(x.steps[j]&&y.steps[j]&&digest(x.steps[j])===digest(y.steps[j]))j++;
    changes.push({code:x.code,at:j+1,from:x.steps[j],to:y.steps[j],
      delta:y.won-x.won,complete:+y.finished-Number(x.finished),gestures:y.steps.length-x.steps.length});
  }
  return changes;
}
function protocols(set){
  return set==='contact'?['intact','deprived'].flatMap(history=>profiles.map(arm=>({history,arm}))):
    ['reference','passive','joint'].map(arm=>({history:'intact',arm}));
}
export function results(set,runs){
  const protocol=protocols(set);
  assert.equal(runs.length,protocol.length);
  return runs.map((r,i)=>{
    const {arm,history}=r;
    assert.deepEqual({arm,history},protocol[i]);
    assert.equal(set,r.set);
    for(const k of ['source','fingerprint','node'])assert.equal(r.manifest[k],runs[0].manifest[k]);
    const ref=runs.find(t=>t.history===history&&t.arm==='reference');
    const changes=contrast(ref,r);
    if(arm==='passive'||arm==='reference')assert.equal(changes.length,0);
    if(arm==='direct'){
      const joint=runs.find(t=>t.history===history&&t.arm==='joint');
      assert.deepEqual(contrast(joint,r),[]);
    }
    return {history,arm,changes,...summary(r)};
  });
}
export function examine(root,set){
  const runs=protocols(set).map(({arm,history})=>inspect(root,set,arm,history));
  return {set,runs,comparison:results(set,runs)};
}
export async function reproduce(input,replay=false){
  const {set,runs,comparison}=read(input);
  assert.deepEqual(results(set,runs),comparison);
  if(!replay)return;
  return replayRuns(runs);
}
export async function replayRuns(runs){
  const check=await validate(runs.flatMap(t=>t.records));
  let n=0;
  for(const run of runs){
    const replies=check.runs.slice(n,n+run.records.length).map((t,i)=>{
      const r=run.records[i];
      assert.equal(t.physical,r.physical);
      assert.deepEqual(t.reached,r.reached);
      return t;
    });
    const steps=sum(replies,t=>t.count);
    const proof={runs:replies,records:replies.length,distinct:replies.length,steps,executed:steps};
    assert.equal(digest(proof),run.proof);
    n+=replies.length;
  }
  return {n,distinct:check.distinct,steps:check.steps,executed:check.executed};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,root,set,output]=process.argv.slice(2);
  if(mode==='build'){
    const data=examine(root,set);
    save(output,data);
    for(const t of data.comparison)
      console.log(t.history,t.arm,t.won,t.gestures,t.offers,t.issued,t.changes.map(d=>d.code+'@'+d.at));
  }else{
    assert(mode==='check'||mode==='replay');
    console.log(await reproduce(root,mode==='replay')??'Checked');
  }
}
