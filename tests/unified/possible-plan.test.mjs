import test from 'node:test';
import assert from 'node:assert/strict';
import {possiblePlan} from '../../src/gsa/factors/possible-plan.mjs';

const bounds={remaining:12,limit:32,transitions:128};
function switches(sequence){
  return {
    identify:i=>i,goal:i=>i===sequence.length,actions:i=>[sequence[i]],
    depends:(_,c)=>c.channel,
    project:(i,c,choice)=>({state:choice===c.value?i+1:i})
  };
}

test('Compose a mixed pair without generating other combinations or choosing the same rank on both axes',()=>{
  const q=switches([{channel:0,value:'go'},{channel:1,value:'hold'}]);
  const all=Array.from({length:16},()=>['hold','go']);
  const plan=possiblePlan(0,all,q,bounds);
  assert.equal(plan.status,'conditional');
  assert.deepEqual(plan.supported.slice(0,2),[['go'],['hold']]);
  assert(plan.supported.slice(2).every(t=>t.length===2));
  assert.deepEqual(plan.assumptions.map(t=>t.index),[0,1]);
  assert.equal(plan.meter.steps,4);
  assert.deepEqual(all[0],['hold','go']);
  const wrong=possiblePlan(0,[['go'],['go']],q,bounds);
  assert.equal(wrong.status,'open');
});
test('Two incompatible assignments on the same path cannot produce an imaginary victory',()=>{
  const q=switches([{channel:0,value:2},{channel:0,value:1}]);
  for(const dominance of [false,true]){
    const r=possiblePlan(0,[[1,2]],q,{...bounds,dominance});
    assert.equal(r.status,'open');assert(!r.path);
  }
});
test('Branches with the same physical state but different remaining possibilities can both be necessary',()=>{
  const q={identify:i=>i,goal:i=>i===2,actions:i=>i===0?[1,2]:[2],depends:()=>0,
    project:(i,c,choice)=>choice===c?{state:i+1}:undefined};
  const r=possiblePlan(0,[[1,2]],q,bounds);
  assert.deepEqual(r.path,[2,2]);assert.deepEqual(r.supported,[[2]]);
  assert.equal(r.meter.rejected,3);
});
test('Agreement on an operation is not confirmation of any particular explanation',()=>{
  const q={identify:i=>i,goal:i=>i===2,actions:()=>['x'],depends:i=>i?null:0,
    project:i=>({state:i+1})};
  const r=possiblePlan(0,[[1,2,3,4]],q,bounds);
  assert.equal(r.status,'common');assert.deepEqual(r.supported,[[1,2,3,4]]);
  assert.equal(r.meter.same,3);assert.equal(r.meter.steps,5);
  const insufficient=possiblePlan(0,[[1,2,3,4]],q,{...bounds,transitions:3});
  assert.equal(insufficient.status,'limited');assert.equal(insufficient.meter.steps,0);
  assert.equal(possiblePlan(0,[[1,2]],q,{...bounds,limit:1}).status,'limited');
  assert.equal(possiblePlan(0,[[1,2]],q,{...bounds,remaining:1}).status,'open');
  assert.equal(possiblePlan(2,[[1,2]],q,bounds).status,'already');
  for(const value of [0,-1,17])assert.throws(()=>possiblePlan(0,[Array.from({length:value})],q,bounds));
});
test('Anticipated hazards and excluded root actions are not credited as common successes',()=>{
  const q={identify:i=>i,goal:i=>i===1,actions:()=>[0,1],depends:()=>0,
    project:(i,c,v)=>({state:1,risk:!c||v===0})};
  const r=possiblePlan(0,[[0,1]],q,bounds);
  assert.equal(r.status,'conditional');assert.deepEqual(r.path,[1]);assert.deepEqual(r.supported,[[1]]);
  assert.equal(possiblePlan(0,[[0,1]],{...q,allow:(s,c,first)=>!first||!c},bounds).status,'open');
  assert.throws(()=>possiblePlan(0,[],q,bounds));
});

test('Lazy composition agrees with a complete enumeration of tiny finite worlds',()=>{
  const sizes=[2,3,2];
  const domains=sizes.map(n=>Array.from({length:n},(_,i)=>i));
  const all=domains.reduce((prefix,x)=>prefix.flatMap(t=>x.map(v=>t.concat(v))),[[]]);
  let seed=127;
  const random=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>5)%n;
  let both=0,none=0;
  for(let world=0;world<72;world++){
    const edges=Array.from({length:7},()=>domains.map(d=>d.map(()=>random(7))));
    const p={identify:i=>i,actions:()=>[0,1,2],goal:i=>i===6,depends:(_,j)=>j,
      project:(i,j,v)=>({state:edges[i][j][v]})};
    const depth=1+world%4;
    const reachable=a=>{
      let frontier=[0];
      for(let d=0;d<depth;d++){
        frontier=[...new Set(frontier.flatMap(i=>p.actions(i).map(j=>edges[i][j][a[j]])))];
        if(frontier.some(p.goal))return true;
      }
      return false;
    };
    const possible=all.some(reachable);
    const r=possiblePlan(0,domains,p,{remaining:depth,limit:1200,transitions:24000});
    assert(!r.meter.cut);
    assert.equal(!!r.path,possible);
    if(!possible){none++;continue}
    both++;
    const supported=all.filter(a=>a.every((v,i)=>r.supported[i].includes(v)));
    assert(supported.length);
    for(const a of supported)assert(p.goal(r.path.reduce((s,j)=>edges[s][j][a[j]],0)));
  }
  assert(both>0&&none>0);
});

test('Composition changes the route and costs without a new completed development game',async()=>{
  const {read,sum}=await import('../../scripts/unified/harness.mjs');
  const {examine}=await import('../../scripts/unified/role-retention.mjs');
  const base=examine(read('docs/unified/evidence/U609c-isolated.json.gz'),'retention').silent;
  const {optimistic,backup,inquiry}=examine(read('docs/unified/evidence/U611a-isolated.json.gz'),'composition');
  assert.deepEqual([optimistic.won,backup.won,inquiry.won],[23,14,15]);
  assert.equal(optimistic.finished+backup.finished+inquiry.finished,0);
  assert.deepEqual(optimistic.records.map(x=>x.won),base.records.map(x=>x.won));
  assert.equal(base.moves-optimistic.moves,8);
  assert.equal(sum(optimistic.records,x=>x.stats.mixed),3);
  assert.equal(sum(optimistic.records,x=>x.stats.branches),796985);
  const changed=optimistic.records.filter((x,i)=>x.hash!==base.records[i].hash);
  assert.deepEqual(changed.map(x=>x.code),['SS04','SS18']);
  for(const x of optimistic.records){
    assert(x.stats.branches<=300000*x.stats.framed);
    assert(x.stats.projected<=60000*x.stats.framed);
  }
});
