import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LocalInquiry,probeChoices,probeReturn} from '../../src/gsa/local-inquiry.mjs';

const rows=()=>Array.from({length:19},()=>Array(23).fill(0));
function frame(dx,dy,ink) {
  const grid=rows();
  for (const x of [11-dx,11+dx]) {
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) grid[6+dy+i][x+j]=ink;
  }
  for(let i=-1;i<=1;i++) grid[6+i][11]=grid[6][11+i]=ink+1;
  return grid;
}
const board=(grid,refs=['ACTION6'])=>({rows:grid,left:4,o:{available_action_refs:refs,frame_hash:JSON.stringify(grid)}});

test('a shared step can be probed without any goal, independently of pitch and palette',()=>{
  for(const args of [[4,7,3],[7,3,9]]) {
    const b=board(frame(...args)),policy=new LocalInquiry();
    const p=policy.propose(b);
    assert.equal(p.rule,'probe-motion');
    assert.equal(p.command.data.y,6+args[1]);
    assert.equal(Math.abs(p.command.data.x-11),args[0]);
    assert.equal(p.cost,1);
    assert.equal(p.test(b),false);
    assert.equal(policy.propose(b),undefined);
    policy.boundary();
    assert.deepEqual(policy.propose(b).command,p.command);
  }
});

test('selection probes the origin, requires a click and never certifies motion',()=>{
  const p=new LocalInquiry(),f=frame(4,7,2);
  assert.equal(p.propose(board(f,['ACTION4'])),undefined);
  assert.equal(p.propose({...board(f),left:0}),undefined);
  const vote=p.propose(board(f,['ACTION3','ACTION6']));
  assert.equal(vote.rule,'probe-focus');
  assert.deepEqual(vote.command.data,{x:11,y:6});
  const next=structuredClone(f);
  next[6][11]=7;
  assert.equal(vote.test(board(next)),undefined);
});

test('retain two candidate origins and require one departure plus a matching arrival',()=>{
  const f=rows();
  f[2][3]=2; f[2][9]=4; f[9][6]=7; f[12][12]=8;
  const [opt]=probeChoices(f,[[3,2],[9,2]].map(anchor=>({anchor,site:[6,9]})),false);
  assert.equal(opt.origins.length,2);
  const a=structuredClone(f);a[9][6]=2;
  assert.equal(probeReturn(f,a,opt,false),'unresolved');
  a[2][3]=0;
  assert.equal(probeReturn(f,a,opt,false),'motion');
  a[2][9]=0;
  assert.equal(probeReturn(f,a,opt,false),'unresolved');
  assert.equal(probeReturn(f,[],opt,false),'unresolved');
});

test('a remote change alone cannot confirm a selected actor',()=>{
  const a=frame(4,7,3),p=new LocalInquiry().propose(board(a,['ACTION3','ACTION6']));
  const b=structuredClone(a);b[0][0]=5;
  assert.equal(p.test(board(b)),false);
});
