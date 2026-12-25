import assert from 'node:assert/strict';
import test from 'node:test';
import {scan,displacements} from '../../src/gsa/factors/scene.mjs';
import {carriers} from '../../src/gsa/factors/carrier.mjs';
import {borders,Drift,proposal} from '../../src/gsa/factors/drift.mjs';

function example(vertical=false,paint=8){
  // Horizontal motion meets a wall beyond three cells. The vertical
  // version has room for four, with a thin lip inside the last cell.
  const image=(x,y)=>{
    const rows=Array.from({length:21},()=>Array(21).fill(2));
    for(let j=3;j<=5;j++){
      rows[j][2]=paint;
      for(let u=vertical?17:15;u<21;u++)rows[j][u]=5;
    }
    for(let v=y-1;v<=y+1;v++)for(let u=x-1;u<=x+1;u++)rows[v][u]=7;
    return scan(vertical?rows.map((r,i)=>r.map((_,j)=>rows[j][i])):rows);
  };
  const s=image(4,7),t=s.objects.find(x=>x.color===7);
  const [g]=carriers([{t,rate:3,sign:[1,1],observation:{floor:new Map([[2,1]])}}]);
  const c={d:vertical?3:1},q=proposal(g,c);
  const land=(x=vertical?16:13)=>({delta:displacements(s,image(x,4))});
  return {s,g,c,q,land};
}
test('an observed residual predicts a new orientation and compares two stopping rules',()=>{
  const a=example(),b=example(true),model=new Drift(),constant=new Drift({constant:true});
  assert.deepEqual(a.q,[4,4]);
  assert.equal(model.projector(a.s,a.g)(a.q),undefined);
  for(const k of [model,constant])k.observe(a.s,[a.g],a.c,a.land(),'earlier');
  const x=model.projector(b.s,b.g)(b.q);
  assert.equal(x.ref,'earlier');
  assert.deepEqual(x.to,[4,16]);
  assert.deepEqual(constant.projector(b.s,b.g)(b.q).to,[4,13]);
  assert.deepEqual(x.alternatives,[3]);
  model.observe(b.s,[b.g],b.c,b.land(),'later');
  assert.deepEqual(model.projector(b.s,b.g)(b.q).alternatives,[]);
  assert.deepEqual(model.projector(a.s,a.g)(a.q).to,[13,4]);
});
test('a changed mark, a missing carrier and a contradictory landing have distinct status',()=>{
  const a=example(),b=example(true,4),model=new Drift();
  assert.equal(borders(a.s,a.g,a.q).length,1);
  assert.equal(borders(a.s,a.g,[5,4]).length,0);
  model.observe(a.s,[a.g],a.c,a.land(),1);
  assert.equal(model.projector(b.s,b.g)(b.q),undefined);
  model.observe(a.s,[a.g],a.c,{delta:{pairs:[]}},2);
  assert(model.projector(a.s,a.g)(a.q));
  model.observe(a.s,[a.g],a.c,a.land(4),3);
  assert.equal(model.projector(a.s,a.g)(a.q),undefined);
});
test('a single displacement without an identified floor remains a local observation',()=>{
  const a=example(),next=example(true);
  const model=new Drift(),control=new Drift({single:true});
  a.g.floor=new Set([undefined]);
  for(const engine of [model,control]){
    assert.equal(engine.observe(a.s,[a.g],a.c,a.land(),1).length,1);
  }
  assert.equal(model.projector(next.s,next.g)(next.q),undefined);
  assert.deepEqual(control.projector(next.s,next.g)(next.q).to,[4,13]);
  model.observe(a.s,[a.g],a.c,a.land(),2);
  assert.deepEqual(model.projector(next.s,next.g)(next.q).to,[4,13]);
});
test('a censored landing keeps the law compatible with the unseen portion, a visible counterexample removes it',()=>{
  const a=example(),b=example(true);
  const hidden=a.s.rows.map(row=>row.map((v,x)=>x>=11&&x<=14?9:v));
  const model=new Drift(),control=new Drift();
  const [r]=model.observe(scan(hidden),[a.g],a.c,a.land(),'partial',9);
  assert(r.free.most<r.distance);
  assert.equal(r.upper.most,r.distance);
  assert.deepEqual(model.projector(b.s,b.g)(b.q).to,[4,16]);
  control.observe(scan(hidden),[a.g],a.c,a.land(),'partial');
  assert.equal(control.projector(b.s,b.g)(b.q),undefined);
  model.observe(a.s,[a.g],a.c,a.land(7),'visible',9);
  assert.equal(model.projector(b.s,b.g)(b.q),undefined);
});
