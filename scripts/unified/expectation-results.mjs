// Reused by the examiner. All measurements happen after autonomous play.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {read,save,digest,sum} from './harness.mjs';
import {frozenBatch} from './open-batches.mjs';
import {reportCost} from './reconstruct.mjs';
import {confirm} from './inquiry-native-verdict.mjs';
import {matchRight} from './contrast-results.mjs';
import {asset as previous} from './reuse-results.mjs';
import {silent} from './contrast-study.mjs';
import {names,policies} from './expectation-study.mjs';

export const source='6a4a2b204930af7d27e74b3d0f624854fc617bbf';
export const asset='docs/unified/evidence/U841b-native.json.gz';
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
const sensor=e=>e.proof.attempts.find(t=>t.roles)?.roles;
const response=e=>e.review?.reads.find(t=>t.relation==='response');
const lineage=e=>response(e)?.revision?.continuity;
const scope=e=>lineage(e)?.inference;
const inside=(p,[x,y,a,b])=>p&&x<=p[0]&&p[0]<=a&&y<=p[1]&&p[1]<=b;

// A move before the destination cannot falsify a conjecture about that
// destination. Only use the rejected address if actually tried in the
// other arm, with an identical public prefix up to the decision.
export function localEffect(item,other){
  const t=response(other),c=other.proof.command;
  if(!t||!c||t.terminal)return 'unmeasured';
  if(item.point){
    if(!same(c.p,item.point)||!Number.isInteger(t.actual?.target))return 'unmeasured';
    return t.actual.target?'contradiction':'consistent';
  }
  if(!inside(t.actual?.to,item.box))return 'premature';
  return 'arrival-only';
}
function sameStart(a,b,i){
  assert.equal(a.opening,b.opening);
  assert.equal(a.seed,b.seed);
  assert.deepEqual(a.events.slice(0,i),b.events.slice(0,i));
  assert.deepEqual(a.events[i].before,b.events[i].before);
}
export function cutDetail(model,withdrawn,index){
  sameStart(model,withdrawn,index);
  const x=model.events[index],y=withdrawn.events[index];
  assert.deepEqual(x.proof,y.proof);
  assert.deepEqual(x.applied,y.applied);
  assert.deepEqual(x.review.cost,y.review.cost);
  assert.deepEqual(lineage(x),lineage(y));
  assert(scope(x)?.emphasis&&lineage(x).proposal);
  assert.equal(response(y).stop,'role-influence-withheld');
  return digest([x.proof,x.applied,x.review.cost,lineage(x)]);
}
export function pairChoice(model,watch,index){
  sameStart(model,watch,index);
  const x=model.events[index],y=watch.events[index];
  const q=x.proof.decision.issue;
  assert(q.changed&&sensor(x).subjects.includes(q.from)&&!sensor(x).subjects.includes(q.to));
  assert.deepEqual(q,y.proof.decision.issue);
  assert.deepEqual(sensor(x),sensor(y));
  assert.deepEqual(q.proposed,x.proof.command);
  assert.deepEqual(q.prior,y.proof.command);
  return {at:index+1,prior:q.prior,proposed:q.proposed,
    priorEffect:response(y)?.actual??null,effect:response(x)?.actual??null,
    test:localEffect(sensor(x).items[q.from],y)};
}
function questionData(r){
  const credits=[],calls=[],decisions=[],provenance=[],revivals=[];
  const work={inspected:0,comparisons:0,links:0,formed:0,invalidations:0,peak:0,cuts:0};
  function account(s){
    if(!s)return;
    for(const k of ['inspected','comparisons','links','formed','invalidations'])work[k]+=s[k];
    work.peak=Math.max(work.peak,s.peak);
    work.cuts+=Number(!!s.cuts.length);
  }
  for(const [i,e]of r.events.entries()){
    const a=sensor(e),b=scope(e),d=e.proof.decision.issue;
    if(d?.changed)decisions.push({at:i+1,...d,carried:same(d.proposed,e.proof.command)});
    if(e.review?.credit)credits.push(i+1);
    const revival=response(e)?.revision?.revival;
    if(revival)revivals.push({at:i+1,...revival});
    for(const v of [a,b].filter(Boolean)){
      account(v.work);account(v.answer?.work);account(v.answer?.proof?.work);
      if(!v.question)continue;
      if(v===b){
        assert(!lineage(e).marked&&lineage(e).options.length===1);
        if(v.question.known.includes('other-event')){
          assert(credits.length&&v.origin.confirmed);
          provenance.push({at:i+1,...v.origin});
        }
      }
      const t=v.answer;
      if(t?.permission)assert.equal(t.path.at(-1),v.question.relation);
      calls.push({at:i+1,relation:v.question.relation,origin:v.question.origin,
        facts:v.question.known,mode:t?.way??null,chain:t?.path??null,
        granted:!!v.emphasis,spent:reportCost(e).spent});
    }
  }
  assert.equal(credits.length,r.won);
  return {credits,calls,work,decisions,provenance,revivals};
}
export function report(batch){
  const t=confirm(batch,{source,names,arms:policies,exact:false});
  const codes=silent(),old=read(previous).items.filter(t=>t.arm==='model');
  const cases=[],stats={};
  for(const {origin:{code},result:r}of old){
    const runs=Object.fromEntries(batch.items.filter(t=>t.origin.code===code).map(v=>[v.arm,v.result]));
    const {model,prior,plain,join,expect,watch,recall,choice}=runs;
    assert.equal(r.hash,prior.hash);assert.equal(r.seal,prior.seal);
    const active=codes.includes(code),all={};
    for(const [arm,b]of Object.entries(runs)){
      const x=questionData(b);
      const command=delta(model,b,e=>e?.proof.command);
      const request=delta(model,b,e=>e&&[sensor(e)?.question,scope(e)?.question]);
      const changed=b.hash!==prior.hash;
      if(!active)assert(!x.calls.length);
      all[arm]={...x,command,request,won:b.won,steps:b.steps.length,
        stopped:b.events.at(-1)?.proof.lack??null,
        gain:b.won-prior.won,changed,same:b.hash===model.hash};
    }
    const at=model.events.findIndex(e=>e.proof.decision.issue?.changed&&e.proof.command);
    const back=model.events.findIndex(e=>scope(e)?.emphasis&&lineage(e)?.proposal);
    const right=at<0?null:matchRight(model,choice,at);
    const used=back<0?null:cutDetail(model,recall,back);
    if(at<0)assert.equal(model.seal,choice.seal);
    if(back<0)assert.equal(model.seal,recall.seal);
    const pair=at>=0&&(back<0||back>=at)?pairChoice(model,watch,at):null;
    const influence={M:join.won-plain.won,R:expect.won-plain.won,both:model.won-plain.won,
      afterR:model.won-expect.won,afterM:model.won-join.won};
    cases.push({code,active,all,influence,interaction:model.won-join.won-expect.won+plain.won,
      right,used,pair});
  }
  assert.equal(cases.length,40);
  for(const arm of names){
    const rows=cases.map(t=>t.all[arm]),local=cases.filter(t=>t.active).map(t=>t.all[arm]);
    const calls=local.flatMap(r=>r.calls),decisions=local.flatMap(r=>r.decisions);
    const times=batch.items.filter(t=>t.arm===arm&&codes.includes(t.origin.code))
      .flatMap(t=>t.result.times);
    const work={};
    for(const k of Object.keys(local[0].work))work[k]=k==='peak'?
      Math.max(...local.map(r=>r.work[k])):sum(local,r=>r.work[k]);
    stats[arm]={same:count(rows,t=>t.same),changed:count(rows,t=>t.changed),
      gain:sum(rows,t=>Math.max(0,t.gain)),loss:sum(rows,t=>Math.max(0,-t.gain)),
      won:sum(local,t=>t.won),starts:count(local,t=>t.won),steps:sum(local,t=>t.steps),
      calls:calls.length,consulted:count(calls,t=>t.mode),
      multi:count(calls,t=>t.chain?.length>1),granted:count(calls,t=>t.granted),
      acted:count(decisions,r=>r.carried),memory:sum(local,t=>t.provenance.length),
      work,choice:series(times.map(t=>t.consider)),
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
    console.log(arm,complete,won,steps,maxBranches,x.acted,x.won,x.same,x.gain,x.loss);
  }
  console.log('verified',digest(summary));
}
