import test from 'node:test';
import assert from 'node:assert/strict';
import {Formation} from '../../src/gsa/factors/joining.mjs';
import {configuration} from '../../src/gsa/factors/agent.mjs';
import {unit} from '../../src/gsa/factors/scene.mjs';

function observe(color,retain=true,length=2){
  const counts={uncovered:0,mistaken:0},tally={retained:0,discarded:0,reevaluated:0};
  const study=new Formation([],counts,retain,tally);
  const w=7,h=5,size=w*h,position=w*2+1,target=w*2+5;
  const s={a:[position],b:[target],turn:0,hands:[0],grip:[0]};
  const steps=unit.map(([dx,dy])=>Array.from({length:size},(_,p)=>{
    const x=p%w+dx,y=Math.floor(p/w)+dy;
    return x<0||x>=w||y<0||y>=h?-1:y*w+x;
  }));
  const g={m:{stride:5,phase:[0,0]},actor:7,mark:8,ports:new Map(),start:s,
    op:study.evidence.relation().op,effort:study.effort.relation(),relation:study.evidence.relation(),
    steps,n:size,need:[1],wall:new Uint8Array(size),locks:new Map(),techniques:[],
    hues:[3],sockets:[{i:position,color:3,conjecture:true}],floor:0};
  const future={...s,a:[position-w]};
  const path=Array.from({length},(_,i)=>({command:1,edge:{state:{...s,a:[position-w*(i+1)]}}}));
  Object.assign(study,{g,state:s,path,measures:new Map(),started:true});
  const render=v=>{
    const rows=Array.from({length:h*5},()=>Array(w*5).fill(0));
    const square=(i,paint)=>{
      const x=i%w*5,y=Math.floor(i/w)*5;
      for(let dx=0;dx<5;dx++)for(let dy=0;dy<5;dy++)rows[y+dy][x+dx]=paint(dx,dy);
    };
    square(position,(x,y)=>x===0||y===0||x===4||y===4?color:0);
    square(target,()=>3);
    square(v.a[0],(x,y)=>x===2&&y===2?8:7);
    return {rows,h:h*5,w:w*5};
  };
  const result=study.observe(render(s),render(future),{d:1},false,{future,proof:{}});
  return {result,study,g,tally,counts};
}

test('Confirmation while uncovering a target updates its credibility without invalidating an agreed continuation',()=>{
  const before=observe(3,false),after=observe(3);
  for(const r of [before,after]){
    assert(r.result.ok);
    assert.equal(r.counts.uncovered,1);
    assert.equal(r.g.sockets.length,1);
    assert.equal(r.g.sockets[0].conjecture,undefined);
  }
  assert.equal(before.tally.discarded,1);
  assert.equal(before.study.path,undefined);
  assert.equal(after.study.path.length,1);
  assert.equal(after.tally.retained,1);
  assert.equal(after.study.newInformation,false);
  assert.equal(observe(3,false,1).tally.reevaluated,1);
});
test('A contradicted hypothesis still invalidates the path, for a different occupant or an absent one',()=>{
  for(const color of [0,5]){
    const {result,study,g,tally,counts}=observe(color);
    assert.equal(result.ok,true);
    assert.equal(study.path,undefined);
    assert.equal(study.newInformation,true);
    assert.equal(counts.mistaken,1);
    assert.equal(tally.retained,0);
    assert.equal(g.sockets.length,color?1:0);
    if(color)assert.equal(g.sockets[0].color,color);
  }
});
test('The confirmation comparison leaves relay and analogy flags fixed',()=>{
  const live=configuration('factoredframecomparisons');
  const prior=configuration('factoredframecomparisonswithoutconfirmations');
  assert(live.preserveConfirmation);
  assert.deepEqual(prior,{...live,preserveConfirmation:false});
});
