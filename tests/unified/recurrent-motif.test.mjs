import test from 'node:test';
import assert from 'node:assert/strict';
import {MovingRoles,motif} from '../../src/gsa/factors/recurrent-motif.mjs';
import {MotionView} from '../../src/gsa/factors/motion-view.mjs';
import {fromView,interpret,Relative} from '../../src/gsa/factors/relational-motion.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {readOccupants} from '../../src/gsa/factors/disclosures.mjs';
const keys=[1,2,3,4];
function board(x,y,{d=5,paint=3,destination=true,clone=false}={}){
  const rows=Array.from({length:d*7},(_,j)=>Array.from({length:d*7},(_,i)=>
    i<d||j<d||i>=6*d||j>=6*d?1:0));
  for(let j=0;j<d;j++)for(let i=0;i<d;i++){
    if(destination&&(!j||!i||i===d-1||j===d-1))rows[5*d+j][5*d+i]=6;
    if(i===j||i===d-j-1){
      rows[y*d+j][x*d+i]=paint;
      if(clone)rows[d+j][d+i]=paint;
    }
  }
  return scan(rows);
}
const scaleUp=(s,d)=>scan(s.rows.flatMap(row=>Array.from({length:d},()=>row.flatMap(v=>Array(d).fill(v)))));
function first(study){let x=2,y=2;for(let i=0;i<10;i++){let a=board(x,y),t=study.propose(a,keys,14-i),c=i<2?{d:[4,2][i]}:t?.command;if(!c)throw Error('missing');let [l,r]=[[0,0],[0,-1],[0,1],[-1,0],[1,0]][c.d];x+=l;y+=r;let b=board(x,y),ok=x===5&&y===5;study.observe(a,b,c,ok,t);if(ok)return}}

test('align a role using an earlier credited prediction, without transferring its address',()=>{
  for(const paint of [3,9])for(const d of [1,2]){
    const w=new Relative([],{hideActor:true,motionView:true,recurrentRole:true});
    first(w);w.boundary();assert.equal(w.motifs.forms.length,1);
    let x=1,y=3;
    const at=()=>scaleUp(board(x,y,{paint}),d);
    for(let i=0;i<12;i++){
      const a=at(),t=w.propose(a,keys,14-i);assert(t?.proof?.motionView?.inherited);
      const [dx,dy]=[[0,0],[0,-1],[0,1],[-1,0],[1,0]][t.command.d];
      x+=dx;y+=dy;
      const credit=x===5&&y===5;
      assert.equal(t.terminal,credit);
      assert(w.observe(a,at(),t.command,credit,t).ok);
      if(credit)break;
    }
    assert.equal(w.motionView.counts.scenes,1);
    const r=w.motifs.counts;
    assert.equal(r.fulfilled,1);assert.equal(r.refuted,0);
    assert.equal(r.changed,Number(paint!==3));assert.equal(r.scaled,Number(d!==1));
  }
});
test('one ambiguous return suspends recall and keeps the motion detector available',()=>{
  const w=new Relative([],{hideActor:true,motionView:true,recurrentRole:true});
  first(w);w.boundary();
  assert(!w.propose(board(2,3,{clone:true}),keys,14));
  assert(w.motionView.menu);assert(!w.scene);
});
test('motifs support a quarter turn and uniform expansion, not a partially filled block',()=>{
  const a=motif([0,1,3],3,1);
  assert.equal(a,motif([1,2,5],3,1));
  assert.equal(a,motif([0,1,2,3,6,7,8,9,12,13,18,19],6,2));
  assert.equal(motif([0,1,2,3,6,7,8,9,12,13,18],6,2),undefined);
  assert.equal(motif([0,1,2,3],2,1),undefined);
});
test('an observed motion alone cannot enter the role bank without a credit',()=>{
  const m=new MovingRoles();
  const holder={lines:[[1,0],[1,1]]},v={d:2,active:holder,floor:0};
  for(const p of [[1,2],[1,2]])m.observe(v,1,board(1,3),{...holder,p});
  m.credit(v);assert.equal(m.forms.length,0);
  m.observe(v,1,board(1,3),{...holder,p:[2,2]});assert.equal(m.forms.length,0);
  m.credit(v);assert.equal(m.forms.length,1);
});
