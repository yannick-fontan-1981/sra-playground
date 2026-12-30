// Compare independent public replays of a set of verification policies.
// The policy alone may differ. All other inputs to a run are identical.
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {digest,read,save,evidence,sum} from './harness.mjs';
import {differences} from './paid-diagnostic.mjs';

export const modes={base:['f','creditagreement'],strict:['d','strictwitness'],fixed:['g','fixedwitness'],
  infer:['b','projectwitness'],keep:['c','storewitness'],reverse:['e','reversewitness']};
export function load(dir){
  const {manifest,rows}=read(join(dir,'panel.json.gz'));
  assert.equal(rows.length,1);
  const [row]=rows,{steps}=row;
  assert.equal(row.hash,digest(steps));
  const raw=read(join(dir,row.code+'.json.gz'));
  assert.equal(raw.sha256,digest(raw.receipt));
  const trial=raw.receipt.unified;
  assert.equal(trial.decisions.length,steps.length);
  const replay=read(join(dir,'checked.json.gz'));
  assert.equal(replay.runs.length,1);assert.equal(replay.executed,steps.length);
  const [proof]=replay.runs;
  assert.equal(row.hash,proof.hash);assert.equal(row.won,proof.won);
  assert.equal(row.policy,proof.policy);assert.equal(manifest.policy,proof.policy);
  const {placement,witnesses}=trial.knowledge.factored;
  const plans=[],claims=[];
  for(const [i,d]of trial.decisions.entries()){
    const p=d.modeling?.question?.precondition;
    if(p?.question!=='place')continue;
    const last=plans.at(-1);
    if(!last||i!==last.start+last.used||p.cost!==last.length-last.used){
      plans.push({start:i,level:steps[i].level,length:p.cost,orders:digest(p.witness),used:0});
    }
    const plan=plans.at(-1);
    plan.used++;
    if(p.witnesses)claims.push({i,step:plan.used,...p.witnesses});
  }
  if(witnesses){
    assert.equal(witnesses.predictions,claims.length);
    assert.equal(witnesses.readings,witnesses.compatible+witnesses.contradict+witnesses.uncertain);
    assert.equal(witnesses.joint,claims.filter(t=>t.overlaps).length);
    assert.equal(witnesses.predicted,sum(claims,t=>t.predicted));
    assert.equal(witnesses.claims,sum(claims,t=>t.claims));
    assert.equal(witnesses.overlaps,sum(claims,t=>t.overlaps));
    assert(witnesses.revealed<=witnesses.created);
  }
  const fixed={code:row.code,view:row.view,seed:row.seed,opening:row.opening,
    source:manifest.source,fingerprint:manifest.fingerprint,node:manifest.node};
  return {fixed,steps,facts:{proof,counts:[...Map.groupBy(steps,t=>t.level).values()].map(t=>t.length),
    placement,witnesses,plans,overlaps:claims.filter(t=>t.overlaps),cpuUs:row.cpuUs,ms:row.ms}};
}
export function compare(cases){
  const {fixed,steps}=cases.base;
  const records={};
  for(const [k,r]of Object.entries(cases)){
    assert.deepEqual(r.fixed,fixed);
    const delta=differences(steps,r.steps);
    const plan=r.facts.plans[0],ref=cases.base.facts.plans[0];
    assert(plan&&ref);assert.equal(plan.start,ref.start);assert.equal(plan.orders,ref.orders);
    assert.equal(plan.length,ref.length);
    assert(delta.prefix>=plan.start);
    records[k]={...r.facts,common:delta.prefix,same:delta.prefix===Math.max(steps.length,r.steps.length)};
  }
  return {fixed,records};
}
export function main(dir){
  const cases=Object.fromEntries(Object.entries(modes).map(([k,[run,suffix]])=>
    [k,load(join(dir,'diag-U539'+run,'native','counted-factored'+suffix))]));
  const result=compare(cases);
  const record={context:'Exposed autonomous development example. Identical planner, public start and budget. Changes affect verification only. Working tree measured before publication.',
    protocol:digest(read(evidence+'U539a-protocol.json')),...result};
  if(process.argv.includes('--save'))save(evidence+'U539i-verification.json',record);
  for(const [k,v]of Object.entries(result.records))console.log(k,v.proof.won,v.proof.count,
    v.common,v.placement.verified,v.witnesses?.predicted,v.witnesses?.confirmed,v.witnesses?.revealed);
}
if(import.meta.main)main(process.argv[2]);
