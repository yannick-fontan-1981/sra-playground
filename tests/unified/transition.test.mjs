import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,displacements} from '../../src/gsa/factors/scene.mjs';
import {transition,measurements} from '../../src/gsa/factors/changes.mjs';
import {preparation} from '../../src/gsa/factors/precedence.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {consequence} from '../../src/gsa/factors/interaction.mjs';
import {digest} from '../../scripts/unified/harness.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

function board(x,edge=0){
  const rows=Array.from({length:24},()=>Array(24).fill(0));
  for(let y=8;y<11;y++)rows[y].fill(2,x,x+3);
  rows[14][16]=6;
  rows[23][23]=edge;
  return rows;
}
const command={d:6,p:[4,9]};
const sense=(rows,i)=>({o:{frame_hash:digest(rows),state:'NOT_FINISHED',
  observation_ref:'obs'+i,levels_completed:0,available_action_refs:['ACTION6']},rows,left:12-i,
  canUndo:i>0,canReset:true,inputs:[]});

test('one intervention supplies the effect, motion, calibration and order witnesses',()=>{
  const a=scan(board(3)),b=scan(board(6,1));
  const t=transition(a,command,b,'x');
  assert.equal(t.public.delta,t.delta);
  assert.deepEqual(t.delta,displacements(a,b));
  assert.deepEqual(t.effect,consequence(a,b,command));
  assert.deepEqual(t.public.facts,measurements(a,b,command));
  assert.equal(t.edits.core,18);
  assert.equal(t.edits.indices.length,19);
  const p=preparation(a,command,b,[6],t);
  assert.equal(p.edits,t.edits);
  assert.deepEqual(p,preparation(a,command,b,[6]));
  assert.equal(transition(a,command,undefined,'x'),undefined);
});

test('a proposed split cannot silently overwrite evidence in the visible image',()=>{
  const a=scan(board(3)),b=scan(board(6));
  const separated={...b,raw:b,objects:b.objects.filter(t=>t.color!==2)};
  const event=transition(a,command,separated,'move');
  assert.equal(event.delta.pairs.length,0);
  assert.equal(event.public.delta.pairs.length,1);
  assert.equal(event.public.facts.shifted,true);
});

test('delivery receives the observed selection even if no order procedure was loaded',async()=>{
  const policy='factoredtransactionwithoutorder';
  const pupil=agent(configuration(policy),await trainingPacket(policy,'LS20'));
  assert.equal(pupil.sequence,undefined);
  assert(pupil.delivery);
  pupil.boundary();
  const first=sense(board(3),0);
  const a=pupil.decide(first);
  const {x,y}=a.action.data;
  const rows=board(3);
  rows[y][x]=9;
  const changed=sense(rows,1);
  pupil.feedback(changed);
  const t=pupil.world.previous;
  assert.equal(t.ref,first.o.observation_ref);
  assert.deepEqual(t.edits.indices,[[x,y]]);
  pupil.decide(changed);
  assert.equal(pupil.delivery.context?.ref,first.o.observation_ref);
  pupil.feedback(sense(rows,2));
  pupil.recover='discard a disproved branch';
  assert.equal(pupil.decide(sense(rows,2)).host,'undo');
  pupil.feedback(sense(rows,3));
  assert.equal(pupil.world.previous,undefined);
  assert.equal(pupil.delivery.context,undefined);
});
