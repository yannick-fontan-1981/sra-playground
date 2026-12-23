// Local, read-only HID experiment. Roles are annotated from the opening
// image. Neither the pilot nor the planner receives the recorded solution.
import assert from 'node:assert/strict';
import { openDialogue } from './dialogue.mjs';
import { inputs, hash, digest } from './episode.mjs';
import { dispatcher } from './native.mjs';
import { composeLandings } from '../../src/gsa/composed-landings.mjs';

const {HID_CAPTURE,HID_JOURNAL}=process.env;
const events=openDialogue(HID_CAPTURE,HID_JOURNAL)({op:'history'});
const branch=events.find(e=>e.id==='CAVA/3/1' && e.type==='branchStep' && e.level===6);
assert(branch,'Arrivée au niveau 6 requise dans le journal local');
const {records,meta}=await inputs();
const engine=dispatcher(meta.get('CAVA').seed);
const act=([x,y])=>engine.send({type:'action',actionId:6,data:{x,y}});
async function reset() {
  let b=await engine.send({type:'load',code:'CAVA',level:1});
  for (const [,action,,,from,to] of records.get('CAVA').filter(r=>r[0]==='effect')) {
    if (b.level===3) break;
    assert.equal(hash(b),from);
    b=await engine.send({type:'action',actionId:action.id,data:action.data});
    assert.equal(hash(b),to);
  }
  assert.equal(b.level,3);
  for (const {click,expected} of branch.moves) {
    b=await act(click);
    assert.equal(digest(JSON.stringify(b.frame)),expected);
  }
  assert.equal(b.level,6);
  return b;
}

const points=Array.from({length:64},(_,i)=>[7*(1+i%8),8+7*Math.floor(i/8)]);
const box=(f,[x,y])=>f.slice(y-3,y+3).flatMap(row=>row.slice(x-3,x+3));
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function annotate(frame) {
  const where=predicate=>points.filter(p=>predicate(box(frame,p)));
  return {anchor:[42,22],goal:[28,8],offset:[7,14],sites:where(t=>t[0]!==3),
    marks:where(t=>t.includes(11)&&!t.includes(0)),limited:where(t=>t.includes(13)),
    switches:where(t=>t.includes(12)&&t.includes(15)),pairs:[where(t=>t.includes(6))],
    gates:where(t=>t[0]===15||t.includes(12)&&!t.includes(15))
      .map(point=>({point,open:box(frame,point)[0]===4}))};
}

async function trial(name,options={},first) {
  let b=await reset();
  const scene=annotate(b.frame);
  const signature=box(b.frame,scene.anchor);
  const model=composeLandings(scene,options);
  let s=model.initial;
  const route=first?model.alternatives().find(r=>equal(r.click,first)):model.plan();
  const {path,status}=route;
  if (!path) return {name,status};
  const projections=[],frames=[],contradictions=[];
  for (const click of path) {
    s=model.step(s,click);
    projections.push({s,sites:model.highlights(s),won:model.won(s)});
  }
  for (const [index,click] of path.entries()) {
    const {s,sites,won}=projections[index];
    const before=b.frame;
    b=await act(click);
    const f=b.frame;
    const positions=points.filter(p=>box(f,p).every((c,i)=>signature[i]===4 || c===signature[i]));
    const lights=points.filter(p=>box(f,p).includes(10));
    const filled=[51,56,61].filter(x=>f[1][x]===11).length;
    const mismatches=[];
    if (!equal(positions,[s.at])) mismatches.push('position');
    if (!equal(lights,sites)) mismatches.push('lights');
    if (filled!==scene.marks.length-s.left.length) mismatches.push('slots');
    if (model.goalVisible(s) && f[8][28]!== (s.left.length?11:5)) mismatches.push('goal');
    for (const {point,open} of scene.gates) {
      if (equal(point,s.at)) continue;
      const tile=box(f,point).map(v=>v===10?4:v);
      if (tile[0]!==((open!==s.flipped)?4:(open?12:15))) mismatches.push('gate '+point);
    }
    for (const point of scene.limited) {
      if (!equal(point,s.at) && box(f,point).includes(13)===s.spent.includes(String(point)))
        mismatches.push('surface '+point);
    }
    for (const point of scene.marks) {
      if (!equal(point,s.at) && box(f,point).includes(11)!==s.left.includes(String(point)))
        mismatches.push('mark '+point);
    }
    if (b.state!==(won?'WIN':'NOT_FINISHED') || b.levelsCompleted!==(won?6:5) ||
        b.availableActionIds.includes(6)===won) mismatches.push('outcome');
    frames.push({click,expected:digest(JSON.stringify(f))});
    if (name==='reusable' && mismatches.length && equal(positions,[s.at]) &&
        b.state==='NOT_FINISHED') {
      contradictions.push({step:index+1,mismatches});
      continue;
    }
    if (mismatches.length) return {name,cost:path.length,step:index+1,mismatches,
      click,positions,unchanged:equal(before,f),state:b.state,lights,contradictions};
  }
  assert.equal(b.state,'WIN');
  if (name==='combined') {
    const ending=events.find(e=>e.type==='branchStep' && e.state==='WIN');
    assert.deepEqual(ending.moves.slice(branch.moves.length),frames);
  }
  return {name,cost:path.length,state:b.state,credits:b.levelsCompleted,
    reserve:b.frame[1].slice(4,45).filter(c=>c===11).length};
}

try {
  const scene=annotate((await reset()).frame);
  const cases=[['combined'],['other opening',{},[35,8]],['avoid surfaces',{excluded:scene.limited}],
    ['no switches',{toggle:false}],['ordinary rings',{transport:false}],['reusable',{consume:false}]];
  for (const args of cases) {
    const result=await trial(...args);
    console.log(JSON.stringify(result));
    const costs={combined:20,'other opening':22,'avoid surfaces':30};
    if (Object.hasOwn(costs,result.name)) {
      assert.equal(result.state,'WIN');
      assert.equal(result.cost,costs[result.name]);
      assert.equal(result.credits,6);
    } else if (result.name==='no switches') {
      assert.equal(result.status,'no-route-in-model');
    } else if (result.name==='ordinary rings') {
      assert.equal(result.step,13);
      assert.deepEqual(result.positions,[[42,57]]);
      assert(result.mismatches.includes('position'));
    } else {
      assert.equal(result.step,12);
      assert(result.unchanged);
      assert.equal(result.contradictions[0].step,9);
    }
  }
} finally {
  engine.close();
}
