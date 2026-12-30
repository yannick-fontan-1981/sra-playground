// Only decisions from the already exposed roster of U596d. Study what
// failed the action's *own* test, even when a bystander predicted something
// else. A winning suffix with the action missing tests necessity for this
// particular execution. It does not tell us whether the information mattered.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from './harness.mjs';
import {admitted} from './observed-repertoire.mjs';
import {subset} from './condition-admissions.mjs';
import {comparator,suffix} from './effect-suffix.mjs';
import {bench} from './interventions.mjs';
import {dispatcher} from '../hid/native.mjs';
import {planEvidence} from '../../src/gsa/factors/plan-evidence.mjs';

const distinct=x=>[...new Set(x)];
export function commitment(x){
  const q=x.modeling?.question,h=q?.hypotheses,answers=x.modelReceipt?.observed;
  if(!h||!answers)return;
  // Inferences.bind owns this question only when a study was nominated.
  // Its only other branch emits the terminal credit claim. It does not
  // turn all position predictions by independent observers into obligations.
  const study=h.some(t=>t.relation==='predictedChange');
  const e=planEvidence({relation:q.relation,study},h,answers);
  const {primary:claims}=e;
  const roles=claims.map(t=>t.relation);
  return {law:q.relation,roles,signature:JSON.stringify([q.relation,...roles]),
    state:!claims.length?'unmeasured':e.kept?'held':claims.some(k=>k.satisfied)?'mixed':'refuted',
    other:e.secondaryFailure,study,
    ...(q.inference?.phase&&{phase:q.inference.phase}),
    ...study&&{conflict:h.some((t,i)=>t.position&&answers[i].matched===false)}};
}

export function classify(row,decisions){
  const {code,steps,opening}=row;
  assert.equal(steps.length,decisions.length);
  const all=decisions.map(commitment);
  const cases=[],states={},side={measured:0,conflict:0,heldWithConflict:0};
  for(const [index,p] of all.entries()){
    const k=p?.state??'unavailable';
    states[k]=(states[k]??0)+1;
    if(p?.study){
      side.measured+=+(p.state!=='unmeasured');
      side.conflict+=+p.conflict;
      side.heldWithConflict+=+(p.state==='held'&&p.conflict);
    }
    if(k!=='refuted')continue;
    const t=steps[index],level=t.level;
    const before=index?steps[index-1].after:opening;
    const next=steps[index+1]?.level===level?all[index+1]:undefined;
    const end=steps.findIndex((s,j)=>j>index&&s.level!==level);
    const stop=end<0?steps.length:end;
    cases.push({code,level,index,stop,pledge:p,changed:t.after!==before,
      same:next?.signature===p.signature,following:next?.state,ref:comparator(steps,index),
      host:steps.slice(index,stop).some(c=>typeof c.action!=='number')});
  }
  assert.equal(cases.length,states.refuted??0);
  return {cases,states,side};
}

export function evaluate(rows){
  const totals={};
  for(const t of rows){
    const k=t.changed?'changed':'unchanged';
    const v=totals[k]??={cases:0,same:0,held:0,skipped:0,credit:0,omit:0,omitWin:0,
      substituted:0,substitutedWin:0,sameHeldOmit:0,sameHeldOmitWin:0};
    v.cases++;v.same+=+t.same;
    const held=t.same&&t.following==='held';
    v.held+=+held;
    if(t.host){v.skipped++;continue}
    assert.equal(t.original.reason,'credit');
    assert.equal(t.original.count,t.stop-t.index);
    assert.equal(t.original.first.changed,t.changed);
    assert.equal(t.omit.proof,t.original.proof);
    assert(t.omit.count<t.original.count);
    v.credit++;
    if(t.omit.reason!=='unlicensed'){
      v.omit++;
      v.omitWin+=+(t.omit.reason==='credit');
      v.sameHeldOmit+=+held;
      v.sameHeldOmitWin+=+(held&&t.omit.reason==='credit');
    }
    if(t.substitute){
      assert.equal(t.substitute.proof,t.original.proof);
      assert(t.substitute.count<=t.original.count);
      if(t.substitute.reason!=='unlicensed'){
        v.substituted++;
        v.substitutedWin+=+(t.substitute.reason==='credit');
      }
    }
  }
  return totals;
}

const add=(target,o)=>{for(const [k,v]of Object.entries(o))target[k]=(target[k]??0)+v};
export async function assess(folder,part){
  const {manifest,rows}=admitted(folder),roster=subset(part);
  const original=read('docs/unified/evidence/U596e-admissions.json.gz');
  assert.equal(manifest.source,original.manifest.source);
  assert.equal(manifest.policy,original.manifest.policy);
  const requests=[],states={},side={},proof=[],costs={},data=[];
  for(const code of roster){
    const row=rows.find(t=>t.code===code);
    const {receipt:r,sha256}=read(join(folder,code+'.json.gz'));
    assert.equal(digest(r),sha256);assert.equal(row.receipt,sha256);
    assert.equal(r.code,code);assert.equal(r.source,manifest.source);
    assert.equal(row.hash,original.data.find(t=>t.code===code).hash);
    assert.equal(digest(r.steps),row.hash);assert.equal(r.opening,row.opening);
    const x=classify(row,r.unified.decisions);
    add(states,x.states);add(side,x.side);
    requests.push(...x.cases);
    proof.push({code,sha256,hash:row.hash,steps:row.steps.length,states:x.states,side:x.side,replayed:false});
  }
  const input=digest(requests);
  for(const [code,group]of Map.groupBy(requests,x=>x.code)){
    const row=rows.find(t=>t.code===code),host=dispatcher(row.seed),b=bench(host,row);
    try{
      for(const t of group){
        if(t.host){data.push(t);continue}
        const reference=await suffix(b,row,t,'original');
        const omit=await suffix(b,row,t,'omit');
        const substitute=t.ref!=null?await suffix(b,row,t,'repeat'):undefined;
        data.push({...t,original:reference,omit,substitute});
      }
      const end=await b.prefix(row.steps.length);assert.equal(end.state,'WIN');
      proof.find(x=>x.code===code).replayed=true;add(costs,b.costs);
    }finally{host.close()}
  }
  assert.deepEqual(distinct(proof.map(x=>x.code)),roster);
  assert.equal(requests.length,data.length);
  return {source:manifest.source,policy:manifest.policy,part,input,states,side,proof,costs,summary:evaluate(data),data};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [folder,part,target]=process.argv.slice(2);
  const result=await assess(folder,part);
  if(target)save(target,result);
  console.log(JSON.stringify(result.states),JSON.stringify(result.side));
  console.log(JSON.stringify(result.summary),result.costs.paid,result.proof.filter(t=>t.replayed).length);
}
