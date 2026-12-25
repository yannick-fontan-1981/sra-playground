// Reconstruct the hypothesized relation before the gesture, then
// test its predicted scope, effect and sufficiency on native observations.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {join} from 'node:path';
import {read,digest,save,sum} from './harness.mjs';
import {collect} from './factored-results.mjs';
import {replay} from './replay.mjs';
import {audits} from './public-audits.mjs';
import {scopeFor} from './teach-locality.mjs';
import {withdrawals} from '../../src/gsa/factors/editions.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan,midpoint} from '../../src/gsa/factors/scene.mjs';
import {regularities,partitions,implied} from '../../src/gsa/factors/regularities.mjs';
import {offer,reflect,remaining} from '../../src/gsa/factors/insets.mjs';
import {inspect as inspectField,observe as observeField,chance} from '../../src/gsa/factors/autonomy.mjs';
import {different} from '../../src/gsa/factors/interventions.mjs';

const plain=x=>JSON.parse(JSON.stringify(x));
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function confirm(t,options){
  const {model,sites,values,allowed,index,scope,prediction,wrong,provisional,path}=t;
  const {chosen,points}=model;
  assert.equal(points.length,sites.length);
  const ranked=regularities(model.values,partitions(points,options),options);
  assert.deepEqual(plain(ranked[0]),chosen);
  assert(chosen.bits>0&&!chosen.missing);
  if(chosen.errors)assert(model.source&&!options.noCarry);
  assert.deepEqual(allowed,model.values.map((x,k)=>[chosen.proposals[k]??x]));
  assert.deepEqual(scope,[index]);
  assert.deepEqual(wrong,different(values,allowed.map(a=>a[0])));
  assert.equal(index,wrong[0]);
  assert.deepEqual(path,wrong);
  assert.equal(provisional,!t.evidence.length&&t.estimate.confidence<=.5);
  const step=values.slice();step[index]=allowed[index][0];
  assert.deepEqual(step,prediction);
  return wrong.length===1;
}
export function verifyRoute(row,chain,i){
  const start=chain.get(i);
  if(!start||start.t.path.length!==start.t.wrong.length)return false;
  const {values,sites,path,allowed}=start.t;
  const state=values.slice();
  for(const [j,k] of path.entries()){
    const test=chain.get(i+j),target=row.steps[i+j];
    if(!test||!target||target.level!==start.level||target.action!==6||!target.point)return false;
    if(!equal(midpoint(sites[k]),[target.point.x,target.point.y])||!equal(test.t.sites,sites)||
      !equal(test.t.values,state)||!equal(test.t.allowed,allowed))return false;
    state[k]=allowed[k][0];
    const end=j+1===path.length;
    if(end!==test.credit||!end&&!equal(state,test.after))return false;
  }
  return true;
}
export async function verify(row,decisions,policy,visit=replay){
  const options=configuration(policy);
  const {code,hash,won}=row,events=[],fields=[],chain=new Map();
  if(!decisions.some(d=>d.modeling?.question?.regularity||d.modeling?.question?.field))return {code,hash,won,events,fields};
  assert(options.regular);
  const transmitted={},autonomy=withdrawals(policy).includes('autonomy')?undefined:scopeFor(code);
  let e;
  const checked=await visit(row,(before,after,i,x)=>{
    const level=x.level,d=decisions[i],q=d.modeling?.question;
    const opening=!i||row.steps[i-1].level!==level;
    if(!opening&&x.action!==6)return;
    const s=scan(before.frame),menu=before.availableActionIds;
    if(opening){
      e={tried:new Map(),transmitted,autonomy};
      if(menu.includes(6))e.implicit=implied(s,{...options,restored:options.noCarry?undefined:transmitted.regularity});
    }
    const credit=after.levelsCompleted>before.levelsCompleted;
    if(x.action!==6)return;
    const n=credit?undefined:scan(after.frame);
    const batch=inspectField(e,s,menu,[x.point.x,x.point.y],remaining);
    assert.deepEqual(batch?.proof,q?.field);
    const checkField=()=>{
      const truth=observeField(e,batch?.requests,n,remaining);
      assert.deepEqual(truth,d.modelReceipt?.scopeReadings);
      for(const [j,forecast]of (batch?.proof??[]).entries()){
        const {mask,confidence,initial,conditional}=forecast;
        fields.push({i,mask,confidence,initial,conditional,local:chance(undefined,mask).confidence,outcome:truth[j]});
      }
    };
    const t=q?.regularity??q?.projection;
    if(!t)return checkField();
    const actual=q.regularity===t;
    assert.equal(x.action,6);
    const plans=[];
    offer(s,menu,options,e,plans);
    const plan=plans.find(p=>!!p.reconcile.issue===actual&&equal(p.command.p,[x.point.x,x.point.y])&&
      equal(plain(p.reconcile.proof),t));
    assert(plan,'failed to reconstruct proposal before the intervention');
    checkField();
    const proof=reflect(e,{plan,ref:d.source},n,credit,d.after);
    assert.deepEqual(proof&&plain(proof),d.modelReceipt.interpretation);
    if(!actual)return;
    const finish=confirm(t,options);
    const a=n&&remaining(n,t.sites);
    const observable=a?.every(x=>x!=null),changed=observable?different(t.values,a):null;
    const event={level,i,opening,credit,finish,claim:t.path.length,obligations:t.wrong.length,
      type:t.model.chosen.operation,origin:t.model.source,exceptions:t.model.chosen.except.length,
      correct:observable?equal(a,t.prediction):null,scope:observable?equal(changed,t.scope):null,
      score:t.estimate.confidence,provisional:t.provisional};
    events.push(event);
    chain.set(i,{t,after:a,level,credit,event});
  });
  for(const [i,{event}]of chain)event.accepted=verifyRoute(row,chain,i);
  return {code,hash,won,events,fields,checked};
}
export function aggregate(rows){
  const all=rows.flatMap(t=>t.events),n=f=>all.filter(f).length;
  const samples=rows.flatMap(t=>t.fields).filter(x=>x.outcome!==null);
  const loss=k=>samples.length?sum(samples,t=>(t[k]-Number(t.outcome==='alone'))**2)/samples.length:null;
  const fields={known:samples.length,decisions:rows.filter(t=>t.fields.length).length,alone:samples.filter(x=>x.outcome==='alone').length,
    error:loss('confidence'),initial:loss('initial'),tree:loss('conditional'),local:loss('local')};
  return {fields,worlds:rows.filter(t=>t.events.length).map(t=>t.code),
    replayed:sum(rows,r=>r.checked?.count??0),interventions:all.length,
    known:n(t=>t.scope!==null),local:n(t=>t.scope),predicted:n(t=>t.correct),
    finish:n(t=>t.finish),credited:n(t=>t.credit),right:n(t=>t.finish&&t.credit),
    routes:n(t=>t.accepted),openings:n(t=>t.opening&&t.accepted),
    longest:Math.max(0,...all.filter(t=>t.accepted).map(t=>t.claim))};
}
export async function inspect(folder,visit=replay){
  const {manifest,proof,rows:source}=collect(folder),rows=[];
  const policy=manifest.policy.replace(/^counted-/,'');
  for(const row of source){
    const list=read(join(folder,row.code+'.json.gz')).receipt.unified.decisions;
    rows.push(await verify(row,list,policy,visit));
  }
  return {manifest,proof,summary:aggregate(rows),rows,hash:digest(rows)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [file,...folders]=process.argv.slice(2),show=folders[0]==='--show';
  const arms=show?read(file):[],audit=audits();
  if(!show)for(const name of folders)arms.push(await inspect(name,audit.visit));
  for(const arm of arms){
    assert.equal(digest(arm.rows),arm.hash);
    assert.deepEqual(aggregate(arm.rows),arm.summary);
    console.log(arm.manifest.policy,arm.manifest.view,arm.summary);
  }
  if(!show){console.log(audit.counts);save(file,arms)}
}
