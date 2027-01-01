// Reused by the examiner. All measurements happen after autonomous play.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {reportCost} from './reconstruct.mjs';
import {confirm} from './inquiry-native-verdict.mjs';
import {matchRight,asset as previous} from './contrast-results.mjs';
import {silent} from './contrast-study.mjs';
import {names,policies} from './reuse-study.mjs';

export const source='573fd5672b3d8a342704c226d60fe62b88ef8079';
export const asset='docs/unified/evidence/U839b-native.json.gz';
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
const zero={search:0,walks:0,edges:0,investigations:0,probes:0,tests:0};
const balance=()=>({...zero});
const bill=(due,t)=>Object.keys(due).forEach(k=>due[k]+=t[k]);
export function track(r){
  const episodes=[],credits=[],updates=[],uses=[],signals=[];
  const charges=balance(),total=balance();
  let local=balance(),born=1,arms=0;
  for(const [j,e] of r.events.entries()){
    const {proof:p,review:z,applied:a}=e;
    const t=reportCost(e);
    bill(local,t.spent);bill(total,t.spent);
    const u=p.project?.uses,v=z?.reads?.find(t=>t.relation==='response');
    assert(t.branches<=32);
    if(p.inputs.includes('response')){
      bill(charges,t.spent);
      if(p.command)assert(v);
      if(v?.revision?.transfer?.witness)updates.push({at:j+1,...v.revision.transfer});
      if(u){
        const cost=a?.cost?.spent;
        const q=p.forecasts[0];
        assert.equal(p.requests[0].effect,'apply-change');
        assert.deepEqual(q.from,u.from);assert.deepEqual(q.at,u.expected);
        assert.equal(q.within,1);assert(q.alternative.includes('silent'));
        if(a){
          assert.equal(cost.investigations-p.cost.spent.investigations,Number(u.inquiry));
          assert.equal(cost.probes-p.cost.spent.probes,Number(u.probe));
          if(!u.probe){
            assert.equal(u.mode,'move');
            assert(p.project.steps.length>1);
            assert(p.project.basis[0].observed>1);
          }
          if(z.credit)assert(v.terminal&&v.status==='unmeasured');
          else if(v.status==='confirmed'&&u.mode==='move')assert.deepEqual(v.actual.to,u.expected);
        }else assert(!p.command&&p.lack);
        const transfer=v?.revision?.continuity;
        if(transfer?.proposal){
          assert(!transfer.marked&&transfer.eligible&&transfer.options.length===1);
          if(transfer.before.uses===0)assert.equal(v.status,'contradicted');
        }
        const T=p.attempts[0];
        assert(t.spent.search>=T.expanded);
        if(T.resumed)assert.equal(T.expanded,0);
        uses.push({at:j+1,control:p.command??null,source:u.from,target:u.destination,
          predicted:q.change,expected:q.at,inquiry:u.inquiry,probe:u.probe,
          status:v?.status,credit:!!z?.credit,stop:v?.stop,outcome:v?.actual,resumed:T.resumed,
          update:transfer&&{offers:transfer.options?.length??null,reassigned:!!transfer.proposal,
            matches:transfer.before?.matches},spent:t.spent});
      }
      if(p.command&&!u){
        // The first reading can itself have incurred a prior charge.
        for(const k of ['investigations','probes'])assert.equal(a.cost.spent[k]-p.cost.spent[k],1);
        signals.push(j+1);
      }
    }
    if(z?.credit||j===r.events.length-1){
      if(z?.credit)credits.push(j+1);
      episodes.push({born,end:j+1,spent:local,credit:!!z?.credit});
      born=j+2;local=balance();
    }
    arms=Math.max(arms,t.branches);
  }
  return {won:r.won,steps:r.steps.length,signals,updates,uses,credits,episodes,
    arms,total,charges,stop:r.events.at(-1)?.proof.lack};
}

export function report(batch){
  const t=confirm(batch,{source,names,arms:policies,exact:false});
  const codes=silent(),old=read(previous).items.filter(t=>t.arm==='model');
  const cases=[],stats={};
  for(const {origin:{code},result:r}of old){
    const runs=Object.fromEntries(batch.items.filter(t=>t.origin.code===code).map(v=>[v.arm,v.result]));
    const {model,prior,ordinary,uniform,bothoff,withheld,masked}=runs;
    assert.equal(r.hash,prior.hash);assert.equal(r.seal,prior.seal);
    const silent=codes.includes(code);
    const all={};
    for(const [arm,b]of Object.entries(runs)){
      const local=track(b);
      const command=delta(model,b,e=>e?.proof.command);
      const request=delta(model,b,e=>e?.proof.requests.map(q=>q.test));
      const forecast=delta(model,b,e=>e?.proof.forecasts.map(q=>q.change));
      const gain=b.won-r.won;
      all[arm]={...local,command,request,forecast,gain,
        changed:b.hash!==r.hash,same:b.hash===model.hash,seal:b.seal===model.seal};
      if(!silent)assert.equal(local.uses.length,0);
    }
    const after=all.model.uses.find(t=>t.control);
    const carrier=all.model.uses.find(t=>t.control&&t.predicted==='relocation-of-linked-content');
    const right=after&&matchRight(model,withheld,after.at-1);
    const restored=carrier&&matchRight(model,masked,carrier.at-1);
    if(!after)assert.equal(model.seal,withheld.seal);
    if(!carrier)assert.equal(model.seal,masked.seal);
    cases.push({code,silent,right,restored,all,interaction:model.won-ordinary.won-uniform.won+bothoff.won});
  }
  assert.equal(cases.length,40);
  for(const arm of names){
    const local=cases.filter(t=>t.silent).map(t=>t.all[arm]);
    const rows=cases.map(t=>t.all[arm]),uses=local.flatMap(r=>r.uses).filter(p=>p.control);
    const samples=batch.items.filter(t=>t.arm===arm&&codes.includes(t.origin.code)).map(t=>t.result);
    const times=samples.flatMap(t=>t.times);
    const builds=samples.flatMap(t=>t.events.flatMap(e=>e.proof.attempts.map(t=>t.formation).filter(Boolean)));
    const work=balance();
    for(const t of local)bill(work,t.total);
    stats[arm]={same:count(rows,t=>t.same),stable:count(rows,t=>t.seal),
      change:count(rows,t=>t.changed),other:count(cases,t=>!t.silent&&t.all[arm].changed),
      gain:sum(rows,t=>Math.max(0,t.gain)),loss:sum(rows,t=>Math.max(0,-t.gain)),
      won:sum(local,t=>t.won),starts:count(local,t=>t.won),steps:sum(local,t=>t.steps),
      proposals:sum(builds,t=>t.formed),peak:Math.max(0,...builds.map(t=>t.peak)),
      anchors:sum(local,t=>t.updates.length),active:count(local,t=>t.uses.some(y=>y.control)),
      applications:uses.length,confirmed:count(uses,t=>t.status==='confirmed'),
      contradicted:count(uses,t=>t.status==='contradicted'),usesProbe:count(uses,t=>t.probe),
      credits:count(uses,t=>t.credit),resumed:count(uses,t=>t.resumed>0),work,
      choice:series(times.map(t=>t.consider)),
      generation:series(times.map(t=>t.inside.generation??0)),
      revision:series(times.map(t=>t.inside.revision))};
  }
  return {data:t.data,audit:t.audit,stats,cases};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const root=process.argv[2];
  if(root)assert(!existsSync(asset));
  const batch=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(asset);
  const summary=report(batch);
  if(root)save(asset,{...batch,report:summary});
  assert.equal(digest(read(asset).report),digest(summary));
  for(const arm of names){
    const {complete,won,steps,maxBranches}=summary.data[arm].all;
    const x=summary.stats[arm];
    console.log(arm,complete,won,steps,maxBranches,x.applications,x.won,x.same,x.gain,x.loss);
  }
  console.log('verified',digest(summary));
}
