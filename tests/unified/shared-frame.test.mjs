import assert from 'node:assert/strict';
import test from 'node:test';
import { readBasis, coordinates, ProgressEvidence, VisualAxes } from '../../src/gsa/visual-axes.mjs';
import { aligned } from '../../src/gsa/shared-frame.mjs';
import { measureNativeObservation, publicFrameHash } from '../../src/logos-engine/v6-native-observer.ts';

const blank = () => Array.from({ length: 64 }, () => Array(64).fill(0));
function marks(rows, y, colors, step = 5, width = 3) {
  for (const [i, c] of colors.entries()) rows[y].fill(c, 6 + i * step, 6 + i * step + width);
}
function transform(rows, flags) {
  const horizontal = rows.map((line) => flags & 1 ? line.slice().reverse() : line.slice());
  const vertical = flags & 2 ? horizontal.reverse() : horizontal;
  return flags & 4 ? vertical[0].map((_, i) => vertical.map((r) => r[i])) : vertical;
}

function ribbon(count=3,mirror=false) {
  const rows=Array.from({length:42},()=>Array(50).fill(1));
  rows[33].fill(2);
  for(let i=0;i<count;i++){
    const x=4+i*8;
    for(let y=36;y<39;y++)rows[y].fill(4+i,x,x+5);
    rows[37].fill(7,x+1,x+4);
  }
  if(mirror)for(let j=0;j<=8;j++)rows[j]=rows.at(-1-j).slice();
  return rows;
}
test('a separate compartment supplies a normal on rectangular rasters, including hollow marks',()=>{
  for(let flags=0;flags<8;flags++){
    const axes=new VisualAxes({compartments:true});
    for(const [i,rows]of [ribbon(),ribbon(4,true),ribbon(3,true)].entries()){
      const publicRows=transform(rows,flags).map(row=>row.map(v=>(v*5+3)%16));
      axes.boundary();
      const observation={rows:publicRows,o:{available_action_refs:['ACTION6'],levels_completed:i}};
      axes.prepare(observation);
      assert.equal(axes.ref.evidence,i?'preserved compartment':'separate repeated marks');
      const local=axes.map?axes.map.board(observation).rows:publicRows;
      assert.deepEqual(local,rows.map(row=>row.map(v=>(v*5+3)%16)));
    }
  }
});
test('equal opposing bands, a torn divider and irregular spacing leave the basis undecided',()=>{
  const broken=ribbon(),drift=ribbon();
  broken[33][4]=1;
  for(const row of drift.slice(36,39))row.splice(18,0,row.pop());
  for(const rows of [ribbon(3,true),broken,drift,ribbon(1)]){
    const axes=new VisualAxes({compartments:true});
    axes.prepare({rows,o:{}});
    assert.equal(axes.ref,undefined);
  }
  const historical=new VisualAxes();
  historical.prepare({rows:ribbon(),o:{}});
  assert.equal(historical.ref,undefined);
});

test('A longer, denser strip wins only if it also dominates edge distance and height', () => {
  const rows = blank();
  marks(rows, 2, [1,2,2,2]);
  const prior = readBasis(rows);
  marks(rows, 62, [3,3,3,3,3,3]);
  assert.equal(readBasis(rows).reverseY, true);
  assert.equal(readBasis(rows, undefined, true).reverseY, false);
  assert.equal(readBasis(rows, prior, true).reverseY, true);
  marks(rows, 1, [1,2,2,2]);
  assert.equal(readBasis(rows, undefined, true).reverseY, true);
  const tied = blank();
  for (const y of [1, 62]) marks(tied, y, [1,2,2,2,2,2]);
  assert.equal(readBasis(tied, undefined, true), undefined);
});

async function state(rows, revision = 1, credit = 0) {
  const o = await measureNativeObservation({
    frame_rows: rows, frame_hash: await publicFrameHash(rows),
    level: 1 + credit, levels_completed: credit, state: 'NOT_FINISHED',
    available_action_refs: ['ACTION1','ACTION4','ACTION6'],
  }, revision, 'isolated');
  return { rows, o, inputs: [], left: 20 };
}

test('Public click, forecast, menu, and terminal observation stay in one basis for all eight views', async () => {
  const origin = blank();
  marks(origin, 62, [9,2,2,2,2,2]);
  origin[11][23] = 7;
  for (let i=0; i<8; i++) {
    const before = await state(transform(origin,i));
    const copy = structuredClone(before.rows);
    const axes = coordinates(readBasis(before.rows),64,64);
    const local = axes.board(before);
    const where = axes.point([23,11]);
    const next = transform(origin, i);
    next[where[1]][where[0]] = 8;
    const agent = aligned({
      boundary() {},
      async decide(b) {
        assert.deepEqual(b.rows,origin);
        assert.deepEqual(b.o.available_action_refs,local.o.available_action_refs);
        assert.equal(b.o.frame_hash,await publicFrameHash(origin));
        return {
          action:{ action_ref:'ACTION6',data:{x:23,y:11} }, source:b.o.observation_ref,
          induction:{revision:{forecast:[[23,11],1,2,3,4,5]}},
        };
      },
      async feedback(b) {
        assert.equal(b.rows[11][23],8);
        assert.equal(b.o.levels_completed,1);
        assert.deepEqual(b.inputs,[]);
        return 'credit';
      },
    },{populated:true});
    agent.boundary();
    const v=await agent.decide(before);
    assert.equal(v.source,before.o.observation_ref);
    assert.deepEqual(v.action.data,{x:where[0],y:where[1]});
    assert.deepEqual(v.induction.revision.forecast,[[23,11],1,2,3,4,5].map(axes.external));
    assert.throws(()=>agent.boundary(),/before feedback/);
    await assert.rejects(()=>agent.decide(before),/feedback/);
    assert.equal(await agent.feedback(await state(next,2,1)),'credit');
    await assert.rejects(()=>agent.feedback(before),/No frame/);
    agent.boundary();
    assert.deepEqual(before.rows,copy);
  }
});

function moving(index, flags=0, oppose=false) {
  const rows=blank();
  const ticks=Array.from({length:7},(_,i)=>i<index?6:i===index?9:8);
  marks(rows,61,ticks,2,1);
  if (oppose) marks(rows,2,ticks,2,1);
  return transform(rows,flags);
}
test('Small marks acquire direction only after two consistent credited displacements',()=>{
  for(let i=0;i<8;i++) {
    const track=new ProgressEvidence();
    assert.equal(readBasis(moving(0,i)),undefined);
    assert.equal(track.examine(moving(0,i),0),undefined);
    assert.equal(track.examine(moving(1,i),1),undefined);
    const basis=track.examine(moving(2,i),2);
    assert.equal(basis.support,2);
    const screen=coordinates(basis,64,64);
    const raw={rows:moving(2,i),o:{available_action_refs:[]}};
    assert.deepEqual(screen.board(raw).rows,moving(2));
    assert.equal(track.examine(moving(3,i),3).support,3);
    assert.equal(track.examine(moving(2,i),4),undefined);
  }
});
test('Missing credits, repeated observations and contradictory strips are not support',()=>{
  for(const [steps,opposed] of [[[0,0,0],false],[[0,1,4],false],[[0,1,2],true]]){
    const track=new ProgressEvidence();
    for(const [i,n] of steps.entries()) assert.equal(track.examine(moving(i,0,opposed),n),undefined);
  }
});
