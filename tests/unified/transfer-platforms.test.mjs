import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {ground,register,readKey} from '../../src/gsa/factors/relative-keys.mjs';
import {KeyedMotion,contact} from '../../src/gsa/factors/keyed-motion.mjs';
import {winning,pressure,displace} from '../../src/gsa/factors/layers.mjs';
import {compose} from '../../src/gsa/factors/cooperation.mjs';
import {assignment,layerSearch} from '../../src/gsa/factors/diverse-search.mjs';
const filled=(w,h,c=0)=>Array.from({length:h},()=>Array(w).fill(c));
function image(move=0,selected=0){
 const rows=filled(48,48);
 for(let k=0;k<2;k++){
   const x=1,y=2+k*7;
   for(let a=0;a<8;a++)for(let b=0;b<5;b++)
     rows[y+b][x+a]=a<2?4:b>=3?2:(a<5?6:9)+k;
   if(k===selected)rows[y+1][x+3]=15;
 }
 const cell=(x,y,c,icon)=>{
   for(let a=0;a<5;a++)for(let b=0;b<5;b++){
     let corner=(a===0||a===4)&&(b===0||b===4),center=a===2&&b===2;
     rows[8+5*y+b][14+5*x+a]=icon==='actor'||icon==='idle'
       ?corner?2:center&&icon==='actor'?15:c
       :icon==='target'&&(a===2||b===2)&&((a+b)%2===1)?15:c;
   }
 };
 for(let y=0;y<5;y++)for(let x=0;x<6;x++)cell(x,y,2);
 cell(1+move,1,6,selected?'idle':'actor');
 cell(2+move,1,9);cell(4,1,9,'target');cell(1,3,7,selected?'actor':'idle');
 return rows;
}
const turn=rows=>rows[0].map((x,i)=>rows.map(row=>row[i]).reverse());
const recolor=rows=>rows.map(r=>r.map(v=>(v+5)%16));

function apparatus({bridge=4,substrate=2}={}){
 // The only path to the destination crosses a different material.
 const cells=Array.from({length:35},(_,i)=>({i,p:[i%7,Math.floor(i/7)],h:0}));
 for(let i of [15,16,17,18,19])cells[i].h=2;
 cells[17].h=substrate;cells[10].h=bridge;
 cells[16].h=9;cells[18].bay=9;
 let cards=[{pair:[6,9],walk:[2,7],walls:[0]},{pair:[7,10],walk:[bridge],walls:[0]}];
 let g=ground({w:7,h:5,actors:[{actor:6,i:15},{actor:7,i:10}],cells,k:{cards,turn:0,selected:6,background:0}});
 for(let r of g.roles)r.push=true;
 return g;
}
const menu=[1,2,3,4,5,6];
const push={from:[1,0],to:[2,0],events:12,sources:3};
const prior=[{op:'relative',contacts:[push]}];

test('orientation is a cue, not an observed contact',()=>{
  let r=image();
  for(let d of [4,2,3,1]){
    const s=scan(r),g=ground(register(s));
    assert.equal(g.roles.length,2);
    assert.equal(g.bays.length,1);
    assert.equal(g.roles[0].push,undefined);
    const test=new KeyedMotion(prior).propose(s,menu,10);
    assert.equal(test.command.d,d);
    assert.equal(test.proof.prior,true);
    assert.equal(test.proof.remaining,2);
    assert.equal(test.terminal,false);
    r=turn(recolor(r));
  }
  assert.equal(readKey(scan(filled(48,48))),undefined);
});
test('the learner can acquire the same displacement on site',()=>{
  const study=new KeyedMotion([]),s=scan(image()),n=scan(image(1));
  const test=study.propose(s,menu,10);
  assert.equal(test.proof.prior,false);
  assert.equal(test.proof.phase,'contact');
  assert.equal(contact(study.g,study.state,s,s,test.command.d),undefined);
  assert.equal(contact(study.g,study.state,s,scan(image(0,1)),6),undefined);
  assert.equal(study.local.size,0);
  const feedback=study.observe(s,n,test.command,false,test);
  assert.deepEqual(feedback.induced,[[1,0],[2,0]]);
  const next=study.propose(n,menu,9);
  assert.equal(next.terminal,true);
  assert.deepEqual(next.proof.local,[true,true]);
  assert.equal(next.proof.prior,false);
});
test('a contact observed during another proposal also updates the model',()=>{
  const study=new KeyedMotion([]),s=scan(image());
  study.propose(s,menu,10);
  const feedback=study.observe(s,scan(image(1)),{d:4},false);
  assert.equal(feedback.ok,true);
  assert.deepEqual(study.local.get(1).to,[2,0]);
  assert.equal(study.path,undefined);
});
test('temporary support has a cost, preserves both actors and obeys the budget',()=>{
  const g=apparatus({substrate:4});
  const start=structuredClone(g.start);
  assert.equal(displace(g,g.start,4),undefined);
  assert.equal(compose(g,g.start,4).steps,undefined);
  const q=compose(g,g.start,5);
  assert.deepEqual(q.steps,[5,2,5,4,4]);
  let s=g.start;
  for(let d of q.steps){
    assert.equal(winning(g,s),false);
    s=displace(g,s,d);
  }
  assert.equal(winning(g,s),true);
  assert.deepEqual(s.p,[17,17]);
  assert.equal(s.v[17],4);
  assert.deepEqual(start,g.start);
});
test('a material used as a support reappears after the transported object departs',()=>{
  const g=apparatus();
  g.roles[0].walk.push(10);
  g.start.v[17]=10;
  const first=displace(g,g.start,4);
  assert.equal(first.v[17],9);
  assert.equal(first.under[17],10);
  assert.equal(displace(g,first,4).v[17],10);
});
test('opening a previously closed surface can expose a movable object',()=>{
  const g=apparatus(),pads=[{i:10}];
  g.start.v[16]=11;
  g.conditions[16]={gate:11,pass:9,group:{pads,gates:[16]}};
  assert.equal(pressure(g,g.start,pads),1);
  assert.equal(displace(g,g.start,4),undefined);
  g.op='all';
  const push=displace(g,g.start,4);
  assert.equal(push.v[17],9);
  assert.equal(push.v[16],2);
});
test('a successful experiment can justify undo, but a hypothetical path cannot',()=>{
  const study=new KeyedMotion(prior);
  const g=study.g=apparatus();
  const v=g.start.v.slice();v[16]=2;v[19]=9;
  study.state={...g.start,p:[18,10],v};study.previous=g.start;
  const b={canUndo:true,canReset:true,left:3,o:{frame_hash:'dead-end'}};
  const priorState={hash:'earlier'},opening={hash:'opening'};
  assert.equal(study.recovery(b,opening,priorState),undefined);
  study.newInformation=true;
  const result=study.recovery(b,opening,priorState);
  assert.equal(result.host,'undo');
  assert.equal(result.before,priorState);
  study.newInformation=true;
  assert.equal(study.recovery({...b,left:2},opening,priorState),undefined);
  study.newInformation=true;
  assert.equal(study.recovery({...b,canUndo:false},opening,priorState).host,'reset');
});
test('independent requirements cannot consume the same supply twice',()=>{
  assert.equal(assignment([[2,4],[2,8]],2),6);
  assert.equal(assignment([[1],[1]],1),Infinity);
  const step=s=>[{command:1,project:()=>({state:s+1,cost:2})}];
  const bounded=left=>layerSearch(0,step,x=>x===2,String,String,t=>2-t,left,40,5);
  assert.equal(bounded(3).path,undefined);
  assert.equal(bounded(4).path.length,2);
});
