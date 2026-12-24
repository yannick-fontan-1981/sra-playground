import assert from 'node:assert/strict';
import test from 'node:test';
import { relativeOrder, orderControls } from '../../src/gsa/relative-order.mjs';
import { interactions, transmit, indirectBodies, cascade } from '../../src/gsa/pressure-chain.mjs';
import { relayAxes } from '../../src/sic/observed-relay-plan.ts';
import { approach } from '../../src/gsa/approach.mjs';

const state=(actors,loads)=>({actors,loads,supports:[],reflectors:[]});
const key=p=>[p%64,p>>6].join();
const grid=(floor,water=[])=>({
  floor:new Set(floor),water:new Set(water),plate:null,gates:[],goals:[],arms:[],
  trigger:'pulse',capacity:[0,0],pull:[true,false],
  controls:[0,1].map(()=>relayAxes.map((axis,i)=>({axis,action:'move'+[3,1,4,2][i]})))});

test('The backward approach orders equal walks by the same public relation across eight frames',()=>{
  const p=978;
  for(const x of relayAxes)for(const y of relayAxes.filter(d=>Math.abs(d)!==Math.abs(x))){
    const s=state([p,p+4*x+3*y],[]);
    const frame=relativeOrder(s,p);
    const m=grid([p,p+x,p+y,p+x+y]);
    m.routeAxes=frame.axes;
    m.gates=[{cell:p+x,control:p+5*y}];
    const q=approach(m,s,p+x+y);
    assert.deepEqual(q.path,[p+x,p+x+y]);
    assert.deepEqual(q.controls,[p+5*y]);
    m.floor.delete(p+x);
    assert.deepEqual(approach(m,s,p+x+y).path,[p+y,p+x+y]);
    assert.deepEqual(approach(m,s,p+x+y).controls,[]);
  }
});

test('Reflections and quarter turns carry the order of a contact, including renamed controls',()=>{
  const p=978;
  for(const x of relayAxes)for(const y of relayAxes.filter(d=>Math.abs(d)!==Math.abs(x))){
    const lens=relativeOrder(state([p,p+3*x+3*y],[p-y]),p);
    assert.deepEqual(lens,{axes:[-y,y,-x,x],by:'contact'});
    const g=grid([p,p-y,p+x]);
    const names=Object.fromEntries(g.controls[0].map(q=>[q.action,q.axis]));
    orderControls(g,lens);
    assert.deepEqual(g.controls[0].map(q=>q.axis),lens.axes);
    for(const {action,axis} of g.controls[0])assert.equal(names[action],axis);
    const other=relativeOrder(state([p+3*x-4*y,p],[]),p);
    assert.deepEqual(other.axes,lens.axes);
    assert.equal(other.by,'separation');
    assert(!relativeOrder(state([p,p+3*x+3*y],[]),p));
    assert(!relativeOrder(state([p,p+3*x+3*y],[p+x,p-y]),p));
  }
});

function setting(p=850,d=1){
  const v=Math.abs(d)===64?1:64;
  const control=p+2*v;
  const slit=Array(9).fill(7);
  const q=4-(Math.abs(d)===1?d:Math.sign(d)*3);
  slit[q]=3;
  slit[4]=3;
  const f={shape:{pitch:3,floor:3},scene:{tiles:new Map([[key(p),{pixels:slit,gate:{open:true}}]])}};
  const model=grid([p,p+d,p-d,p-2*d,p+v,control,p+2*d+v,p+3*d+v],[p+2*d,p+3*d]);
  model.gates=[{cell:p,closedWhenPressed:true,control}];
  model.platforms=[{cell:p+2*d,activeWhenPressed:true,control},
    {cell:p+3*d,control:p+d,activeWhenPressed:true}];
  model.goals=[p+2*d+v,p+3*d+v];
  return {model,f,control,v,slit};
}

test('Propagation is covariant and unidentifiable apertures stay ambiguous',()=>{
  for(const d of relayAxes){
    const p=902;
    const {model:m,f,control,v,slit}=setting(p,d);
    const pose=state([p+d,p+v],[p]);
    const [t]=interactions(m,pose,f);
    assert.equal(t.axis,d);
    assert(t.relay);
    assert(!transmit(m,pose,t));
    const arriving=state([p+d,control],[p]);
    const after=transmit(m,arriving,t);
    assert.deepEqual(after.actors,[p+2*d,control]);
    assert.deepEqual(after.loads,[p+d]);
    assert.deepEqual(arriving.loads,[p]);
    m.observedPistons={[p]:d};
    assert.deepEqual([...indirectBodies(m,pose,after)],[p,p+d]);
    assert.equal(indirectBodies(m,pose,pose).size,0);
    m.platforms[0].activeWhenPressed=false;
    assert(!transmit(m,arriving,t));
    slit.fill(3);
    assert(!interactions(m,pose,f).length);
  }
});
test('A shared pressure transfer must leave an executable continuation and respect the selection budget',()=>{
  const p=850;
  const {model:m,f,v}=setting(p);
  m.floor.add(p+1+v);
  const s=state([p,p+v],[p-1]);
  const tests=interactions(m,s,f);
  assert.equal(tests.length,1);
  assert(!cascade(m,s,0,2,()=>true,tests));
  const full=cascade(m,s,0,16,()=>true,tests);
  assert(full);
  const {phases}=full.provenance;
  assert.equal(phases[0].cost,3);
  assert(full.result.path.at(-1).after.actors.every(p=>m.goals.includes(p)));
  const reject=t=>!(t.after.actors[0]===p+2&&t.after.loads.includes(p+1));
  assert(!cascade(m,s,0,16,reject,tests));
});
