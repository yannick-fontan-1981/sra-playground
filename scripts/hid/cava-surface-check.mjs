// Local HID counterfactuals. Never append to the human journal.
import assert from 'node:assert/strict';
import { openDialogue } from './dialogue.mjs';
import { inputs, hash, digest } from './episode.mjs';
import { dispatcher } from './native.mjs';
import { passageQuestion } from './geometry.mjs';

const {HID_CAPTURE,HID_JOURNAL}=process.env;
const events=openDialogue(HID_CAPTURE,HID_JOURNAL)({op:'history'});
const branch=events.find(e=>e.id==='CAVA/3/1' && e.type==='branchStep' && e.level===5);
assert(branch,'Le journal local doit contenir l’arrivée au niveau 5 de CAVA');
const {records,meta}=await inputs();
const engine=dispatcher(meta.get('CAVA').seed);
const origin=[49,43],plain=[56,29],marked=[42,57];
const act=([x,y])=>engine.send({type:'action',actionId:6,data:{x,y}});
async function trial(clicks) {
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
  assert.equal(b.level,5);
  const opening=b.frame,trace=[];
  for (const click of clicks) {
    const {frame,state,level}=await act(click);
    assert.equal(level,5);
    assert.equal(state,'NOT_FINISHED');
    trace.push({step:trace.length+1,frame,state,click});
  }
  const review=passageQuestion(opening,{offset:[7,14]},trace);
  return {frames:trace.map(t=>t.frame),verdicts:review.evidence.map(e=>e.verdict)};
}

try {
  const control=await trial([plain,origin,plain]);
  const direct=await trial([marked,origin,marked]);
  const delayed=await trial([marked,origin,plain,origin,marked]);
  assert.deepEqual(control.frames[0].slice(5),control.frames[2].slice(5));
  assert.notDeepEqual(control.frames[1],control.frames[2]);
  for (const probe of [direct,delayed]) {
    assert.deepEqual(probe.verdicts,['landed','single-use-candidate','refused']);
    assert.deepEqual(probe.frames.at(-1),probe.frames.at(-2));
  }
  const changes=control.frames[1].flatMap((row,y)=>row.flatMap((v,x)=>
    direct.frames[1][y][x]===v?[]:[[x,y]]));
  assert.equal(changes.length,32);
  assert(changes.every(([x,y])=>x>=39 && x<45 && y>=54 && y<60));
  console.log('CAVA 5 · 32 pixels locaux · retour témoin admis · deux retours sur dalle refusés');
} finally {
  engine.close();
}
