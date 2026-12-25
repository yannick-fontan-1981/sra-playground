import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,key} from '../../src/gsa/factors/scene.mjs';
import {tiles} from '../../src/gsa/factors/tiling.mjs';
import {emblems,overlapTone,shapeParts} from '../../src/gsa/factors/marks.mjs';
import {MotionEvents,signal,offset} from '../../src/gsa/factors/couplings.mjs';
import {Companions} from '../../src/gsa/factors/companion.mjs';
import {plan} from '../../src/gsa/factors/arrangements.mjs';
import {agent,configuration} from '../../src/gsa/factors/agent.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';
import {studentPolicy} from '../../scripts/unified/teaching-removals.mjs';
import {outcome,verify} from '../../scripts/unified/teach-couplings.mjs';

const menu=[1,2,3,4];
function scene(a,x,g,shade=0,turn=false){
  const stride=4,size=stride*8;
  const r=Array.from({length:size},()=>Array(size).fill(shade));
  function mark(p,k,mask){
    for(const j of mask){
      const h=turn?j%stride:Math.floor(j/stride),w=turn?stride-1-Math.floor(j/stride):j%stride;
      r[stride*p[1]+h][stride*p[0]+w]=k+shade;
    }
  }
  mark(g,3,[0,3,12,15]);mark(x,2,[1,2,4,7,8,11,13,14]);
  mark(a,1,[1,2,5,6,9,10]);
  return scan(r);
}
function trial(flip=false,shade=0){
  const path=flip?[[[2,2],[1,3]],[[2,3],[1,3]],[[3,3],[2,3]]]:
    [[[1,3],[3,3]],[[2,3],[3,3]],[[3,3],[4,3]]];
  const rows=path.map(([a,x],i)=>scene(a,x,flip?[5,3]:[6,3],shade,i%2===1));
  const com=new Companions();
  const offers=[];
  com.begin(rows[0]);
  for(let i=0;i<2;i++)com.after(rows[i],rows[i+1],{d:i===0&&flip?2:4},'r'+i,{},menu,10);
  com.offer({tried:new Map()},rows[2],menu,10,offers);
  return {com,rows,offers};
}
test('a common law acquired from two visible movements predicts pushing and following under palette shifts',()=>{
  for(const shade of [0,5])for(const flip of [false,true]){
    const {offers:[p],rows,com}=trial(flip,shade);
    assert.deepEqual(p.dependent.pattern,flip?[[-1,0],[0,0]]:[[1,0],[2,0]]);
    assert.equal(com.selected.support,2);
    assert.deepEqual(p.route,flip?[4,4,4]:[4,4]);
    assert.deepEqual(p.dependent.future.at(-1)[1],p.dependent.aim);
    assert.deepEqual(offset(p.dependent.pattern[0],[0,1]),[0,flip?-1:1]);
    const blocked=[];
    com.offer({tried:new Map()},rows[2],menu,p.route.length-1,blocked);
    assert.equal(blocked.length,0);
    const readings=[];
    com.bind(p,(relation,t,expect,other,read)=>readings.push({relation,expect,read}),readings);
    assert.equal(readings.length,1);
    const n=scene([4,3],flip?[3,3]:[5,3],flip?[5,3]:[6,3],shade,true);
    com.after(rows[2],n,{d:4},'third',p,menu,9);
    assert.deepEqual(readings[0].read(),readings[0].expect);
    assert.equal(com.success,1);
    const next=[];
    com.offer({tried:new Map()},n,menu,9,next);
    assert.deepEqual(next[0].route,p.route.slice(1));
    assert.equal(next[0].dependent.checked.attempted,p.route.length-1);
    com.after(n,n,{d:4},'fourth',next[0],menu,8);
    assert(com.strikes);
    const after=[];
    com.offer({tried:new Map()},n,menu,8,after);
    assert.equal(after.length,0);
    assert.equal(com.continuity.episode,undefined);
  }
});
test('comparable departures are required to teach a distinction',()=>{
  const {rows}=trial(),m=new MotionEvents();
  assert.deepEqual(m.see(rows[0],rows[1],{d:4},'first'),[]);
  const events=m.see(rows[1],rows[2],{d:4},'second');
  const r=events[1],tag=m.selected.tag,grid=s=>emblems(tiles(s,4,[0,0]));
  assert.equal(outcome(r,tag), 'absent');
  assert.equal(outcome(r,tag,grid(rows[1])),'unresolved');
  assert.equal(outcome(r,tag,grid(rows[2])),'unresolved');
  assert.equal(outcome(r,tag,grid(scene([2,4],[3,3],[6,3]))),'distinct');
  assert.equal(outcome(r,tag,grid(scene([2,4],[4,3],[6,3]))),'shared');
  assert.equal(signal(r,r.hit[0]),trial(false,7).offers[0].dependent.comparison.mask);
});
test('rotations and fractional changes in sampling scale distinguish intensity from geometry',()=>{
  const tag=rows=>shapeParts(rows).find(p=>p.tone===1).tag;
  assert.equal(overlapTone(2,tag([[1,0],[1,0]]),4,tag([[1,1,1,1],[1,1,1,1],[0,0,0,0],[0,0,0,0]])),1);
  assert.equal(overlapTone(2,tag([[1,0],[1,0]]),3,tag([[1,1,1],[0,0,0],[0,0,0]])),.8);
  assert.equal(overlapTone(2,'2/0.1',2,'1/0.1'),0);
});
test('restoration requires a proved alternative from the recoverable state and an exact reference',()=>{
  const {com,rows,offers:[p]}=trial();
  const before={ref:'r0'},initial={ref:'origin',menu:menu.map(d=>'ACTION'+d).join()};
  const b={left:10,canUndo:true,canReset:true};
  const back={ref:'r0',...p.dependent,commands:p.route};
  com.back=back;
  assert(!com.recovery(b,initial,{ref:'earlier'}));
  com.back=back;
  assert.equal(com.recovery(b,initial,before).host,'undo');
  assert(!com.recovery(b,initial,before));
  com.back=back;
  const reset=com.recovery({...b,canUndo:false},initial,before);
  assert.equal(reset.host,'reset');
  assert.deepEqual(reset.question.commands,[4,4,4,4]);
  com.back=back;
  assert(!com.recovery({...b,canUndo:false},initial,before));
  com.restore(false);
  const after=[];
  com.offer({tried:new Map()},rows[2],menu,10,after);
  assert.equal(after.length,0);
});
test('a search overrun never proves that a distribution is unreachable',()=>{
  const m=tiles(scene([1,3],[3,3],[6,3]),4,[0,0]),ids=new Map(m.cells.map((t,i)=>[key(t.p),i]));
  const model={m,ids,actor:ids.get('1,3'),places:[ids.get('3,3')],target:[ids.get('6,3')],
    floors:m.cells.map(()=>true),contract:{h:[1,0],k:[2,0]}};
  const cut=plan(model,menu,5,undefined,{limit:1});
  assert(cut.cut&&!cut.blocked);
  assert(plan(model,menu,3).blocked);
  assert.equal(plan(model,menu,4).path.length,4);
  model.floors[ids.get('4,3')]=false;
  assert(plan(model,menu,4).blocked);
});
test('lessons are checked against the training split and a complete neutral packet is reversible',async()=>{
  const study=read(evidence+'U115-contacts.json.gz');
  verify(study);
  const code=study.folds[0].test[0];
  const [packet]=await trainingPacket('factoredcoupled',code);
  assert.deepEqual(packet.coupling,study.folds[0].models.coupling);
  const p='factoredneutralonlycouplingatcoupled',opts=configuration(studentPolicy(p));
  const [neutral]=await trainingPacket(p,code);
  assert.deepEqual(neutral.coupling,{belief:.5,yes:0,no:0});
  assert.deepEqual({...neutral,coupling:packet.coupling},packet);
  assert(opts.dependent&&agent(opts,[neutral]));
  assert(!configuration('factoredassociation').dependent);
  assert(!configuration('factoredcoupledwithoutdependent').dependent);
  assert.throws(()=>agent(opts,[{...packet,coupling:{...packet.coupling,extra:1}}]));
  const item=study.folds[0];
  item.donors.push(code);
  assert.throws(()=>verify(study));
});

import {equations,reference,summarize} from '../../scripts/unified/coupling-results.mjs';

test('replay independently reconstructs the announced equation and rejects an invented endpoint or trigger',()=>{
  const {offers:[plan],rows}=trial();
  const q=plan.dependent,map=tiles(rows[2],q.stride,q.phase);
  assert.equal(equations(q,plan.route,map),2);
  const bad=structuredClone(q);
  bad.future[0][1][0]=bad.aim[0];
  assert.throws(()=>equations(bad,plan.route,map));
  assert.throws(()=>equations(q,[1,4],map));
  const sources=new Map([['r1',1],['future',3]]);
  const steps=[{level:1},{level:1},{level:1}];
  assert.equal(reference(q,2,sources,steps,[]),1);
  assert.throws(()=>reference({...q,trigger:'future'},2,sources,steps,[]));
  assert.throws(()=>reference({...q,trigger:'unknown'},2,sources,steps,[]));
  assert.throws(()=>reference({...q,recalled:true},2,sources,steps,[]));
});
test('a changed plan and a restoration are not additional victories',()=>{
  const mock={level:1,length:8,correct:true,expanded:15,delivery:'changed'};
  const rows=[{code:'anonymous',events:[mock,{...mock,restoration:'undo',exact:true},
    {...mock,length:1,correct:null,delivery:'credited',credit:true}]}];
  const r=summarize(rows);
  assert.equal(r.decisions,2);
  assert.equal(r.credited,1);
  assert.equal(r.exact,1);
  assert.equal(r.prepared,0);
  assert.equal(r.unknown,1);
});
