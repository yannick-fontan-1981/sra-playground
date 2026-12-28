import assert from 'node:assert/strict';
import {test} from 'node:test';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {handovers,interval,successive} from '../../src/gsa/factors/handovers.mjs';
import {transition,identify} from '../../src/gsa/factors/processes.mjs';
import {assessImages} from '../../src/gsa/factors/image-tests.mjs';

function space(w=6,h=3){
  const m=Array.from({length:w*h},(_,i)=>({source:[i%w,Math.floor(i/w)]}));
  const offsets=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
  const step=offsets.map(([u,v])=>m.map(({source:[a,b]})=>{
    const x=a+u,y=b+v;
    return x>=0&&y>=0&&x<w&&y<h?y*w+x:-1;
  }));
  return {cells:m,step,w,h,wall:[],water:[],barrier:[],conditions:[],sites:[]};
}
const menu=[1,2,3,4,6],rules=[{translation:true,from:[-1,0]},{translation:true,from:[1,0],chain:false}];
const start={agents:[8,6],turn:0,crates:[7],mirrors:[],threats:[],bridges:[]};
function execute(g,s,actions){
  return actions.map(command=>{
    s=transition(g,s,command,rules);
    assert(s);
    return {command,edge:{state:s}};
  });
}
test('a pull supplies a later push only after the supplier gets out of the way',()=>{
  const g=space();
  const path=execute(g,start,[4,1,-2,4,4]);
  const {plan,report}=handovers(g,start,path,rules,menu);
  assert.equal(plan,path);
  assert.equal(report.trials.length,1);
  const [t]=report.trials;
  assert.equal(t.needed,true);
  assert.deepEqual([t.drop,t.receive,t.parked],[8,7,3]);
  assert.equal(t.stable.status,'absent');
  // Transmitting force through the load can move the supplier as well.
  const strong=handovers(g,start,path,[rules[0],{...rules[1],chain:true}],menu);
  assert.equal(strong.report.trials[0].needed,false);
  assert.equal(strong.report.trials[0].stable.status,'possible');
  assert.equal(t.free.status,'equivalent');
  assert.equal(t.order.mode,'behind');
  assert.equal(t.take.mode,'ahead');
  const gap=interval(g,path[0].edge.state,rules,menu,t,path.at(-1).edge.state,{limit:1});
  assert(!gap.complete&&!gap.witness);
});
test('a second approach to the same drop needs no clearance',()=>{
  const g=space();
  const s={...start,agents:[8,14]};
  const path=execute(g,s,[4,-2,1]);
  const [t]=handovers(g,s,path,rules,menu).report.trials;
  assert(!t.needed);
  assert.equal(t.stable.status,'equivalent');
  assert.equal(t.stable.clear,9);
  assert.deepEqual(t.stable.commands,[[2,2],1]);
});
test('shorten only by rebuilding the entire state, including all actors and the turn',()=>{
  const g=space();
  const path=execute(g,start,[4,1,3,4,-2,4,4]);
  const {plan,report}=handovers(g,start,path,rules,menu);
  assert.equal(report.shorter,2);
  const replay=execute(g,start,plan.map(t=>t.command));
  assert.equal(identify(replay.at(-1).edge.state),identify(path.at(-1).edge.state));
});
test('do not infer identity from an exchange of ends in a row of identical objects',()=>{
  const g=space(),s={...start,turn:1,agents:[11,6],crates:[7,8]};
  const p=[{command:4,edge:{state:transition(g,s,4,[{}, {...rules[1],chain:true}])}}];
  assert.deepEqual(successive(g,s,p),[]);
  const r=assessImages({a:{state:s},b:{state:s}},s);
  assert.deepEqual(r,{matches:['a','b'],separated:false});
});
test('withdrawing the new experiments restores the old configuration',()=>{
  assert(configuration('factoredhandover').handover);
  assert.deepEqual(configuration('factoredhandoverwithouttransferstance'),configuration('factoredcores'));
});

test('the first identification probe works with and without optional planning',async()=>{
  const {read,evidence,game}=await import('../../scripts/unified/harness.mjs');
  const {decode}=await import('../../scripts/unified/distill-records.mjs');
  const {Relative}=await import('../../src/gsa/factors/relational-motion.mjs');
  const {scan}=await import('../../src/gsa/factors/scene.mjs');
  const {initialMemory}=await import('../../scripts/unified/teaching-motion.mjs');
  const c='SS07';
  const t=read(evidence+'U148a-branches.json.gz').cases.find(x=>x.code===c).trace.events[0];
  const s=scan(decode(t.frame,t.w));
  for(const handover of [true,false]){
    const x=new Relative(initialMemory(c),{handover});
    const opening=x.propose(s,t.menu,game.get(c).budgets[0]);
    assert.equal(opening.proof.phase,'contrast');
    assert.equal(opening.proof.handover,undefined);
  }
});
