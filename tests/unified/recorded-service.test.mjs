import test from 'node:test';
import assert from 'node:assert/strict';
import {beginning,jointTick,openings,exposed,nameOf} from '../../src/gsa/joint-tick.mjs';
import {chart} from '../../src/gsa/echo-plan.mjs';
import {bar} from '../../src/gsa/echo-projection.mjs';

function portal(){
  const adj=new Map();
  for(const [k,up,down,left,right] of [
    ['s','a',null,null,'p'],['a',null,'s'],['p',null,null,'s'],['b',null,null,null,'goal'],['goal',null,null,'b']
  ])adj.set(k,[k,up,down,left,right]);
  return {origin:'s',hud:{slots:[{},{}]},adj,doors:[],holds:['a'],targets:['goal'],
    portals:[{pad:'a',a:'p',b:'b'}]};
}
test('an unusable command can delay an input without advancing the world',()=>{
  const g=portal(),start=beginning(g),plan=chart(g,start,4);
  assert.deepEqual(plan.path.map(t=>t.d),[1,5,4,4]);
  assert.equal(chart(g,start,3).path,undefined);
  const ready=plan.path[1].s;
  const stalled=jointTick(g,ready,2);
  assert.equal(stalled.kind,'blocked');assert.equal(stalled.s,ready);
  assert.equal(jointTick(g,ready,5).kind,'empty');
  const first=jointTick(g,ready,4);
  assert.equal(first.s.p,'b');assert.equal(first.jumps[0].id,-1);
  assert.equal(jointTick(g,first.s,5).kind,'clear');
  const early=jointTick(g,ready,1);
  assert.deepEqual(exposed(early.s),[]);
  const later=jointTick(g,early.s,2);
  assert.deepEqual(exposed(later.s),['a']);
  assert.equal(jointTick(g,later.s,4).s.p,'p');
});
test('pressure, persistent toggles and an autonomous actor have distinct clocks',()=>{
  const g=portal();
  g.portals=[];g.other='origin';
  g.adj.set('origin',['origin',null,null,null,'gate']);
  g.adj.set('gate',['gate',null,null,'origin','b']);
  g.doors=[{home:'gate',pad:'a',latch:false}];
  const s=beginning(g),on=jointTick(g,s,1).s;
  assert.deepEqual(openings(g,on),[true]);
  assert.equal(on.q,'origin');
  const loss=jointTick(g,on,2);
  assert.equal(loss.lost,true);assert.equal(loss.s.q,null);
  assert.equal(jointTick(g,loss.s,1).s.q,null);
  assert.equal(jointTick(g,loss.s,5).s.q,'origin');
  g.doors[0].latch=true;
  const toggled=jointTick(g,jointTick(g,beginning(g),1).s,2).s;
  assert.equal(toggled.q,'gate');assert.deepEqual(openings(g,toggled),[true]);
  assert.deepEqual(openings(g,jointTick(g,toggled,1).s),[false]);
  assert.notEqual(nameOf(toggled),nameOf({...toggled,back:'b'}));
});
test('a single tick can include an independent transfer of an old actor',()=>{
  const g=portal(),s=beginning(g,[[{d:4,p:'p'}]]);
  const e=jointTick(g,s,1);
  assert.deepEqual(e.jumps,[{id:0,from:'p',to:'b'}]);
  assert.equal(e.s.p,'a');
  assert.deepEqual(e.s.echoes,['b']);
  assert.equal(bar({bar:15,width:16},2,2),15);
  assert.equal(bar({bar:15,width:16},4,2),14);
});
