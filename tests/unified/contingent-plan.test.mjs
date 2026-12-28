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

import {continuations,replyPlan} from '../../src/gsa/factors/contests.mjs';
test('a forced reply can be lost when the outcome of a move is obscured',()=>{
  const b=[1,0,0,1,0,0,-1,-1];
  const paths=[[0,1,4],[3,2,4]],stacks=[[0],[1,2],[3],[4],[5],[6],[7]];
  const known=continuations(b,paths,stacks,4,1);
  assert.equal(known.forced,true);
  for(const response of known.replies)assert(response.next.length);
  assert.equal(continuations(b,paths,stacks,4,1,()=>null).forced,false);
  assert.equal(continuations(b,paths,stacks,4,1,r=>r.i===1).forced,true);
});
test('all replies in a public class need a shared action, checked by complete enumeration',()=>{
  const actions=[0,1,2];
  for(let id=0;id<512;id++){
    const replies=actions.map(i=>({i,next:actions.filter(k=>id&(1<<(i*3+k)))}));
    for(const view of [[0,0,0],[0,1,0],[0,1,2]]){
      const visible=r=>view[r.i];
      const goal=[...new Set(view)].every(k=>actions.some(a=>
        replies.every(r=>visible(r)!==k||r.next.includes(a))));
      const result=replyPlan(11,replies,visible);
      assert.equal(result.status,goal?'certified':'infeasible');
      if(!goal)continue;
      for(const b of result.plan.branches)for(const r of replies)
        if(visible(r)===b.reading)assert(r.next.includes(b.next.action));
    }
  }
});
test('an outcome set can contain a success, an unobserved response, a prohibited option or a later decision',()=>{
  const end={reading:null,credit:true},again={reading:null,credit:false,next:1};
  const verdict=(out,limit=10)=>contingentPlan([0],()=>[1],s=>s?end:out,{remaining:2,limit});
  assert.equal(verdict([]).status,'unknown');
  assert.equal(verdict([end,undefined]).status,'unknown');
  assert.equal(verdict([end,null]).status,'infeasible');
  assert.equal(verdict([end,again],2).status,'limit');
  assert.equal(verdict([end,again],3).status,'certified');
  assert.equal(verdict([end,again]).plan.branches.length,2);
  const mixed=contingentPlan([0,1],([s])=>s<2?[0]:[2,3],
    (s,a)=>s<2?[{...again,next:2},{...again,next:s+2}]:a===s?end:null,{remaining:2});
  assert.equal(mixed.status,'infeasible');
});
