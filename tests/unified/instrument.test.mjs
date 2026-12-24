import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Instrument } from '../../src/gsa/instrument.mjs';
import { linkedControls } from '../../src/gsa/linked-controls.mjs';
import { firstHit, orientedRoutes, wrap } from '../../src/gsa/bearing-plans.mjs';
import { Knowledge } from '../../src/gsa/knowledge.mjs';

const colours=[10,2,3,4,9,0,7,1,15,13];
const range=n=>Array.from({length:n},(_,i)=>i);
const key=(x,y)=>x+'/'+y;

// A rectangular, two-tone binary editor. The same symbols can be ordered
// in either sense and can encode periods unrelated to the number of bits.
function scene(phases,focus,scale=1){
  const grid=range(32).map(()=>Array(37).fill(0));
  function box(x,y,w,h,v){
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)grid[j][i]=v;
  }
  box(0,0,37,21,1);box(1,1,35,19,0);
  box(1,10,5,5,1);box(2,11,3,3,2);box(5,12,1,1,3);
  const target=phases.length===1?11:26;
  box(target-2,3,5,5,4);box(target-1,4,3,3,0);box(target,5,1,1,5);
  const buttons=new Map();
  for(const [i,value]of phases.entries()){
    const x=i?26:11;
    box(x-1,11,3,3,5);
    if(focus===i)box(x,12,1,1,3);
    box(x,14,1,6,6);box(x,21,1,3,6);
    box(x-2,24,5,4,7);
    for(const bit of range(5))if(value&(1<<bit))box(x-2+bit,25,1,1,8);
    for(let dy=0;dy<4;dy++)for(let dx=-2;dx<=2;dx++)buttons.set(key(x+dx,24+dy),i);
  }
  const rows=grid.flatMap(r=>Array(scale).fill(r.flatMap(c=>Array(scale).fill(colours[c]))));
  return {rows,buttons};
}

const menu=['ACTION3','ACTION4','ACTION6'];
test('controls rebind through palette, reflection, rotation, scale and non-square fields',()=>{
  const flip=rows=>rows[0].map((_,i)=>rows.map(r=>r[i]).reverse());
  for(const s of [1,2,3])for(const reflect of [true,false]){
    let {rows}=scene([6,5],-1,s);
    if(reflect)rows=rows.map(r=>r.slice().reverse());
    const commands=menu.concat('ACTION1','ACTION2');
    for(let i=0;i<4;i++){
      const field=linkedControls(rows,commands);
      const joint=linkedControls(rows,commands,true);
      assert(field);
      assert.deepEqual(joint.panels,field.panels);
      assert.deepEqual(joint.nodes,field.nodes);
      assert.equal(field.nodes.length,2);
      assert.equal(field.scale,s);
      assert.equal(field.read(rows).length,2);
      assert.equal(field.selected(rows),undefined);
      rows=flip(rows);
    }
  }
  const {rows}=scene([2,1],-1);
  assert.equal(linkedControls(rows,menu.slice(0,2)),undefined);
  for(const row of rows)for(const [i,c]of row.entries())if(c===colours[6])row[i]=colours[0];
  assert.equal(linkedControls(rows,menu),undefined);
});

test('nearer interceptors, cyclic wrap, competing bearings and a work bound',()=>{
  const group=[{x:2,y:0,r:1},{x:9,y:0,r:1}];
  const source={x:0,y:0,dx:1,dy:0};
  assert.equal(firstHit(group,-1,source,1,0).i,0);
  assert.equal(firstHit(group,-1,source,-1,0),undefined);
  const field={nodes:group,source,target:{x:9,y:-6,r:1}};
  const cycle=range(12),models=[{offset:0,sense:1},{offset:0,sense:-1}];
  const r=orientedRoutes(field,cycle,[2,10],undefined,models);
  assert.deepEqual(r.routes[0].path.map(e=>e.shifts),[1,2]);
  assert.deepEqual(r.routes.map(p=>p.model.sense),[1,-1]);
  assert(orientedRoutes(field,cycle,[2,10],undefined,models,1).exhausted);
  assert.equal(orientedRoutes(field,cycle,[10,14],undefined,models),undefined);
});

function study(n,sense,scale,options={}){
  const world={knowledge:new Knowledge(),options:{instrument:options}};
  const instrument=new Instrument(world);
  const trials=[],calls=[],seen=[];
  let serial=0;
  for(const initial of [[n-1],[1,2]]){
    world.scope='scene/'+trials.length;
    instrument.boundary();
    let focus=-1,phases=initial.slice(),win=false;
    const observation=()=>({rows:scene(phases,focus,scale).rows,
      o:{available_action_refs:menu,observation_ref:'visible/'+(++serial)}});
    let before=observation();
    for(let left=72;left>0&&!win;left--){
      const proposal=instrument.propose({...before,left});
      if(!proposal)break;
      const {command,induction}=proposal;
      const {action_ref:k,data}=command;
      calls.push(k);
      if(k==='ACTION6'){
        const x=Math.floor(data.x/scale),y=Math.floor(data.y/scale);
        if(x===5&&y===12){
          const requested=phases.length===1?[0]:[wrap(sense*(n/4),n),0];
          seen.push(phases.slice());
          win=requested.every((p,i)=>p===phases[i]);
          if(!win)phases=initial.slice();
        }else{
          focus=scene(phases,focus).buttons.get(key(x,y));
          assert.notEqual(focus,undefined);
        }
      }else{
        assert(focus>=0);
        phases[focus]=wrap(phases[focus]+(k==='ACTION4'?1:-1),n);
      }
      const after=observation();
      const result=instrument.observe({before,after,credit:win,
        trial:{source:before.o.observation_ref,action:command}});
      if(win)assert(induction.intent.inference.terminal);
      if(!induction.intent.inference.terminal)assert.equal(result.matched,true);
      before=after;
    }
    trials.push(win);
  }
  return {trials,calls,seen,knowledge:world.knowledge};
}
test('a closed order predicts unseen combinations and a failed sense is reversible',()=>{
  for(const n of [8,12,20])for(const sense of [-1,1]){
    const r=study(n,sense,2);
    assert.deepEqual(r.trials,[true,true]);
    assert.equal(r.knowledge.find('cyclic-successor').length,n);
    const anchors=r.knowledge.find('angular-anchor');
    assert.equal(anchors.length,1);
    const copy=new Knowledge(r.knowledge.checkpoint());
    const restored=new Instrument({knowledge:copy,options:{instrument:{}}});
    assert.equal(restored.calibrations.size,1);
    const k=copy.find('bearing-order').find(id=>copy.status(id).state==='supported');
    assert(k);
    const [proof]=copy.beliefs.byClaim.get(anchors[0]);
    copy.contest(proof.id);
    assert.equal(copy.status(k).state,'open');
    copy.restore(proof.id);
    assert.equal(copy.status(k).state,'supported');
    assert.equal(r.seen.length,sense===1?2:3);
    assert.deepEqual(r.seen.at(-1),[sense===1?n/4:3*n/4,0]);
  }
  assert.deepEqual(study(12,1,1,{single:true}).trials,[true,false]);
  const local=study(12,1,1,{local:true});
  assert.deepEqual(local.trials,[true,true]);
  assert(local.calls.length>study(12,1,1).calls.length);
  assert.deepEqual(study(12,1,1,{fixed:true}).trials,[false,false]);
});
