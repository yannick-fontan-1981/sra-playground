import test from 'node:test';
import assert from 'node:assert/strict';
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

test('two visible displacements recover a carrier at different scales and palettes, then project the arrival',()=>{
  for(const d of [4,5,6,7])for(const paint of [3,9]){
    const study=new Relative([],{hideActor:true,motionView:true});
    let x=2,y=2,steps=0;
    assert(!interpret(board(x,y,{d,paint}),keys));
    for(;steps<8;steps++){
      const a=board(x,y,{d,paint}),t=study.propose(a,keys,18-steps);
      if(steps<2)assert(!t);
      else assert.equal(t?.proof.motionView?.stride,d);
      const c=steps<2?{d:[4,2][steps]}:t.command;
      const [dx,dy]=[[0,0],[0,-1],[0,1],[-1,0],[1,0]][c.d];
      x+=dx;y+=dy;
      const credit=x===5&&y===5;
      const result=study.observe(a,board(x,y,{d,paint}),c,credit,t);
      if(steps>=2){assert.equal(!!t.terminal,credit);assert(result.ok)}
      if(credit)break;
    }
    assert.equal(steps,5);
    const m=study.motionView.counts;
    assert.equal(m.scenes,1);assert.equal(m.matches,3);assert.equal(m.granted,1);
    assert.equal(m.contrary,0);
    if(d>4)assert.equal(m.complementary,1);
  }
});
test('a repeated identical transition cannot impersonate two different demonstrations',()=>{
  const t=new MotionView();
  t.eligible(keys);
  for(let i=0;i<4;i++)assert(!t.recover(board(2,2),board(3,2),{d:4},null,null,()=>assert.fail()));
  assert.equal(t.counts.scenes,0);assert.equal(t.distinct.size,1);
  t.boundary();assert.equal(t.distinct.size,0);assert(!t.menu);
});
test('no attempt without a control menu, no assumption of a target from translation alone',()=>{
  const c=new MotionView();
  c.eligible([2,4]);assert(!c.recover(board(2,2),board(3,2),{d:4},null,null,()=>assert.fail()));
  assert.equal(c.counts.attempted,0);
  const opt={destination:false},p=new Relative([],{hideActor:true,motionView:true});
  const a=board(2,2,opt),b=board(3,2,opt),n=board(3,3,opt);
  p.setup(a,keys);p.observe(a,b,{d:4},false);p.observe(b,n,{d:2},false);
  assert(!p.scene);
  assert(p.motionView.counts.projected>0);
});
test('a symbol that is no longer unique invalidates the proposed binding',()=>{
  const c=new MotionView();c.eligible(keys);
  const create=(v,m)=>fromView(v,m);
  c.recover(board(2,2),board(3,2),{d:4},null,null,create);
  const map=c.recover(board(3,2),board(3,3),{d:2},null,null,create);
  assert(map);assert(readOccupants(map,board(3,3)));
  assert(!readOccupants(map,board(3,3,{clone:true})));
});
