import test from 'node:test';
import assert from 'node:assert/strict';
import {Precedents,shortestHistory} from '../../src/gsa/factors/preceding-effects.mjs';
import {stagedCosts,stagedOrder,demands} from '../../src/gsa/factors/collective-goals.mjs';
import {arrange,Permutations,distributionProof} from '../../src/gsa/factors/allocation.mjs';
import {Alternatives} from '../../src/gsa/factors/contexts.mjs';
import {inducedStep,consider,explanation} from '../../src/gsa/factors/induced-effects.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';

const start=[1,2,3,4],other=[2,1,3,4],idle=[0,1,2,3],ab=[1,0,2,3],bc=[0,2,1,3],cd=[0,1,3,2];
const controls=new Map(['1','2','3','4'].map(t=>[t,{d:+t}]));
function edge(when,next,p,source){
  return {when,next,p,source,command:{d:+source}};
}
function family(arm='1',act='2'){
  const h=new Precedents();
  h.record(act,start,start);
  h.restore('undo',true);
  h.record(arm,start,start);
  h.record(act,start,other);
  h.restore('reset',true);
  return h;
}
function projected(h,limit,src=controls){
  const m=h.predict(src);
  return m&&arrange([[0]],m.candidates,[[1]],limit);
}
test('W054 M · separate the effect of an arming command from the visible effect of a later command',()=>{
  const h=family(),m=h.predict(controls);
  assert.equal(m.depth,1);
  assert.deepEqual(m.candidates.filter(t=>t.source==='2').map(t=>t.p),[idle,ab]);
  assert(!projected(h,1));
  assert.deepEqual(projected(h,2).path.map(t=>t.command.source),['1','2']);
  h.record('1',start,start);
  assert.equal(projected(h,1).path[0].command.source,'2');
  h.record('2',start,start);
  // Contradictory transitions from identical contexts are never pooled.
  assert(!h.predict(controls));
});
test('W054 P · change only the earlier trigger, find the shortest discriminating suffix and try its removal',()=>{
  const rows=['3','4'].map((prefix,i)=>({prior:[prefix,'1'],name:'2',before:start,after:i?other:start}));
  assert(!shortestHistory(rows,['4','1'],controls,1));
  assert.equal(shortestHistory(rows,['4','1'],controls,3).depth,2);
  assert(!shortestHistory([...rows,{...rows[1],after:start}],['4','1'],controls,3));
  assert(!shortestHistory([rows[0],{...rows[1],before:other}],['4','1'],controls,3));
  const repeated=rows.map(t=>({...t,before:[1,2,3,3],after:t.after.slice(0,2).concat(3,3)}));
  assert(!shortestHistory(repeated,['4','1'],controls,3));
});
test('W055 M · keep every origin of the same last controller state, including a self predecessor',()=>{
  const edges=[edge(0,1,idle,'1'),edge(1,1,ab,'2'),edge(2,1,ab,'3')];
  const costs=stagedCosts(edges,[[1]],3);
  assert.deepEqual([0,1,2].map(s=>costs.quote([[0]],s).bound),[2,1,1]);
  assert.equal(costs.quote([[3]]).bound,Infinity);
  assert(!costs.quote([[3]],3));
  assert(!stagedCosts([edge(0,3,ab,'4')],[[1]],3));
  assert(!stagedCosts([edge(0,1,[1,1],'1')],[[1]],2));
});
function exercise(steps){
  const frame=values=>{
    const rows=Array.from({length:12},()=>Array(22).fill(0));
    for(const [i,v]of values.entries())rows[3][3+4*i]=v;
    return scan(rows);
  };
  const s=frame(start),t=frame(other),options=configuration('factoredprecursors');
  const trial=new Permutations(s,null,options),f=trial.fields[0];
  f.roles=[{value:1,target:[1],supports:[]}];
  f.precedents=new Precedents();
  f.context=new Alternatives(options);
  f.controls=[{action:{d:1},kind:'a',signature:'1'},{action:{d:2},kind:'b',signature:'2'}];
  trial.observe({d:2},s,s);
  trial.restore('undo',true);
  trial.observe({d:1},s,s);
  trial.observe({d:2},s,t);
  trial.restore('reset',true);
  const plans=[],counts={evaluated:0,inferred:0,plans:0,selected:0,stable:0,changed:0,unexpected:0};
  const e={tried:new Set(),precursors:counts};
  trial.offer(e,s,[1,2],steps,plans);
  const p=plans[0];
  if(!p)return;
  const proof=distributionProof(p.movement);
  trial.observe(p.command,s,s,p,null,counts);
  const more=[];
  trial.offer(e,s,[1,2],steps-1,more);
  const second=more[0];
  if(second)trial.observe(second.command,s,t,second,null,counts);
  return {proof,counts,second};
}
test('W055 P · a visible loop can change the next offer in the actual allocation planner',()=>{
  assert(!exercise(1));
  const {proof,counts,second}=exercise(2);
  assert.deepEqual(proof.history.unchanged,[true,false]);
  assert.deepEqual(proof.history.previous,[[],['1']]);
  assert.deepEqual(proof.arrivals,[[[0]],[[1]]]);
  assert.equal(second.command.d,2);
  assert.equal(counts.selected,2);
  assert.equal(counts.stable,1);
  assert.equal(counts.changed,1);
  assert.equal(counts.unexpected,0);
});
const ports=[{4:1},{2:2,4:3},{1:1},{}],roles=['neutral','turn','rebound','neutral'];
test('W056 M · the same intermediate point with a different incident direction need not close a reaction',()=>{
  const old=inducedStep(ports,roles,0,4);
  assert.equal(old.stop,'feedback');
  const result=inducedStep(ports,roles,0,4,true);
  assert.equal(result.stop,'stable');
  assert.deepEqual(result.path,[1,2,1,3]);
  assert.equal(result.end,3);
  const loop=inducedStep([{4:1},{4:0}],['carry','carry'],0,4,true);
  assert.equal(loop.stop,'feedback');
  assert.equal(loop.end,null);
});
test('W056 P · reason backward from the settled outcome and check it against the full response',()=>{
  const h={colors:[0,1,2,3],ports,target:3,word:[4],options:[0],oriented:true,
    models:[{fields:new Map(roles.map((v,i)=>[i,v])),weight:1}]};
  assert.equal(consider(h)[0].coverage,1);
  assert.equal(consider({...h,target:1})[0].coverage,0);
  assert.equal(explanation(h,0,{credit:true,paths:[[1,2,1,3]]}).length,1);
  assert.equal(explanation(h,0,{credit:true,paths:[[1,2,1]]}).length,0);
  assert.equal(explanation(h,0,{credit:false,ends:[3]}).length,0);
});

test('W084 M · keep evidence across a verified restoration even if the same physical return arms a new response',()=>{
  const h=family();
  h.record('1',start,start);
  const size=h.rows.length;
  assert(projected(h,1));
  h.record('4',start,start,false);
  h.restore('undo',true);
  assert(projected(h,1));
  h.restore('undo',true);
  assert(!projected(h,1));
  assert(projected(h,2));
  assert.equal(h.rows.length,size);
  h.restore('undo',false);
  assert.equal(h.rows.length,0);
  assert(!h.predict(controls));
});
test('W084 P · discount the saved prefix after a return, then disallow the old continuation following a gap',()=>{
  const h=family('3','4');
  h.record('3',start,start);
  assert(projected(h,1));
  h.record('2',start,undefined);
  assert(!projected(h,2));
  h.restore('undo',true);
  assert(projected(h,1));
  h.record('4',start,other);
  h.record('3',other,start);
  assert(projected(h,1));
  h.restore('reset',true);
  const m=projected(h,2);
  assert.equal(m.path.length,2);
  // Physical compensation supplied an alternative. Both orders now
  // reach the same visible endpoint, via two different contexts.
  for(const avoid of ['3','4']){
    const plan=arrange([[0]],h.predict(controls).candidates,[[1]],2,t=>t.source===avoid);
    assert.equal(plan.path.length,2);
    assert.equal(plan.path[1].command.source,avoid);
    assert.deepEqual(plan.path[1].edge.state,[[1]]);
  }
  assert(!projected(h,2,new Map([['4',{d:4}]])));
});
const relay=[edge(0,1,ab,'1'),edge(1,2,bc,'2'),edge(2,0,cd,'3')];
test('W085 M · a common intermediate occupant must arrive at the right controller before changing hands',()=>{
  const q=stagedCosts(relay,[[3]],3);
  assert.equal(q.quote([[0]]).bound,3);
  assert.equal(q.quote([[1]],1).bound,2);
  const gap=relay.map((t,i)=>i===1?{...t,p:cd}:t);
  assert.equal(stagedCosts(gap,[[3]],3).quote([[0]]).bound,Infinity);
  assert(!arrange([[0]],gap,[[3]],12));
});
test('W085 P · exchange the active input at the relay, then price both directions',()=>{
  const q=stagedCosts(relay,[[0]],3);
  const plan=arrange([[3]],relay,[[0]],20,undefined,50,1,undefined,q);
  assert.equal(plan.path.length,q.quote([[3]]).bound);
  assert.equal(plan.path.length,7);
  assert(!arrange([[3]],relay,[[0]],6));
  assert(!arrange([[3]],relay,[[0]],7,t=>t.source==='1'));
  const noReach=relay.map((x,i)=>i===1?{...x,when:2}:x);
  assert(!arrange([[0]],noReach,[[3]],20));
});
const divide=[edge(0,1,ab,'1'),edge(1,0,[1,0,3,2],'2')],both=[[0],[2]],goals=[[0],[3]];
test('W086 M · track the joint position in the control state, including the cost of reintegration',()=>{
  const open=stagedCosts(divide,goals,2),locked=stagedCosts(divide,goals,2,{locked:true});
  assert.equal(open.quote(both).dual,2);
  assert.equal(locked.quote(both).dual,Infinity);
  assert.equal(locked.quote(both).solo,2);
  assert.equal(open.quote([[1],[2]],1).bound,1);
  assert.equal(open.quote(goals).bound,0);
  assert.equal(locked.quote(goals).bound,0);
});
test('W086 P · enforce common motion once, then compare an ordinary route and the price of its return',()=>{
  const q=stagedCosts(divide,goals,2);
  assert(!arrange(both,divide,goals,1));
  const proposal=arrange(both,divide,goals,2,undefined,100,1,undefined,q);
  const path=proposal.path.map(t=>t.command);
  assert.deepEqual(path,divide);
  const object=demands(both,goals,path,divide);
  assert.deepEqual(object.requests,[both,[[1],[2]],goals]);
  assert.equal(object.separations.length,1);
  const allow=divide.concat(edge(0,0,[0,1,3,2],'4'),edge(0,1,[1,0,3,2],'3'),edge(1,0,[1,0,2,3],'1'));
  assert.equal(stagedCosts(allow,goals,2).quote(both).bound,1);
});
test('W087 M · disjoint supports can preserve a target and still leave two different contexts',()=>{
  const plan=[edge(0,1,ab,'1'),edge(1,2,cd,'2')],target=[[1],[3]];
  const other=[edge(0,3,cd,'2'),edge(3,1,ab,'1')];
  const result=stagedOrder(both,target,plan,plan.concat(other));
  assert.deepEqual(result.comparisons,[{at:0,known:true,preservesGoal:true,preservesContext:false}]);
  assert(!stagedOrder(both,target,plan,plan.slice(1)));
  assert.equal(stagedOrder(both,target,plan,plan,0).cut,true);
});
test('W087 P · rerun the remaining suffix in the new context and distinguish missing evidence from interference',()=>{
  const plan=[edge(0,1,ab,'1'),edge(1,2,cd,'2'),edge(2,3,bc,'3')];
  const prior=[edge(0,3,cd,'2'),edge(3,1,ab,'1')];
  const compare=extras=>stagedOrder(both,[[2],[3]],plan,plan.concat(prior,extras)).comparisons[0];
  assert.equal(compare([]).preservesGoal,null);
  assert.equal(compare([edge(1,3,idle,'3')]).preservesGoal,false);
  assert.equal(compare([edge(1,3,bc,'3')]).preservesGoal,true);
});
test('reverse prices for two roles match a direct enumeration of all noncoincident pairs, sources and terminal classes',()=>{
  const inputs=relay.concat([edge(0,1,bc,'4'),edge(2,1,idle,'2'),edge(1,1,cd,'3')]);
  const pairs=idle.flatMap(i=>idle.filter(j=>j!==i).map(j=>[i,j]));
  let cases=0;
  for(const locked of [true,false])for(const [x,y]of pairs){
    const price=stagedCosts(inputs,[[x],[y]],3,{locked});
    for(const [a,b]of pairs)for(let phase=0;phase<3;phase++){
      const queue=[[a,b,phase,0]],visited=new Set();
      let value=Infinity;
      for(const [i,j,k,d]of queue){
        if(i===x&&j===y){value=d;break}
        const key=[i,j,k].join();
        if(visited.has(key))continue;
        visited.add(key);
        for(const e of inputs)if(e.when===k){
          const u=e.p[i],v=e.p[j];
          if(!locked||(u===i)===(v===j))queue.push([u,v,e.next,d+1]);
        }
      }
      assert.equal(price.quote([[a],[b]],phase).bound,value);
      cases++;
    }
  }
  assert.equal(cases,864);
});
test('withdrawing predecessor histories restores the previous capacity profile',()=>{
  assert.deepEqual(configuration('factoredprecursorswithoutprecursors'),configuration('factoredbalances'));
});
