// Offline native controls for the two competing display models. Coordinates
// are experimental interventions only and never enter the solver.
import assert from 'node:assert/strict';
import { inputs, hash } from './episode.mjs';
import { dispatcher } from './native.mjs';
import { collectionQuestion } from './geometry.mjs';
import { readPanel, compareOrders } from '../../src/gsa/collection-condition.mjs';

const {records,meta}=await inputs();
const actions=records.get('CAVA').filter(([type])=>type==='effect').slice(0,15);
const engine=dispatcher(meta.get('CAVA').seed);
async function run(mode,changes,probe=false) {
  let b=await engine.send({type:'load',code:'CAVA',level:1});
  const panels=[];
  let baseline,model,branch=false;
  for(const [i,[,action,,,from,to]] of actions.entries()) {
    const step=i-6;
    if (!branch) assert.equal(hash(b),from);
    if (step===1) {
      baseline=b.frame;
      model=collectionQuestion({frame:baseline,step});
      assert.equal(model.marks.length,2);
    }
    const point=changes[step];
    if (point) branch=true;
    const data=point ? {x:point[0],y:point[1]} : action.data;
    assert.equal(action.id,6);
    b=await engine.send({type:'action',actionId:6,data});
    if (!branch) assert.equal(hash(b),to);
    if (step<1) continue;
    assert.equal(b.level,2);
    assert.equal(b.levelsCompleted,1);
    // The actor's center changes from a marked or lit site to white.
    assert.equal(b.frame[data.y][data.x],baseline[39][38]);
    const {slots,goalCenter}=readPanel(baseline,b.frame,model);
    panels.push({step,at:[data.x,data.y],slots,goalCenter});
  }
  console.log(mode,JSON.stringify(panels.slice(2)));
  if (!probe) return {panels};
  // Both controls start this intervention at the same position and tick.
  // Use a distinct continuation from the archived pilot. Never load L2 directly.
  const suffix=[[38,32],[24,39],[38,46],[52,53]];
  for (const [i,[x,y]] of suffix.entries()) {
    assert.equal(b.level,2);
    b=await engine.send({type:'action',actionId:6,data:{x,y}});
    if(i<suffix.length-1) assert.equal(b.frame[y][x],baseline[39][38]);
  }
  console.log(mode,'probe',b.level,b.levelsCompleted,b.state,b.frame[53][52]);
  return {panels,level:b.level,credits:b.levelsCompleted};
}
try {
  const original=await run('original',{},true);
  const reversed=await run('reversed',{3:[31,39],4:[38,25],5:[24,18],6:[38,11],7:[24,18],8:[38,25]});
  const control=await run('without-second',{7:[31,11]},true);
  assert.deepEqual(control.panels.at(-1).at,original.panels.at(-1).at);
  const changes=({panels})=>panels.flatMap((p,i)=>p.slots.flatMap((s,j)=>
    s==='filled' && panels[i-1]?.slots[j]==='empty' && panels[i+1]?.slots[j]==='filled'
      ? [{item:p.at.join(),slot:j}] : []));
  const result=compareOrders(changes(original),changes(reversed));
  assert.equal(result,'item-linked');
  assert.equal(changes(control).length,1);
  assert.deepEqual(original.panels.at(-1).slots,['filled','filled']);
  assert.equal(original.panels.at(-1).goalCenter,reversed.panels.at(-1).goalCenter);
  assert.notEqual(original.panels.at(-1).goalCenter,control.panels.at(-1).goalCenter);
  assert.deepEqual([original.level,original.credits,control.level,control.credits],[3,2,2,1]);
  console.log('CAVA controls verified:',result,changes(original));
} finally {
  engine.close();
}
