import assert from 'node:assert/strict';
import test from 'node:test';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {displace} from '../../src/gsa/factors/permutation.mjs';
import {carry,projectControls} from '../../src/gsa/factors/action-transport.mjs';
import {fieldsInMotion,tools} from '../../src/gsa/factors/transport-grids.mjs';
import {TransportStudy,transportPlan} from '../../src/gsa/factors/transport-study.mjs';
function boards(a,b,m=2,g=3,ink=[7,3,4,5,8,6,10,11,12]){
  const w=a[0].length*(m+2+g+2)+10,h=a.length*(Math.max(m,g)+2)+6;
  const rows=Array.from({length:h},()=>Array(w).fill(0));
  for(const [grid,start,r]of [[a,2,m],[b,a[0].length*(m+2)+5,g]]){
    for(const [i,row]of grid.entries())for(const [j,value]of row.entries()){
      for(let y=0;y<r;y++)for(let x=0;x<r;x++)rows[2+i*(r+2)+y][start+j*(r+2)+x]=ink[value];
    }
  }
  return scan(rows);
}
const a=[[0,1,2],[3,4,5],[6,7,8]],b=[[2,0,1],[5,3,4],[8,6,7]],
  c=[[2,0,1],[3,4,5],[6,7,8]];
const rotate=(a,y)=>a.map((r,i)=>i===y?[r.at(-1),...r.slice(0,-1)]:r);
test('transfer is defined on the moved support, with refusal on missing or duplicate sites',()=>{
  const points=[[-1,-1],[1,-1],[-1,1],[1,1]],p=[1,0,2,3];
  assert.deepEqual(carry(points,p,points[0],points[2]),[0,1,3,2]);
  assert.deepEqual(carry(points,p,points[0],points[0],1),[2,1,0,3]);
  assert.equal(carry(points,p,points[0],points[1]),undefined);
  assert.equal(carry(points,[1,1,2,3],points[0],points[2]),undefined);
  assert.equal(carry(points,[1,0,1,3],points[0],points[2]),undefined);
});
test('one measured row transports a programme to a second row, and a refusal removes that prediction',()=>{
  const s=boards(a,b),n=boards(c,b);
  const [{field,before,after,targets}]=fieldsInMotion(s,n);
  const controls=tools(s,field,{d:6,p:[2,2]},[6]),history=[{variable:0,before,after}];
  const {actions}=projectControls(field.points,controls,history,after);
  const chosen=actions.find(t=>t.index===3);
  assert.equal(chosen.measured,false);
  assert.deepEqual(displace(after,chosen.p),[2,0,1,5,3,4,6,7,8]);
  const path=transportPlan(after,targets[0],actions,3);
  assert.equal(path.path.length,2);
  assert.equal(transportPlan(after,targets[0],actions,1),undefined);
  history.push({variable:3,before:after,after});
  const remaining=projectControls(field.points,controls,history,after);
  assert(!remaining.actions.some(t=>t.index===3&&String(t.p)===String(chosen.p)));
});
test('a goal may be a stationary projection at a different scale, with palette relabelling',()=>{
  for(const m of [2,3,4])for(const g of [2,3,4])if(m!==g){
    const make=k=>boards(k,b,m,g,[2,7,1,6,9,4,3,10,11]);
    const pilot=new TransportStudy();
    let s=make(a),values=c,n=make(values);
    const menu=[6],center=2+Math.floor((m-1)/2);
    assert.equal(pilot.propose(s,menu,4),undefined);
    pilot.observe(s,n,{d:6,p:[center,center]},false);
    for(let i=2;i>=1;i--){
      const t=pilot.propose(n,menu,i);
      assert.equal(t.proof.objective,'portrait');
      assert.equal(t.suffix,i);
      assert.equal(t.terminal,i===1);
      assert.equal(t.command.p[0],center);
      values=rotate(values,(t.command.p[1]-center)/(m+2));
      s=n;n=make(values);
      assert.equal(pilot.effect(n,t),true);
      pilot.observe(s,i===1?undefined:n,t.command,i===1,t);
    }
    assert.deepEqual(values,b);
    assert.equal(pilot.counts.credited,1);
    assert.equal(pilot.counts.matched,1);
    assert(pilot.counts.linked>=1);
  }
});
test('a competing changing copy or lost token is not a conserved reference',()=>{
  const before=boards(a,b);
  assert.equal(fieldsInMotion(before,boards(c,c)).length,0);
  const vanished=boards([[2,0,1],[3,4,5],[6,7,0]],b);
  assert.equal(fieldsInMotion(before,vanished).length,0);
  assert.equal(fieldsInMotion(before,before).length,0);
});
test('an exact match without credit rules out a proposed end, allowing a separate activation if available',()=>{
  const s=boards(a,b),n=boards(c,b);
  const pilot=new TransportStudy();pilot.propose(s,[5,6],9);
  pilot.observe(s,n,{d:6,p:[2,2]},false);
  const t=pilot.propose(n,[5,6],7);
  const third=boards(rotate(c,(t.command.p[1]-2)/4),b);
  pilot.observe(n,third,t.command,false,t);
  const last=pilot.propose(third,[5,6],6);
  const next=boards(b,b);
  pilot.observe(third,next,last.command,false,last);
  const finish=pilot.propose(next,[5,6],5);
  assert.deepEqual(finish.command,{d:5});
  pilot.observe(next,next,finish.command,false,finish);
  assert.equal(pilot.propose(next,[5,6],4),undefined);
  assert.equal(pilot.counts.credited,0);
});

import {periodicSupport} from '../../src/gsa/factors/action-transport.mjs';
test('a periodic support needs a full product and observed closure',()=>{
  const points=[[-2,-1],[0,-1],[2,-1],[-2,1],[0,1],[2,1]];
  assert.equal(periodicSupport(points.slice(1)),undefined);
  const chart=periodicSupport(points);
  assert.ok(chart.wraps([1,2,0,3,4,5]));
  assert(!chart.wraps([1,0,2,3,4,5]));
  assert.deepEqual(chart.reduce([4,-1]),[-2,-1]);
  assert.deepEqual(carry(points,[1,2,0,3,4,5],points[0],points[4],0,chart.reduce),[0,1,2,4,5,3]);
});
test('a reversal is inferred from a witnessed disagreement independently of a goal',()=>{
  const s=boards(a,b),n=boards(c,b);
  const [{field,before,after}]=fieldsInMotion(s,n);
  const controls=tools(s,field,{d:6,p:[2,2]},[6]);
  const history=[{variable:0,before,after}];
  const first=projectControls(field.points,controls,history,after);
  assert.equal(first.actions.find(t=>t.index===3).form,'translation');
  assert.ok(!first.actions.some(t=>t.form==='conditionalSign'));
  const updated=[2,0,1,4,5,3,6,7,8];
  history.push({variable:3,before:after,after:updated});
  const next=projectControls(field.points,controls,history,updated);
  const onThird=next.actions.find(t=>t.index===6);
  assert.equal(onThird.form,'conditionalSign');
  assert.deepEqual(displace(updated,onThird.p),[2,0,1,4,5,3,8,6,7]);
  assert.ok(!next.actions.some(t=>t.index===3&&!t.measured&&displace(after,t.p)[3]!==4));
});

import {compare,scenarios} from '../../scripts/unified/transport-contrast.mjs';
test('closure and sign may each be withheld without withholding ordinary translations',()=>{
  const s=boards(a,b),n=boards(c,b);
  const [{field,before,after}]=fieldsInMotion(s,n);
  const controls=tools(s,field,{d:6,p:[2,2]},[6]);
  const history=[{variable:0,before,after}];
  const go=flags=>projectControls(field.points,controls,history,history.at(-1).after,undefined,flags);
  const disabled={periodic:false,phase:false};
  assert.ok(go(disabled).actions.some(t=>t.index===3&&t.form==='translation'));
  history.push({variable:3,before:after,after:[2,0,1,4,5,3,6,7,8]});
  assert.ok(go({phase:true,periodic:false}).actions.some(t=>t.form==='conditionalSign'));
  assert.ok(!go({phase:false,periodic:true}).actions.some(t=>t.form==='conditionalSign'));
  assert.deepEqual(go(true),go({periodic:true,phase:true}));
});
test('a paired interaction can be zero despite a jointly necessary combination',()=>{
  const observations=[0,1].map(x=>({observed:{won:0},translation:{won:0},phase:{won:x},periodic:{won:x},both:{won:1}}));
  const r=compare(observations);
  assert.equal(r.interaction,0);assert.equal(r.jointlyNecessary,1);
  assert.equal(r.positive,1);assert.equal(r.negative,1);
  assert.deepEqual(r.compared.observed,{gains:2,losses:0});
  const all=scenarios();
  assert.equal(all.length,320);
  assert.equal(new Set(all.map(x=>JSON.stringify(x))).size,320);
});

import {contrastedProbe} from '../../src/gsa/factors/contrast-supports.mjs';
import {trial} from '../../scripts/unified/transport-lab.mjs';
test('an untried address can be redundant despite appearing nearer to the discrepancy',()=>{
  const projection=a=>a.effect;
  const a={effect:[0,2,1]},b={effect:[1,0,2]},c={};
  const t=contrastedProbe([a,b,c],projection,[{effect:[0,2,1]}]);
  assert.equal(t.choice,b);
  assert.equal(t.skipped,1);
  assert.equal(contrastedProbe([a,b,c],projection,[a,b]),undefined);
  assert.equal(contrastedProbe([c,b,a],projection,[a]),undefined);
  assert.equal(contrastedProbe([a,b],projection,[]),undefined);
});
test('a measurement challenges the inherited sign before acting on a new support',()=>{
  const task={w:3,h:5,axis:0,mixed:true,u:4,v:2,side:true,n:-1,center:true,mode:'both'};
  assert.equal(trial(task,true).won,0);
  assert.equal(trial(task,{contrast:true}).won,1);
});
