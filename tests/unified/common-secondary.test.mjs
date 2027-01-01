import assert from 'node:assert/strict';
import test from 'node:test';
import {possibleStroke,opportunities} from '../../src/gsa/knowledge/common/secondary-motion.mjs';
import {bank,rankRecovery,restore} from '../../src/gsa/knowledge/common/remote-pressure.mjs';
import {residual} from '../../src/gsa/knowledge/common/compound-marks.mjs';
import {directAccount} from '../../src/gsa/knowledge/atlas/direct.mjs';
import {geometry,advance} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {meter} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
const gate=(i,extra={})=>({i,reversed:false,open:false,dir:1,layered:false,submerged:false,...extra});
const view=(w=6,h=1)=>({
  relation:'mobility',places:Array.from({length:w*h},(_,i)=>[i%w,Math.floor(i/w)]),
  pool:{w,walls:[],water:[],gates:[gate(3)],conditions:[{plates:[1],gates:[3],op:'all'}],
    simultaneous:false,encountered:[],reflectors:[],disproved:[]},
  state:{turn:0,agents:[0],crates:[],mirrors:[],threats:[],bridges:[]},laws:[[{}]],
  marks:[{role:'agent',site:w-1,layer:null}]
});
const ctx=(budget={},remaining=20)=>({menu:[1,2,3,4],memo:{},remaining,
  cost:measure({...initialEffort(),...budget},{direct:true})});
const pull={translation:true,from:[-1,0],to:[0,0],axial:true};
const push={...pull,from:[1,0]};
test('the required stance depends on the law and an unknown alternative stays open',()=>{
  const g=geometry(view());
  assert(!possibleStroke(g,0,[[pull]]));
  assert(possibleStroke(g,0,[[push]]));
  assert(possibleStroke(g,0,[[pull,{}]]));
  assert(possibleStroke(g,0,[[]]));
  assert(possibleStroke(g,1,[[pull]]));
  g.wall[0]=1;
  assert(!possibleStroke(g,1,[[pull]]));
});

const press=()=>{
  const x=view(8);
  x.pool.gates=[gate(4,{dir:3,reversed:true,open:true})];
  x.pool.conditions=[{plates:[6],gates:[4],op:'all'}];
  x.state.agents=[7];x.state.crates=[3,4];
  return x;
};
test('a continuous push requires every intermediate holder and a distinct available input',()=>{
  const x=press(),g=geometry(x);
  const m=meter(ctx().cost);
  const [t]=opportunities(g,2,3,m);
  assert.deepEqual(t,{origin:4,dir:3,line:[4,3],controls:[6],needs:[4,3,6]});
  assert.deepEqual(advance(g,x.state,3,[pull]).crates,[2,3]);
  x.state.crates=[4];
  assert.deepEqual(advance(g,x.state,3,[pull]).crates,[3]);
  assert.deepEqual(opportunities(g,2,2,m),[]);
  g.wall[3]=1;
  assert.deepEqual(opportunities(g,2,3,m),[]);
  assert.equal(opportunities(g,2,3,meter(ctx({edges:0}).cost)),undefined);
});
test('a polarity change or wrong direction withdraws the proposed means',()=>{
  const x=press(),g=geometry(x),m=meter(ctx().cost);
  g.gates[0].reversed=false;
  assert.deepEqual(opportunities(g,2,3,m),[]);
  g.gates[0].reversed=true;
  g.gates[0].dir=4;
  assert.deepEqual(opportunities(g,2,3,m),[]);
});
function opposing(){
  const x=view(10);
  x.state.crates=[1,2,3];
  x.pool.gates=[gate(8,{open:true}),gate(4,{reversed:true}),gate(5,{open:true,reversed:true,dir:3})];
  x.pool.conditions=[
    {plates:[2],gates:[8,4],op:'all'},
    {plates:[6],gates:[5],op:'all'}];
  return x;
}
test('a required opening must be sacrificed then restored from across the cut',()=>{
  const x=opposing(),g=geometry(x),m=meter(ctx().cost);
  const [q]=restore(g,x,[9],m,{});
  assert.equal(q.entrance,4);
  assert.equal(q.target,2);
  assert.deepEqual(q.plan.needs,[5,4,3,6]);
  assert.deepEqual([...q.side].sort(),[5,6,7,8,9]);
  const rank=rankRecovery(g,[9],q,{});
  assert(rank({...x.state,agents:[7]})<rank(x.state));
  assert(rank({...x.state,agents:[7],crates:[3,4,5]})<rank(x.state));
  assert.equal(bank(g,[9],4,meter(ctx({edges:10}).cost)),undefined);
  x.state.agents[0]=7;
  assert.deepEqual(restore(g,x,[9],m,{}),[]);
});
test('abstain when the second side is not separated or the source cannot be fired from there',()=>{
  const x=opposing(),m=meter(ctx().cost);
  x.pool.conditions[1].plates=[0];
  assert.deepEqual(restore(geometry(x),x,[9],m,{}),[]);
  const y=opposing();y.places=view(10,2).places;
  assert.equal(restore(geometry(y),y,[9],m,{}),undefined);
});

function layers([floor,ink,fill,signal,key,dest]){
  const pieces=[{i:0,center:fill,corner:ink,vertices:Array(4).fill(ink),ends:Array(4).fill(ink)}];
  const item={i:1,center:fill,corner:signal,ends:Array(4).fill(ink),vertices:[key,signal,signal,signal]};
  const peer={i:2,center:floor,corner:signal,ends:[key,floor,key,key],vertices:Array(4).fill(signal)};
  return {floor,dock:{hue:dest},options:[{ink,pieces}],unclaimed:[...pieces,item,peer]};
}
test('a residual identity must agree with a different sign, under arbitrary renaming',()=>{
  for(const colors of [[9,2,1,8,6,3],[2,0,7,5,14,4],[8,1,13,0,4,7]]){
    const f=layers(colors);
    const r=residual(f,directAccount({limit:32}));
    assert.equal(r.signal,colors[3]);assert.deepEqual(r.matches,[colors[4]]);
    const q=measure(initialEffort()).q;
    assert.deepEqual(residual(f,q),r);
    f.unclaimed[2].ends.fill(15);
    assert.equal(residual(f,q),undefined);
    assert(residual(f,q,{noBinding:true}));
    f.signal=colors[2];
    assert.equal(residual(f,q),undefined);
  }
});
test('the material alone never suffices to nominate the background',()=>{
  const f=layers([3,5,6,7,8,9]),q=directAccount({limit:32});
  f.unclaimed[1].center=4;
  assert.equal(residual(f,q),undefined);
  f.unclaimed[1].center=6;
  f.unclaimed[1].vertices.fill(7);
  assert.equal(residual(f,q),undefined);
});