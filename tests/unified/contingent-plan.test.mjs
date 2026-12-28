import assert from 'node:assert/strict';
import test from 'node:test';
import {contingentPlan} from '../../src/gsa/factors/opportunity.mjs';

test('different hidden states never provide different next choices after identical readings',()=>{
  const worlds=[{value:1},{value:2}];
  const choices=states=>states[0].read?[1,2]:['probe'];
  const route=(reveal,remaining)=>contingentPlan(worlds,choices,(w,a)=>{
    if(a==='probe')return {reading:reveal?[w.value]:[0],credit:false,next:{...w,read:true}};
    if(a===w.value)return {reading:null,credit:true};
    return null;
  },{remaining,cost:a=>a==='probe'?2:1});
  assert.equal(route(false,20).status,'infeasible');
  assert.equal(route(true,2).status,'infeasible');
  const r=route(true,3);
  assert.equal(r.status,'certified');assert.equal(r.plan.worst,3);
  for(const b of r.plan.branches){
    assert.equal(b.reading[0],b.next.action);
    assert.equal(b.support,1);
    assert(b.next.branches[0].credit);
  }
  assert(!JSON.stringify(r.plan).includes('value'));
});

test('consumable sensors can be worth less than a coarse but reusable observation',()=>{
  // Four possible missing parts. The scanner needs the same battery
  // as the repair tool. A mechanical gauge can be used twice.
  const worlds=Array.from({length:4},(_,part)=>({part,battery:1,used:0}));
  const options=w=>['scan',...w[0].used===0?['measure']:w[0].used===1?['weigh']:[],0,1,2,3];
  const step=(w,a)=>{
    if(!w.battery)return null;
    if(a==='scan')return {credit:false,reading:w.part,next:{...w,battery:0}};
    if(a==='measure'||a==='weigh')return {credit:false,reading:(w.part>>w.used)&1,next:{...w,used:w.used+1}};
    if(w.part===a)return {credit:true,reading:'fixed'};
    return null;
  };
  const verdict=remaining=>contingentPlan(worlds,options,step,{remaining});
  assert.equal(verdict(2).status,'infeasible');
  const r=verdict(3);
  assert.equal(r.plan.action,'measure');assert.equal(r.plan.worst,3);
  assert.equal(r.plan.branches.length,2);
  assert(r.plan.branches.every(q=>q.next.action==='weigh'));
  for(let w of worlds){
    let plan=r.plan;
    while(plan){
      const t=step(w,plan.action);
      const b=plan.branches.find(t2=>t2.reading===t.reading);
      assert(b);assert.equal(b.credit,t.credit);w=t.next;plan=b.next;
    }
    assert.equal(w,undefined);
  }
});

test('missing experiments, unaffordable commands and truncated searches remain distinct',()=>{
  const run=(predict,options)=>contingentPlan([1,2],()=>[0,1],predict,{remaining:1,...options});
  const wins=()=>({reading:0,credit:true});
  assert.equal(run(wins,{limit:1}).status,'limit');
  assert.equal(run(wins,{remaining:0}).status,'infeasible');
  assert.equal(run(wins,{cost:()=>2}).status,'infeasible');
  assert.equal(run(()=>null,{exhaustive:false}).status,'unknown');
  assert.equal(run(()=>undefined).status,'unknown');
  assert.equal(run(()=>null).status,'infeasible');
  assert.equal(run((w,a)=>a?wins():undefined).status,'certified');
  for(const reading of [undefined,{},[NaN],new Map(),Infinity])assert.throws(()=>run(()=>({credit:true,reading})));
  assert.throws(()=>run(wins,{cost:()=>0}));
  assert.throws(()=>run(wins,{remaining:1.5}));
  assert.throws(()=>run(()=>({reading:0,credit:false})));
});

test('public policies match complete enumeration for every two-world binary instrument',()=>{
  // For each action in each world a response can be forbidden, a
  // completed job or one of two public signals. The second action
  // may depend only on the first signal.
  let certified=0,examined=0;
  for(let n=0;n<256;n++)for(const remaining of [1,2]) {
    const read=(w,a)=>n>>(2*(w*2+a))&3;
    const check=([a,b,c])=>[0,1].every(w=>{
      const r=read(w,a);
      return r===1||remaining===2&&r>=2&&read(w,r===2?b:c)===1;
    });
    const feasible=Array.from({length:8},(_,v)=>[v&1,v>>1&1,v>>2&1]).some(check);
    const r=contingentPlan([0,1],()=>[0,1],(w,a)=>{
      const t=read(w,a);
      return t?{credit:t===1,reading:t===1?null:t-2,next:w}:null;
    },{remaining});
    assert.equal(r.status,feasible?'certified':'infeasible');
    if(feasible){assert(r.plan.worst<=remaining);certified++}
    examined++;
  }
  assert.equal(examined,512);assert(certified>0&&certified<examined);
});
