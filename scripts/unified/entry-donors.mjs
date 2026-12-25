// Teacher-side intervention. The only non-neutral family is the estimate
// of a destination. Refits use whole admissible demonstrations. No source
// identifier, removal key or outcome is sent to the anonymous decision child.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {capture,check,digest,read,save,evidence,game} from './harness.mjs';
import {environment,inputs,trainingPacket} from './panel.mjs';
import {studentPolicy} from './teaching-removals.mjs';
import {fit,verify} from './teach-landings.mjs';
import {rank} from '../../src/gsa/factors/landings.mjs';
import {replay} from './replay.mjs';
import {verifyLibrary} from './registry.mjs';

const policy='counted-factoredneutralexceptentryatconditions';
function subset(a,b){return a.every(x=>b.includes(x))}
export function study(code,mask){
  const archive=read(evidence+'U116-entries.json.gz');
  verify(archive);
  const {folds,records}=archive;
  const idx=folds.findIndex(t=>t.test.includes(code));
  const {donors,models}=folds[idx];
  assert(!donors.includes(code));
  const exposed=donors.filter(c=>records[c].rows.some(t=>t.mask&1));
  assert(mask&1);
  assert(exposed.length>0&&exposed.length<=12);
  const recordsFor=drop=>{
    assert(subset(drop,donors));
    return {...records,...Object.fromEntries(drop.map(c=>[c,{rows:[]}]))};
  };
  const fitted=drop=>fit(recordsFor(drop))[idx].models.entry;
  const estimate=drop=>{
    const model=fitted(drop),guards=[];
    const score=rank(model,mask,guards);
    return {tree:digest(model),score,guards,accepted:score>.5&&score>model.belief};
  };
  const before=estimate([]);
  assert.equal(before.tree,digest(models.entry));
  const supports=exposed.map(code=>{
    const routed=records[code].rows.filter(t=>{
      const guards=[];rank(models.entry,t.mask,guards);
      return digest(guards)===digest(before.guards);
    });
    const seen=records[code].rows.filter(t=>t.mask&1);
    return {code,seen:seen.length,routed:routed.length,credits:routed.filter(t=>t.credit).length};
  });
  const withdrawal=donors.map(c=>({drop:c,...estimate([c])}));
  const subsets=[];
  for(let i=0;i<2**exposed.length;i++){
    const keep=exposed.filter((_,k)=>i&2**k);
    const drop=exposed.filter(c=>!keep.includes(c));
    subsets.push({keep,...estimate(drop)});
  }
  const eligible=subsets.filter(t=>t.accepted);
  const minimal=eligible.filter(t=>!eligible.some(r=>r.keep.length<t.keep.length&&subset(r.keep,t.keep)));
  const direct=supports.filter(t=>t.routed).map(t=>t.code);
  const alternate=exposed.filter(c=>!direct.includes(c));
  const strong=supports.slice().sort((a,b)=>b.seen-a.seen)[0].code;
  const selections={all:exposed,none:[],direct,alternate,withoutMost:exposed.filter(c=>c!==strong),
    ...Object.fromEntries(exposed.map((c,i)=>['single'+i,[c]])),
    ...Object.fromEntries(minimal.map(({keep},i)=>['minimal'+i,keep]))};
  const refits={};
  for(const [name,keep]of Object.entries(selections)){
    if(!keep||Object.values(refits).some(t=>digest(t.keep)===digest(keep)))continue;
    const drop=exposed.filter(c=>!keep.includes(c)),model=fitted(drop);
    refits[name]={keep,drop,model};
  }
  return {mask,donors,exposed,before,supports,withdrawal,subsets,minimal:minimal.map(t=>t.keep),refits};
}

async function runOne(code,packet){
  const {run}=await import('../hid/transfer-run.mjs');
  const {levels,group,fold,budgets}=game.get(code);
  const r=await run({code,levels,group},fold,budgets,'native',structuredClone(packet));
  verifyLibrary({...r,policy:studentPolicy(policy)});
  assert.equal(r.modules,digest(r.factorModules));
  assert(!r.landingLoaded&&r.factorModules.includes('gsa/factors/agent.mjs'));
  const row=capture(r,'native',policy);
  const proof=await replay(row);
  const {decisions,cpu}=r.unified;
  assert.equal(decisions.length,row.steps.length);
  const queries=[];
  for(const [i,d]of decisions.entries()){
    const reading=d.modeling?.question?.dependent?.entry?.comparison;
    if(!reading)continue;
    const guards=[],prior=rank(packet[0].entry,reading.mask,guards);
    assert.deepEqual({mask:reading.mask,prior,guards},reading);
    if(!queries.length||queries.at(-1).level!==row.steps[i].level)
      queries.push({i,level:row.steps[i].level,...reading});
  }
  return {packet:digest(packet),modules:r.modules,cpuUs:cpu.user+cpu.system,row,proof,queries};
}

export async function experiment(code){
  environment();
  process.env.GSA_COMPOSE='all';process.env.GSA_UNIFIED=studentPolicy(policy);
  const manifest=inputs();
  const original=await trainingPacket(policy,code);
  const first=await runOne(code,original);
  assert(first.queries.length);
  const audit=study(code,first.queries[0].mask),trials={};
  assert.deepEqual(original[0].entry,audit.refits.all.model);
  for(const [name,{model}]of Object.entries(audit.refits)){
    const packet=[{...original[0],entry:model}];
    const t=trials[name]=name==='all'?first:await runOne(code,packet);
    assert.equal(t.modules,first.modules);
    console.log(name,t.row.won,t.row.steps.length,t.queries.length);
  }
  assert.equal(inputs().fingerprint,manifest.fingerprint);
  return {code,policy,manifest,audit,trials};
}
export async function validate(data){
  const {code,audit,trials}=data;
  assert.equal(data.policy,policy);
  assert.equal(data.trials.all.packet,digest(await trainingPacket(policy,code)));
  assert.deepEqual(audit,study(code,trials.all.queries[0].mask));
  const original=await trainingPacket(policy,code);
  assert.deepEqual(Object.keys(audit.refits),Object.keys(trials));
  for(const [name,t]of Object.entries(trials)){
    const model=audit.refits[name].model;
    assert.equal(t.packet,digest([{...original[0],entry:model}]));
    assert.equal(t.modules,trials.all.modules);
    assert.equal(t.row.code,code);
    assert.equal(t.row.view,'native');
    assert.equal(t.row.policy,policy);
    assert.deepEqual(await replay(check(t.row)),t.proof);
    for(const q of t.queries){
      assert.equal(t.row.steps[q.i].level,q.level);
      const guards=[];
      assert.equal(rank(model,q.mask,guards),q.prior);
      assert.deepEqual(q.guards,guards);
    }
  }
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [out,recipient]=process.argv.slice(2);
  if(recipient==='verify')await validate(read(out));
  else save(out,await experiment(recipient));
}
