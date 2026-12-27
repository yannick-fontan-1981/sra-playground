// Audit the declared resource transformations against measured quantities.
// Independently balance each step. Do not call the pilot's planner or predictor.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {read,save,digest,evidence,sum} from './harness.mjs';
import {verifyReplay} from './transfer-score.mjs';
import {withdrawals} from '../../src/gsa/factors/editions.mjs';

const design=[[],["printedrules"],["joinrules"],["splitrules"],["splitrules","joinrules"],["jointproducts"],["chainrules"],["moveledger"],["chainrules","moveledger"],["jointproducts","chainrules"]];
function delta(from,to){
  const a=new Map(from.stock),b=new Map(to.stock);
  assert.deepEqual([...a.keys()],[...b.keys()]);
  return [...a.keys()].flatMap(c=>Array(b.get(c)-a.get(c)).fill(c));
}
const sort=a=>a.slice().sort((a,b)=>a-b);
const count=a=>a.filter(Boolean).length;
function compare(r,strict){
  const events=[],plans=[],relocations=[],errors=[],byType={},comments=new Map();
  let credits=0,measured=0,omitted=0,previous,g;
  for(const [j,entry]of r.intents.entries()){
    const f=entry.inference,at=j+1,step=r.steps[j],level=step.level;
    if(f?.law!=='materialFlow'){
      assert(!strict);
      omitted++;
      previous=undefined;
      continue;
    }
    const resp=entry.response,{state,expected,action,mark,binding}=f;
    const {op,rule,c,i,seat}=action;
    byType[op]=(byType[op]??0)+1;
    if(f.inscription){
      const {requirements,rules,capacities}=g=f.inscription;
      assert(!previous||!strict);
      const cost=2*(requirements.length-count(state.given))+
        sum(f.operations,k=>1+2*rules[k].from.length);
      assert.equal(cost,f.remaining);
      plans.push({at,level,requirements,capacities,operations:f.operations,cost,expanded:f.expanded});
    }
    assert(g);
    if(previous){
      assert.deepEqual(previous.actual,state);
      assert.equal(previous.remaining,f.remaining+1);
    }
    assert.deepEqual(resp.action,action);
    if(f.relocated){
      assert.equal(op,'take');
      relocations.push(at);
    }
    if(!resp.ok){
      assert(!strict);
      errors.push({at,level,action,expected,actual:resp.actual});
      previous=undefined;
      continue;
    }
    assert.equal(resp.credit,f.terminal);
    assert.equal(resp.credit,f.remaining===1);
    if(resp.credit){
      assert.equal(op,'deliver');
      assert.equal(g.requirements[i],c);
      assert.equal(state.hand,c);
      assert.equal(state.given[i],false);
      assert.equal(count(state.given),g.requirements.length-1);
      assert.equal(resp.actual,undefined);
      previous=undefined;g=undefined;
      credits++;
      continue;
    }
    measured++;
    const {actual}=resp;
    assert.deepEqual(expected,actual);
    previous={actual,remaining:f.remaining};
    const measuredState=structuredClone(state);
    if(op==='take'){
      assert.deepEqual(delta(actual,state),[c]);
      assert.equal(state.hand,null);
      measuredState.hand=c;
      measuredState.stock=actual.stock;
    }else if(op==='place'){
      const r=g.rules[rule];
      assert.equal(state.hand,c);
      assert.equal(r.from[seat],c);
      assert.equal(state.loads[r.slots][seat],null);
      measuredState.hand=null;
      measuredState.loads[r.slots][seat]=c;
    }else if(op==='deliver'){
      assert.equal(state.hand,c);
      assert.equal(g.requirements[i],c);
      assert.equal(state.given[i],false);
      measuredState.hand=null;
      measuredState.given[i]=true;
    }else{
      assert.equal(op,'operate');
      const {from,to,slots,mark:operator}=g.rules[rule];
      assert.deepEqual(from,state.loads[slots]);
      assert.deepEqual(sort(delta(state,actual)),sort(to));
      assert.deepEqual(mark,{from,to,form:operator.shape,address:binding.signal});
      assert.equal(binding.signal,operator.slots[0].address);
      assert.equal(binding.signal,binding.operator);
      const key=digest(mark),prior=comments.get(key)??0;
      assert.equal(f.verifiedEarlier,prior);
      assert.equal(resp.observations,prior+1);
      comments.set(key,prior+1);
      events.push({at,level,rule,from,to,signal:binding.signal,choices:binding.alternatives,prior});
      measuredState.stock=actual.stock;
      measuredState.loads[slots].fill(null);
    }
    assert.deepEqual(measuredState,actual);
  }
  if(strict){
    assert.equal(r.won,credits);
    assert.equal(plans.length,credits);
    assert.equal(measured+credits,r.steps.length);
    assert.equal(sum(plans,t=>t.cost),r.steps.length);
  }
  return {won:r.won,gestures:r.steps.length,cpuUs:r.cpuUs,physical:r.physical,byType,credits,measured,
    omitted,relocations,errors,plans,events,distinct:comments.size};
}
export function analyze(bundle){
  const {arms}=bundle,{manifest,rows:[baseline]}=arms[0];
  assert.equal(arms.length,design.length);
  const results=arms.map((arm,i)=>{
    const policy=arm.manifest.policy,removed=withdrawals(policy);
    assert.deepEqual(removed,design[i]);
    assert.deepEqual(arm.manifest,{...manifest,policy});
    verifyReplay(arm,[[baseline.code]],'native');
    const [r]=arm.rows;
    for(const key of ['seed','opening','code','memoryDigest','levels'])assert.equal(r[key],baseline[key]);
    const q=compare(r,i===0);
    if(removed.includes('printedrules'))assert.equal(q.omitted,q.gestures);
    if(removed.includes('joinrules'))assert(!q.events.some(t=>t.from.length>t.to.length));
    if(removed.includes('splitrules'))assert(!q.events.some(t=>t.from.length<t.to.length));
    if(removed.includes('chainrules'))assert(!q.plans.some(t=>t.operations.length>1));
    if(removed.includes('moveledger'))assert.equal(q.relocations.length,0);
    return {removed,...q};
  });
  const interaction=([a,b])=>{
    const score=(...withdrawn)=>results.find(t=>t.removed.join('/')===withdrawn.join('/')).won;
    return {a,b,levels:score()-score(a)-score(b)+score(a,b)};
  };
  return {manifest,digest:digest(arms),code:baseline.code,results,
    interactions:design.filter(t=>t.length===2).map(interaction),
    gestures:sum(results,r=>r.gestures),cpuUs:sum(results,r=>r.cpuUs)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const mode=process.argv[2];
  assert(['--write','--check'].includes(mode));
  const f=evidence+'U189g-ledgers.json',t=analyze(read(evidence+'U189g-results.json.gz'));
  if(mode==='--write')save(f,t);
  else assert.equal(digest(t),digest(read(f)));
  for(const r of t.results)console.log(r.removed.join('/'),r.won,r.gestures,r.measured,
    r.credits,r.errors.length,r.events.length,r.distinct,r.relocations.length);
  console.log(t.interactions,t.gestures,t.cpuUs);
}
