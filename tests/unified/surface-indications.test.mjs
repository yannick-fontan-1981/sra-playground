import test from 'node:test';
import assert from 'node:assert/strict';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {indicatedSurfaces,symmetries,commonCentre} from '../../src/gsa/factors/surface-indications.mjs';
import {createSurfaceReader} from '../../src/gsa/factors/surface-intentions.mjs';
import {combine} from '../../scripts/unified/surface-trials.mjs';
import {read} from '../../scripts/unified/harness.mjs';

function opening({step=[1,0],n=7,home=[3,3],end=[0,0],light=2,ground=4,ink=1,
  forbid=[],jump=[],draw=[],pit=[],mix=false,shift=[1,1]}={}){
  const w=6*n+shift[0],h=6*n+shift[1];
  const rows=Array.from({length:h},()=>Array(w).fill(9));
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const p=[i,j],same=q=>String(q)===String(p);
    if(pit.some(same))continue;
    const dx=Math.abs(i-home[0]),dy=Math.abs(j-home[1]);
    const ordinary=dx===step[0]&&dy===step[1]||dx===step[1]&&dy===step[0];
    const base=(ordinary||jump.some(same))&&!forbid.some(same)?light:ground;
    for(let y=0;y<5;y++)for(let x=0;x<5;x++){
      const edge=Math.max(Math.abs(x-2),Math.abs(y-2));
      let tone=base;
      if(same(end)&&edge===1||same(home)&&x===1&&y>0&&y<4)tone=ink;
      if(same(end)&&!edge)tone=mix?7:5;
      if(draw.some(same)&&!edge)tone=7;
      rows[shift[1]+j*6+y][shift[0]+i*6+x]=tone;
    }
  }
  return rows;
}
const see=t=>indicatedSurfaces(scan(opening(t)),[6]);
const view=t=>({frame:opening(t),menu:[6],remaining:46});

test('Swaps and reflections derive a finite neighbourhood from a single vector',()=>{
  for(const x of [[0,4],[4,0],[3,3],[2,1],[1,3],[2,4]]){
    const delta=symmetries(x);
    assert.equal(delta.length,x[0]*x[1]&&x[0]!==x[1]?8:4);
    for(const y of delta)assert.deepEqual(new Set(symmetries(y).map(String)),new Set(delta.map(String)));
  }
});
test('The same analysis recovers displacements of several lengths and shapes',()=>{
  for(const step of [[1,0],[1,1],[2,0],[2,1],[3,1]]){
    const end=step[0]===2&&!step[1]?[1,1]:[0,0];
    const [candidate]=see({step,end}),{g,roles,edges,indication}=candidate;
    const i=roles.source.i;
    assert.deepEqual(g.cells[i].q,[3,3]);
    assert.deepEqual(g.cells[roles.goals[0]].q,end);
    assert.equal(edges[i].length,symmetries(step).length);
    assert.deepEqual(new Set(edges[i].map(e=>e.to)),new Set(indication.offered));
  }
});
test('Sparse supports are allowed, incompatible observed offers refute the same motion',()=>{
  assert.equal(see({pit:[[3,2]]})[0].indication.offered.length,3);
  assert.equal(see({jump:[[5,2]]}).length,0);
  assert.equal(see({forbid:[[3,2]]}).length,0);
  assert.equal(indicatedSurfaces(scan(opening()),[1,2,3,4]).length,0);
});
test('Relative positions survive palette substitution and changes of origin',()=>{
  const r=see({}),s=see({ground:7,light:3,ink:0,shift:[3,5]});
  assert.equal(s.length,1);
  assert.deepEqual(s[0].g.cells.map(t=>t.q),r[0].g.cells.map(t=>t.q));
  assert.deepEqual(s[0].g.cells.map(t=>t.p),r[0].g.cells.map(t=>[t.p[0]+2,t.p[1]+4]));
  assert.deepEqual(s[0].indication.offsets,r[0].indication.offsets);
});
test('A destination attribute can turn two places into obligations in the computed order',()=>{
  const m=view({mix:true,draw:[[1,0],[5,2]]});
  const active=createSurfaceReader({indicated:true}).consider(m);
  const cut=createSurfaceReader({indicated:true,unlinked:true}).consider(m);
  assert.equal(active.proof.contrast.required.length,2);
  assert.equal(cut.proof.contrast.required.length,0);
  assert(active.proof.length>cut.proof.length);
  assert(!createSurfaceReader({indicated:true}).consider({...m,remaining:1}));
});
test('A command chosen elsewhere can invalidate the pending continuation',()=>{
  const reader=createSurfaceReader({indicated:true});
  const a=reader.consider(view({}));
  assert.notDeepEqual(a.command,{d:6,p:[27,21]});
  reader.commit({command:{d:6,p:[27,21]}});
  const feedback=reader.receive({...view({home:[4,3]}),credit:false});
  assert.equal(feedback.status,'moved');
  assert.equal(feedback.expected,false);
  const b=reader.consider(view({home:[4,3]}));
  assert(!b.proof.resumed);
  assert.equal(b.proof.position,feedback.to);
});
test('The initial alternatives reduce in the presence of local evidence',()=>{
  const reader=createSurfaceReader({indicated:true});
  const a=reader.consider(view({}));
  reader.commit({command:a.command});
  const feedback=reader.receive({...view({home:[3,2],jump:[[0,4]]}),credit:false});
  assert.equal(feedback.status,'moved');
  assert(!feedback.signal.consistent);
  assert(!reader.consider(view({home:[3,2],jump:[[0,4]]}))?.proof.contrast);
});
test('The replayed diagnostic separates scale and obligation and keeps all controls',()=>{
  const [b,c,d]=['b','c','d'].map(k=>combine([read('docs/unified/evidence/U636'+k+'-surfaces.json.gz')]));
  assert.deepEqual(Object.values(b.totals).map(t=>t.won),[2,1,0]);
  assert.equal(b.records[0].unlinked.first.at,8);
  assert.equal(c.records.length,40);
  assert.equal(c.totals.active.won,14);
  assert.equal(d.records.length,30);
  assert.equal(d.totals.active.won,134);
});
test('The destination remains a distinct layer on an offered place',()=>{
  const learner=createSurfaceReader({indicated:true,centred:true,layered:true});
  const result=learner.consider(view({step:[2,0],end:[1,3]}));
  assert(result.terminal);
  assert.equal(result.proof.length,1);
  assert.deepEqual(result.command.p,[9,21]);
});
test('A centre is invariant to reflections and to exchange of the two axes',()=>{
  const transpose=a=>a[0].map((_,i)=>a.map(r=>r[i]));
  const a=[[4,4,4,4],[4,2,2,4],[4,2,2,4],[4,4,4,4],[4,4,4,4]];
  const b=a.map(r=>r.slice());
  b[2][1]=7;
  for(const [z,value]of [[a,2],[b,undefined]]){
    for(const r of [z,transpose(z)])for(const t of [r,r.slice().reverse()]){
      assert.equal(commonCentre(t),value);
      assert.equal(commonCentre(t.map(l=>l.slice().reverse())),value);
    }
  }
  assert.equal(commonCentre([[0,0],[0,0]]),0);
});
test('A moved rival supersedes a stationary mark only after the actual choice',()=>{
  const [b,c,d]=['b','c','d'].map(k=>combine([read('docs/unified/evidence/U637'+k+'-surfaces.json.gz')]));
  const {active,layered,initial}=b.records[0];
  assert.equal(layered.hash,initial.hash);
  const revised=active.reviews.filter(t=>t.result.revision);
  assert.equal(revised.length,1);
  assert.equal(layered.first.at,revised[0].at+1);
  assert.equal(layered.won,active.won);
  assert.equal(c.totals.active.won,14);
  assert.equal(d.records.length,30);
  assert.equal(d.totals.active.won,140);
  assert(d.records.every(t=>t.active.won>=2));
});
