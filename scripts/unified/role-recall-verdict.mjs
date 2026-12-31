// Offline examiner for F6. All model inputs have already been sealed by
// the native worker. Never linked by the autonomous controller.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {confirm,native} from './inquiry-native-verdict.mjs';
import {divergence} from './reconstruction-verdict.mjs';
import {names,policies} from './role-recall.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {frozenBatch} from './open-batches.mjs';
import {read,save,sum,digest} from './harness.mjs';
import {registry} from './discovery-roster.mjs';

export const asset='docs/unified/evidence/U749b-native.json.gz';
export const source='c53d37039951b4054b34406d63d78b8505a00f23';
const tidy=x=>JSON.parse(JSON.stringify(x));
const count=(a,f)=>a.filter(f).length;
const key=(p,k)=>JSON.stringify(p?.[k]??null);

export function inspect(r,arm,settings=policies[arm]){
  const {mode,minimum=2}=settings.roles;
  const observations={bearer:new Map(),receiver:new Map()};
  let episode=0;
  const visits=[],closures=[];
  for(const [i,{proof:p,before,applied,review}]of r.events.entries()){
    if(i===0||r.events[i-1].review.credit)assert.deepEqual(before,initialEffort());
    if(p.roles){
      const v=p.roles;
      assert(v.origins>1||v.possibilities>1);
      assert.equal(v.question.missing.bearer,v.origins>1);
      assert.equal(v.question.missing.receiver,v.possibilities>1);
      for(const role of Object.keys(observations)){
        const evidence=observations[role];
        const available=[...evidence.values()].some(xs=>xs.size>=minimum);
        assert.equal(v.question.support[role],available);
        if(v.admitted.includes(role)){
          assert(v.offered.includes(role)&&v.request.offers.includes(role));
          assert(mode===role||mode==='both');
          assert(available);
          assert(v.question.missing[role]);
          if(role==='receiver')assert(evidence.get(v.receiver)?.size>=minimum);
        }
      }
      visits.push({at:i+1,episode,question:v.question,offered:v.offered,applied:v.admitted,
        request:v.request,reason:p.lack??null,command:p.command??null,branches:p.cost.branches});
    }
    if(!review)continue;
    const f=review.induction;
    if(f){
      assert(applied.prospect);
      assert.equal(applied.forecasts.some(t=>t.change==='arrival'),true);
      if(f.measured!=='none'){
        const kind=f.measured;
        assert.equal(review.credit,kind==='receiver');
        if(kind==='receiver')assert.equal(f.identity,applied.prospect.mark.pattern);
        else{
          assert.equal(kind,'bearer');
          assert(review.reads.some(t=>t.relation==='contact'&&t.status==='confirmed'&&
            t.at===applied.prospect.target&&t.retained>0));
        }
        const known=observations[kind];
        if(!known.has(f.identity))known.set(f.identity,new Set());
        known.get(f.identity).add(episode);
      }
    }
    if(review.credit){
      episode++;closures.push(i+1);
      if(mode==='forget')for(const q of Object.values(observations))q.clear();
    }
  }
  assert.equal(episode,r.won);
  return {visits,closures};
}

// A decision can agree and have a different explanation. Preserve the
// first change in grounding, proposal and preference separately.
function choices(a,b){
  const n=Math.min(a.events.length,b.events.length);
  const compare=(k,i)=>key(a.events[i].proof,k)===key(b.events[i].proof,k);
  const first={};
  for(let i=0;i<n;i++){
    for(const k of ['inputs','requests','candidates','decision','forecasts','command']){
      if(!first[k]&&!compare(k,i))first[k]=i+1;
    }
    if(first.command)break;
  }
  return first;
}

function interaction(group){
  const keys=['withheld','bearer','receiver','model'];
  const measure=f=>{
    const values=keys.map(k=>f(group[k]));
    const [z,a,b,ab]=values;
    return {values,interaction:ab-a-b+z};
  };
  return {levels:measure(r=>r.won),steps:measure(r=>r.steps.length),complete:measure(r=>+r.finished)};
}

export function compute(t){
  const table=confirm(t,{source,names,arms:policies,exact:false});
  const older=read(native).items.filter(t=>t.arm==='model');
  const byCode={},observations={};
  for(const {code} of registry){
    const all=t.items.filter(t=>t.origin.code===code);
    const group=Object.fromEntries(all.map(t=>[t.arm,t.result]));
    const old=older.find(t=>t.origin.code===code).result;
    const {model:k}=group;
    const audit=table.audit.find(t=>t.code===code);
    audit.flat=k.hash===group.flat.hash;
    audit.withheld=old.hash===group.withheld.hash;
    const differences={};
    for(const [arm,r]of Object.entries(group)){
      const audit=inspect(r,arm);
      (observations[arm]??={})[code]=audit;
      const diff=choices(k,r);
      if(Object.keys(diff).length)differences[arm]=diff;
    }
    const charged=k.events.reduce((u,e,i)=>{
      const other=group.withheld.events[i];
      if(e.proof.roles&&other&&key(e.proof,'roles')!==key(other.proof,'roles')){
        const {admitted:_,...p}=e.proof.roles,{admitted:__,...q}=other.proof.roles??{};
        u.push({at:i+1,samePrecedingImage:i===0||k.steps[i-1]?.after===group.withheld.steps[i-1]?.after,
          sameQuestion:digest(p)===digest(q),sameTotalCost:digest(e.proof.cost)===digest(other.proof.cost)});
      }
      return u;
    },[]);
    byCode[code]={interaction:interaction(group),differences,charged,prior:divergence(k,old)};
  }
  for(const arm of names){
    const sel=t.items.filter(t=>t.arm===arm);
    for(const g of ['A','B','all']){
      const rows=sel.filter(t=>g==='all'||t.origin.population===g);
      const summary=table.data[arm][g];
      const events=rows.flatMap(t=>t.result.events);
      const v=rows.flatMap(t=>observations[arm][t.origin.code].visits);
      summary.roles={needs:v.length,offers:count(v,t=>t.offered.length),grants:count(v,t=>t.applied.length),
        grantsWithAction:count(v,t=>t.applied.length&&t.command),
        forecast:count(events,t=>t.applied?.prospect),
        bearer:count(events,t=>t.review?.induction?.measured==='bearer'),
        receiver:count(events,t=>t.review?.induction?.measured==='receiver')};
      summary.constraints=sum(events,t=>sum(t.proof.attempts,v=>v.constraints??0));
    }
  }
  return tidy({...table,byCode,observations});
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out=asset,root]=process.argv.slice(2);
  if(root)assert(!existsSync(out));
  const packet=root?{...frozenBatch(root,names),linkage:read(root+'/linked.json.gz')}:read(out);
  const report=compute(packet);
  if(root)save(out,{...packet,report});
  assert.deepEqual(read(out).report,report);
  for(const [arm,{all:u}]of Object.entries(report.data))console.log(arm,
    u.complete,u.won,u.steps,u.events,u.multi,u.roles.needs,u.roles.offers,u.roles.grants,
    u.maxBranches,u.cuts,u.duration.p50,u.duration.p95,u.duration.max,u.driverCpuMs);
  for(const k of ['flat','direct','stable','withheld'])console.log(k,report.audit.filter(t=>!t[k]).map(t=>t.code));
}
