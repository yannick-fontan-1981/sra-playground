// Reused by the examiner. All measurements happen after autonomous play.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {reportCost} from './reconstruct.mjs';
import {confirm} from './inquiry-native-verdict.mjs';
import {auditCheck} from './window-results.mjs';
import {silent} from './contrast-study.mjs';
import {names,policies} from './retention-study.mjs';
import {asset as old} from './influence-results.mjs';

export const source='ddb4b75b4762d2bb953066ae28f4f79b7a98b5b1';
export const asset='docs/unified/evidence/U849b-native.json.gz';
const same=(a,b)=>digest([a])===digest([b]);
function series(a){
  a=a.toSorted((x,y)=>x-y);
  const q=p=>a[Math.ceil(a.length*p)-1]??0;
  return {n:a.length,sum:sum(a),median:q(.5),p95:q(.95),max:q(1)};
}


function delta(a,b,read){
  for(let i=0;i<Math.max(a.events.length,b.events.length);i++){
    const x=read(a.events[i]),y=read(b.events[i]);
    if(!same(x,y))return {at:i+1,model:x??null,control:y??null};
  }
  return null;
}
const count=(a,f)=>a.filter(f).length;
function compareTo(path,arms){
  const archive=read(path);
  return new Map(archive.items.filter(t=>arms.includes(t.arm))
    .map(({origin,result:r,arm})=>[origin.code+'/'+arm,{won:r.won,steps:r.steps.length,hash:r.hash,seal:r.seal}]));
}
function sumCost(events){
  const out={};
  for(const e of events)for(const [k,v]of Object.entries(reportCost(e).spent))out[k]=(out[k]??0)+v;
  return out;
}
// Reconstruct the public prefixes from the study rather than importing
// the proposer or asking it whether it would still recommend its move.
const diff=(a,b)=>a.flatMap((v,i)=>v===b[i]?[]:[i]);
const toggle=(a,mask)=>a.map((v,i)=>mask.includes(i)?1-v:v);
function previousTouches(r,i,p){
  assert(i>0&&!r.events[i-1].review.credit);
  const {effects,sources,recipients}=p;
  assert.equal(effects.length,2);
  assert.equal(new Set(effects.map(e=>e.index)).size,2);
  for(const [j,e]of effects.entries()){
    const c=r.events[i-1+j].proof.command;
    assert.deepEqual(c,{d:6,p:sources[e.index]});
    assert.equal(e.input.length,sources.length);
    assert.equal(e.output.length,recipients.length);
    assert.deepEqual(e.changes,diff(e.output,e.reply));
    if(j){
      assert.deepEqual(e.input,toggle(effects[j-1].input,[effects[j-1].index]));
      assert.deepEqual(e.output,effects[j-1].reply);
    }
  }
  return {controls:sources,readouts:recipients,history:effects.slice(),
    input:toggle(effects.at(-1).input,[effects.at(-1).index]),output:effects.at(-1).reply};
}

function validateContrast(s,e,v,f){
  const a=e.proof.project.uses;
  const {path,index,input,output,intended,changes}=v;
  assert(a.probe&&path.length===1&&intended===null);
  const prior=s.history.filter(t=>t.index===index);
  assert(prior.length);
  assert.deepEqual(toggle(s.output,changes),output);
  if(a.contrast){
    const x=a.contrast;
    assert.deepEqual(f.challenge,x);
    assert.deepEqual(x.question,s.question);
    assert(!s.history.some(e=>same(e.input,input)));
    assert(x.open.length&&x.open.length<s.output.length);
    assert.deepEqual(x.open,s.output.flatMap((v,i)=>v===x.goal?[]:[i]));
    assert.deepEqual(x.question.avoid,[1-x.goal]);
    assert(prior.every(r=>same(changes,r.changes)));
    assert(changes.every(j=>s.output[j]!==x.goal));
    assert(e.proof.attempts.some(t=>t.contrast?.path?.includes('contrast')));
  }else{
    assert.deepEqual(f.restore,a.repair);
    const previous=s.history.at(-1);
    assert.equal(previous.index,index);
    assert.deepEqual(previous.input,input);
    assert.deepEqual(previous.output,output);
    assert.deepEqual(previous.changes,changes);
    assert(s.lost);
  }
}
function examine(s,e,record,options){
  const {proof:p,applied,review}=e;
  const {path,index,input,changes,output,intended}=p.project.uses.operation;
  assert.deepEqual(p.project.steps,path.map(i=>({d:6,p:s.controls[i]})));
  assert.equal(index,path[0]);
  const f=p.forecasts.find(v=>v.operated===index);
  assert.deepEqual(f.input,input);
  assert.deepEqual(f.readouts,output);
  assert.deepEqual(f.at,s.readouts);
  assert.deepEqual(input,toggle(s.input,[index]));
  const a=p.project.uses;
  const probe=a.probe;
  assert.equal(f.probe,probe);
  assert.equal(f.inquiry,a.inquiry);
  if(a.continuation){
    assert(a.probe&&a.inquiry);
    assert.deepEqual(f.continuation,a.continuation);
    s.question=a.continuation;
  }
  if(a.contrast||a.repair)validateContrast(s,e,a.operation,f);
  else if(probe){
    assert(!s.history.some(t=>t.index===index));
    assert.equal(output,null);
    assert.equal(intended,null);
    assert.equal(path.length,1);
  }else{
    let m=s.input,n=s.output;
    for(const [k,i]of path.entries()){
      const prior=s.history.filter(t=>t.index===i);
      const exact=prior.filter(t=>same(t.input,m)&&same(t.output,n));
      const compatible=exact.length?exact:prior;
      assert(compatible.length&&compatible.every(t=>same(t.changes,compatible[0].changes)));
      m=toggle(m,[i]);n=toggle(n,compatible[0].changes);
      if(!k){assert.deepEqual(compatible[0].changes,changes);assert.deepEqual(output,n)}
    }
    assert(n.every(v=>v===intended));
  }
  const entry={...record,issued:!!applied,command:p.project.steps[0],probe,
    index,path,input,changes,output,intended,contrast:!!a.contrast,repair:!!a.repair,credit:!!review?.credit,spent:reportCost(e).spent};
  if(!applied){assert(p.lack);return entry}
  const investigation=probe&&(changes===null||!!options.independentTrials);
  assert.equal(a.inquiry,investigation);
  assert.equal(applied.cost.spent.probes-p.cost.spent.probes,Number(probe));
  assert.equal(applied.cost.spent.investigations-p.cost.spent.investigations,Number(investigation));
  const v=review.reads.find(t=>t.relation==='response');
  entry.status=v.status;
  if(review.credit){assert(v.terminal&&!v.actual&&v.status==='unmeasured');return entry}
  if(v.stop){entry.stop=v.stop;return entry}
  const b=v.actual;
  assert.deepEqual(b.input,input);
  assert.deepEqual(b.delta,diff(s.output,b.output));
  assert.equal(v.status,changes===null||same(output,b.output)?'confirmed':'contradicted');
  s.lost=!!v.revision?.lost?.length;
  if(a.repair)entry.restored=v.revision.restored;
  entry.measured=b;
  s.history.push({input:s.input,output:s.output,reply:b.output,index,changes:b.delta});
  s.input=b.input;s.output=b.output;
  return entry;
}

function describe(r,control,options){
  const credits=[],groups=[],actions=[],memory=[],retests=[],reserve=[];
  let s;
  for(const [i,e]of r.events.entries()){
    auditCheck(e);
    const at=i+1,p=e.proof;
    const obs=e.review?.reads.find(t=>t.relation==='response');
    if(obs?.retention){
      const v=obs.retention;
      assert(e.review.credit&&obs.terminal&&obs.status==='unmeasured');
      assert.deepEqual(Object.keys(v).sort(),['control','disputed','formation','indicator','kept','origin']);
      assert.equal(v.kept,!options.cutRecallLink);
      assert(!v.disputed||options.keepStructure);
      for(const d of [v.control,v.indicator])assert.deepEqual(Object.keys(d).sort(),['alphabet','shape']);
      memory.push({at,disputed:v.disputed,kept:v.kept,formation:v.formation});
    }
    if(p.formation?.prior){
      const t=p.formation.prior;
      assert(memory.at(-1)?.kept);
      assert.equal(t.reserve,t.facts.every(v=>v.fits));
      reserve.push({at,...t});
      if(t.reserve)assert.equal(p.missing.match,'investigation-deferred');
    }
    for(const x of p.attempts)if(x.contrast)retests.push({at,...x.contrast});
    const a=obs?.revision?.population;
    if(a){
      const {relation,work,stop}=a;
      groups.push({at,work,stop:stop??null,relation:relation??a.recall??null,effects:a.effects??[],
        carried:!!a.recall,stopped:a.recall?.stop??null});
      if(a.recall){
        assert(memory.at(-1)?.kept);
        if(!stop)assert(a.effects.every(t=>!t.changes.length)&&a.recall.path.includes('reopen-effect'));
      }
      if(!stop)s=previousTouches(r,i,a);
    }
    if(p.project?.uses?.operation){
      assert(s);
      actions.push(examine(s,e,{at},options));
    }
    if(e.review?.credit){credits.push(at);s=undefined}
  }
  return {won:r.won,steps:r.steps.length,credits,groups,actions,memory,retests,reserve,
    same:r.hash===control.hash,gain:r.won-control.won,extra:r.steps.length-control.steps.length,
    cost:sumCost(r.events),before:delta(r,control,e=>e?.proof.command)};
}
export function report(batch){
  const t=confirm(batch,{source,names,arms:policies,exact:false});
  const archive=compareTo(old,['model','alone']);
  const codes=silent(),cases=[],stats={};
  for(const {code}of t.audit){
    const runs=Object.fromEntries(batch.items.filter(t=>t.origin.code===code).map(v=>[v.arm,v.result]));
    const ref=archive.get(code+'/model'),solo=archive.get(code+'/alone');
    assert.equal(ref.seal,runs.prior.seal);
    assert.equal(solo.seal,runs.legacy.seal);
    const local=codes.includes(code),all={};
    for(const [k,r]of Object.entries(runs)){
      all[k]=describe(r,['alone','legacy'].includes(k)?runs.legacy:runs.prior,policies[k].opportunity);
    }
    cases.push({code,local,all,interaction:all.model.gain-all.alone.gain});
  }
  const charge=t=>!t?0:t.inspected+t.links+t.comparisons+t.constraints+t.formed;
  for(const k of names){
    const a=cases.map(t=>t.all[k]),b=cases.filter(t=>t.local).map(t=>t.all[k]);
    const groups=a.flatMap(t=>t.groups),actions=a.flatMap(t=>t.actions);
    const times=batch.items.filter(t=>t.arm===k&&codes.includes(t.origin.code)).flatMap(t=>t.result.times);
    stats[k]={same:count(a,t=>t.same),changed:count(a,t=>!!t.before),
      gain:sum(a,t=>Math.max(0,t.gain)),loss:sum(a,t=>Math.max(0,-t.gain)),
      extra:sum(a,t=>t.extra),won:sum(b,t=>t.won),steps:sum(b,t=>t.steps),
      starts:count(b,t=>t.won>0),groups:groups.length,links:count(groups,t=>!t.stop),
      generation:sum(groups,t=>charge(t.work)+charge(t.relation?.work)+charge(t.relation?.composition)),
      retest:count(actions,t=>t.issued&&t.contrast),restored:count(actions,t=>t.restored),
      recovered:count(groups,t=>t.carried&&!t.stop),saved:sum(a,t=>count(t.memory,s=>s.kept)),
      reserved:sum(a,t=>count(t.reserve,s=>s.reserve)),
      extraFormation:sum(a,t=>sum(t.retests,v=>charge(v.work)+charge(v.composition))+
        sum(t.memory,v=>charge(v.formation))+sum(t.reserve,v=>charge(v.work))),
      considered:actions.length,issued:count(actions,t=>t.issued),probes:count(actions,t=>t.issued&&t.probe),
      applied:count(actions,t=>t.issued&&!t.probe),credits:count(actions,t=>t.credit),
      consider:series(times.map(t=>t.consider)),generate:series(times.map(t=>t.inside.generation??0)),
      revise:series(times.map(t=>t.inside.revision))};
  }
  return {data:t.data,audit:t.audit,cases,stats};
}
// The campaign exceeds the single-string limit of Node. Four ordered
// stripes retain every decision and its seal in the original index.
export const parts=Array.from({length:4},(_,i)=>asset.replace('-native','-stripe-'+i));
export function loadBatch(){
  const {index,linkage,stripes}=read(asset);
  assert.deepEqual(stripes,parts);
  const sets=parts.map(p=>read(p));
  assert.equal(sum(sets,t=>t.length),index.plan.length);
  const items=index.plan.map((_,i)=>sets[i%parts.length][Math.floor(i/parts.length)]);
  return {index,items,linkage};
}
function storeBatch(batch,report){
  for(const [i,file]of parts.entries())save(file,batch.items.filter((_,j)=>j%parts.length===i));
  save(asset,{index:batch.index,linkage:batch.linkage,stripes:parts,report});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const root=process.argv[2];
  if(root)assert(!existsSync(asset));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:loadBatch();
  const summary=report(batch);
  if(root)storeBatch(batch,summary);
  assert.equal(digest(read(asset).report),digest(summary));
  for(const arm of names){
    const {complete,won,steps,maxBranches}=summary.data[arm].all;
    const x=summary.stats[arm];
    console.log(arm,complete,won,steps,maxBranches,x.won,x.same,x.gain,x.loss,x.recovered,x.retest,x.restored);
  }
  console.log('verified',digest(summary));
}
