import test from 'node:test';
import assert from 'node:assert/strict';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {ConditionalEffects,account,fitSources,transformTable,displacement} from '../../src/gsa/factors/effect-lenses.mjs';
import {operation,orderedEffects,readout,arrange,broadenReadings,testChannels,atGoal,compareReadings} from '../../src/gsa/factors/superposition.mjs';
const move=(d,delta,other={})=>({command:{d},delta,...other});
const formed=periods=>periods.map(n=>Array.from({length:n},(_,i)=>[i]));
const step=(m,s,op,e=new Map())=>operation(m,s,op,e,true);
const counters=()=>({revisions:0,tested:0,scoped:0,reopened:0,aligned:0});
test('vector extensions are withdrawable separately from earlier families',()=>{
  assert.deepEqual(configuration('factoredvectorswithoutvectors'),configuration('factoredsamples'));
});
test('W012 M · a change of frame can transpose a contribution and leave the other data alone',()=>{
  const t=[[[1,2],[2,3]],[[4,6],[-2,2]]];
  const local=transformTable(t,{0:{axes:[1,0],gains:[-1,1]}});
  assert.deepEqual(local[0],[[-2,1],[-3,2]]);
  assert.equal(t[1],local[1]);assert.deepEqual(t[0][0],[1,2]);
  assert.deepEqual(readout(local,[0,1],'sum'),[-4,3]);
});
test('W012 P · after a change of local basis every incidence must still be explained',()=>{
  const t=[[[1,2],[4,3],[2,9]],[[0,7],[5,2]]];
  const history=[{values:[0,0],measures:[2,8]},{values:[1,0],measures:[3,11]}];
  const narrow=fitSources(t,history,(a,v)=>readout(a,v,'sum'),{limit:72});
  assert(narrow.stats.cut);assert.equal(narrow.accepted.length,1);
  const q=fitSources(t,history,(a,v)=>readout(a,v,'sum'));
  assert(!q.stats.cut);assert(q.accepted.length);
  assert.deepEqual(q.accepted.map(r=>readout(r.state,[0,1],'sum')),[[7,3],[-3,3]]);
  const models=q.accepted.map(r=>({table:r.state,relation:'sum',result:new Set(['2,0'])}));
  for(const m of models)assert.deepEqual(readout(m.table,[2,0],'sum'),[9,9]);
  const controls=[move(2,[0,1]),move(1,[1,1],{requires:[[1,[1]]]})];
  const match=compareReadings({table:t,controls},history[1],models,2);
  assert.equal(match.proof.agreed,2);
  assert(match.proof.immediate>0);
  const next=fitSources(t,[...history,{values:[1,1],measures:[8,6]}],(a,v)=>readout(a,v,'sum'));
  assert.equal(next.accepted.length,1);
  assert.deepEqual(readout(next.accepted[0].state,[0,1],'sum'),[7,3]);
  assert(q.stats.refuted>0);
});
test('W013 M · local cancellation can coincide with a nonzero secondary response',()=>{
  const table=[[[3,2]],[[-1,3]],[[-2,-1]]];
  const a=account(table,[0,0,0]);
  assert.deepEqual(a.total,[0,4]);
  assert.deepEqual(a.hidden,[0]);assert.deepEqual(a.without[1],[1,1]);
  const b=account(transformTable(table,{1:{weight:3}}),[0,0,0]);
  assert.deepEqual(b.total,[-2,10]);assert.deepEqual(b.hidden,[]);
});
test('W013 P · compensation is successful only if it also preserves secondary constraints',()=>{
  const table=[[[0,0],[4,1]],[[0,0],[-4,0]],[[0,0],[-4,-1]]];
  const measures=s=>account(table,s).total;
  assert.deepEqual(measures([1,1,0]),[0,1]);assert.deepEqual(measures([1,0,1]),measures([0,0,0]));
  const r=broadenReadings({table:[[[0,0],[1,2]]],target:[0,0]},
    [{values:[1],measures:[2,4]}],counters());
  assert(r.some(q=>q.lenses[0].weight===2));
});
test('W014 M · equal final contributions can hide a missing authorization on the first move',()=>{
  const m={table:formed([3,4])},s={values:[0,1]};
  const one=move(1,[1,0]),two=move(2,[0,1],{requires:[[0,[1]]]});
  const [a,b]=orderedEffects(m,s,[[one,two],[two,one]]);
  assert.deepEqual(a.state.values,[1,2]);assert.equal(b.stopped,0);
});
test('W014 P · check the cost and rights of both prefixes even under commutative updates',()=>{
  const a=move(1,[1,0],{close:[2]}),b=move(2,[0,1],{channel:2,cost:3});
  const m={table:formed([2,3])},s={values:[0,0]};
  const [x,y]=orderedEffects(m,s,[[a,b],[b,a]],new Map(),4);
  assert.equal(x.stopped,1);assert(y.possible);assert.equal(y.cost,4);
  assert(orderedEffects(m,s,[[b,a]],new Map(),3)[0].exhausted);
});
test('W108 M · changing one zero is equivalent to shifting only its response table',()=>{
  const t=[[[5],[1],[-4]],[[4],[-1]]];
  const a=transformTable(t,{0:{offset:-1}});
  assert.deepEqual(account(a,[0,0]).hidden,[0]);assert.deepEqual(readout(t,[0,0],'sum'),[9]);
  assert.deepEqual(a[1],t[1]);
});
test('W108 P · a second reading separates plausible offsets that agree on a zero',()=>{
  const m=[[[2],[0],[1],[0],[3]]],measure=(t,v)=>readout(t,v,'sum');
  const first={values:[0],measures:[0]},second={values:[1],measures:[1]};
  const one=fitSources(m,[first],measure),two=fitSources(m,[first,second],measure);
  assert(one.accepted.length>two.accepted.length);assert.equal(two.accepted.length,1);
  assert.equal(two.accepted[0].patch[0].offset,1);
  assert.deepEqual(measure(two.accepted[0].state,[2]),[0]);
});
test('W109 M · scopes include a selection, a class and the whole set',()=>{
  const s={selected:1,values:[0,0,0]},op=move(4,[1,0,0]);
  const apply=scope=>displacement(s,op,{scope,members:[0,2]});
  assert.deepEqual(apply('selected'),[0,1,0]);
  assert.deepEqual(apply('class'),[1,0,1]);assert.deepEqual(apply('all'),[1,1,1]);
});
test('W109 P · selection changes who moves while retaining the unchanged witnesses',()=>{
  const m={table:formed([5,5,5])},op=move(3,[1,0,0]);
  const e=new ConditionalEffects(counters());
  for(let selected=0;selected<3;selected++){
    const s={selected,values:[0,0,0]};
    e.learn(m,op,s,{...s,values:s.values.map((_,j)=>+(j===selected))});
  }
  const t=step(m,{selected:2,values:[2,3,1]},op,e);
  assert.deepEqual(t.values,[2,3,2]);
});
test('W110 M · an input can condition its vector on a phase instead of overwriting prior effects',()=>{
  const m={table:formed([8,10])},op=move(4,[1,0]),e=new ConditionalEffects(counters());
  e.learn(m,op,{values:[0,0]},{values:[1,0]});
  const r=e.learn(m,op,{values:[1,0]},{values:[2,1]});
  assert.equal(r.retained,2);
  assert.deepEqual(step(m,{values:[1,5]},op,e).values,[2,6]);
  assert.deepEqual(step(m,{values:[0,5]},op,e).values,[1,5]);
});
test('W110 P · restore a lost equality while reducing two simultaneous residuals',()=>{
  const m={table:formed([5,6]),controls:[move(1,[1,1]),move(2,[-1,1])]};
  const w=arrange(m,{values:[0,0]},{result:new Set(['0,2'])},2);
  assert.equal(w.path.length,2);
  assert.notEqual(w.path[0].edge.state.values[0],0);
  assert.deepEqual(w.path.at(-1).edge.state.values,[0,2]);
});
test('W111 M · rates and periods differ and do not reset together at the shorter period',()=>{
  const m={table:formed([4,9])},op=move(4,[1,2]);
  let s={values:[0,0]};
  for(let i=0;i<36;i++){
    s=step(m,s,op);
    if(i===3)assert.deepEqual(s.values,[0,8]);
    if(i<35)assert.notEqual(String(s.values),'0,0');
  }
  assert.deepEqual(s.values,[0,0]);
});
test('W111 P · a broadcast followed by one local correction can be cheaper',()=>{
  const all=move(4,[2,2]),one=move(1,[1,0]),two=move(2,[0,1]);
  const m={table:formed([7,7]),controls:[one,two,all]};
  const r=controls=>arrange({...m,controls},{values:[0,0]},{result:new Set(['3,2'])},5);
  assert.equal(r([one,two]).path.length,5);
  const efficient=r(m.controls);
  assert.equal(efficient.path.length,2);assert(efficient.path.some(t=>t.command===all));
});
test('W112 M · equal signals can correspond to two distinct phases',()=>{
  const m={table:[[[0],[0],[2]]]},s={values:[0]},op=move(4,[1]);
  const t=step(m,s,op);
  assert.notDeepEqual(s.values,t.values);
  assert.deepEqual(readout(m.table,s.values,'sum'),readout(m.table,t.values,'sum'));
});
test('W112 P · a subsequent intervention distinguishes a flat response from no movement',()=>{
  const m={table:[[[0],[0],[2]]],target:[2],controls:[move(4,[1])]};
  const [t]=testChannels(m,{values:[0]},'sum',new Map(),new Set(),2);
  assert.equal(t.probe.status,'separated');assert.deepEqual(t.probe.commands,[{d:4}]);
  assert.deepEqual(t.probe.left,[0]);assert.deepEqual(t.probe.right,[2]);
});
test('W113 M · equal settings may differ in both owner and ready channels',()=>{
  const h={selection:1,ready:[2],result:new Set(['0'])};
  assert(!atGoal({values:[0],selected:0},h));
  assert(!atGoal({values:[0],selected:1,disabled:[2]},h));
  assert(atGoal({values:[0],selected:1,disabled:[]},h));
});
test('W113 P · charge selection and re-arming even when they do not change the output',()=>{
  const m={table:formed([3]),controls:[
    {command:{d:6,p:[1,0]},when:0,select:1,switchCost:3},
    move(4,[1],{when:1,channel:0,close:[0]}),move(5,[0],{restore:[0]})]};
  const s={values:[0],selected:0},h={result:new Set(['1']),selection:1,ready:[0]};
  assert(!arrange(m,s,h,4));
  const result=arrange(m,s,h,5);
  assert.deepEqual(result.path.map(t=>t.command.command.d),[6,4,5]);
  assert.deepEqual(result.path.map(t=>t.edge.cost),[3,1,1]);
});
