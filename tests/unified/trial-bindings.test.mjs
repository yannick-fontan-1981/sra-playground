import {test} from 'node:test';
import assert from 'node:assert/strict';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {generation} from '../../src/gsa/knowledge/common/generation.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {admission} from '../../src/gsa/knowledge/common/admitted-relations.mjs';
import {allocation,counts,continuation} from '../../src/gsa/knowledge/common/local-constraints.mjs';
import {infer,receipt,panel} from '../../src/gsa/knowledge/common/parallel-fields.mjs';
import {construct,ground,reanchor,anticipate,reflect} from '../../src/gsa/knowledge/common/trial-bindings.mjs';
import {resources,contrast,paired} from '../../scripts/unified/transmission/resources.mjs';

const budget=extra=>measure({...initialEffort(),investigations:1,...extra},{direct:true});
const work=()=>generation(budget(),'example');
function assign(symbols,proposal,readings,renewable=true,control={},extra={},remaining=30){
  const m=budget(extra);
  const x=allocation({symbols,width:proposal.length,renewable,evidence:[{proposal,readings}]},
    m,generation(m,'plan'),control,remaining);
  return {...x,spent:m.report()};
}
const values=[1,2,3,4,5];
test('Exact occupants reserve their stock before displaced copies',()=>{
  assert.deepEqual(counts([1,1,1,2],[2,1,2,1]),['elsewhere','here','absent','elsewhere']);
  assert.deepEqual(counts([2,1,2,2],[3,2,2,4]),['elsewhere','absent','here','absent']);
  const x=assign([1,2,3],[1,2,3],['here','elsewhere','elsewhere'],false);
  assert(x.unique);
  assert.deepEqual(x.proposal,[1,3,2]);
  const bad=assign([1,2,3],[1,1,2],['here','elsewhere','elsewhere'],false);
  assert(bad.stop);
});
test('An unread duplicate does not turn an absent copy into a prohibition',()=>{
  const x=assign([1,2,3],[1,1,2],['absent',null,'absent']);
  assert.equal(x.unique,false);
  assert(x.forecast.includes('here/here/here'));
  assert.deepEqual(x.limits[0],[1,0,1]);
});
test('Exhausting a search cannot certify uniqueness',()=>{
  const p=[1,2,3,4],a=counts(p,[2,1,4,3]);
  for(const money of [{search:0},{walks:0},{edges:0},{search:12}]){
    const r=assign(values,p,a,true,{},money);
    assert(!r.unique&&!r.proposal);
  }
  const ambiguous=assign([1,2,3,4,5,6],[1,2,3,4,5],Array(5).fill(null));
  assert.equal(ambiguous.stop,'incomplete-search');
  assert(!ambiguous.proposal);
});
test('Both reports predicted before the first one, no continuation after a conclusive or unknown return',()=>{
  const p=[1,2,3,4],a=counts(p,[2,1,4,3]);
  const t=assign(values,p,a),q=t.coupled;
  assert.equal(t.stats.worlds,9);assert.equal(q.resolved,9);
  assert.equal(q.worst,1);
  assert(t.spent.branches<=32);
  const first=q.pairs.map(x=>x.split('|')[0]);
  const open=first.find(v=>first.filter(z=>z===v).length>1).split('/');
  const settled=first.find(v=>first.filter(z=>z===v).length===1).split('/');
  const c=continuation(q,open,work());
  assert.deepEqual(c.proposal,q.second);
  assert(c.forecast.length>1);
  assert.equal(continuation(q,settled,work()),undefined);
  assert.equal(continuation(q,[null,...open.slice(1)],work()),undefined);
  assert.equal(continuation(q,Array(4).fill('absent'),work()),undefined);
  assert.equal(assign(values,p,a,true,{noPairedProbe:true}).coupled,undefined);
  assert.equal(assign(values,p,a,true,{},{probes:1}).coupled,undefined);
  assert.equal(assign(values,p,a,true,{},{},14).coupled,undefined);
});
test('Changing orientation, colours and width preserves the distinction between source, entry and reference',()=>{
  for(const flip of [true,false])for(const n of [2,3,4])for(const reverse of [false,true]){
    const panel=sketch(n,flip,reverse),scene=scan(panel);
    const x=infer(scene,[5,6,7],work());
    assert.equal(x.width,n);assert.equal(x.axis,flip?1:0);
    assert.equal(x.source.length,n+1);
    assert.equal(infer(scene,[6],work()),undefined);
    assert.equal(infer(scene,[1,2,3,4,6],work()),undefined);
    assert.equal(reanchor(x,scene,[5,6],budget()).stop,undefined);
    const proposal=x.symbols.slice(0,n);
    const first=ground(x,proposal,work());
    assert.equal(first.length,1);
    const moved={...x,available:x.available.slice(1),entered:proposal.slice(0,1),
      locations:x.available.slice(1).map((_,i)=>i),renewable:false};
    assert.deepEqual(ground(moved,proposal,work())[0].p,x.source[0]);
    assert.deepEqual(ground(moved,proposal,work(),{fixedLocation:true})[0].p,x.source[1]);
  }
});
function paint(m,x,y,c,r=1){
  for(let i=y-r;i<=y+r;i++)for(let j=x-r;j<=x+r;j++)m[i][j]=c;
}
function sketch(n=3,flip=false,reverse=false){
  const m=Array.from({length:40},()=>Array(42).fill(13));
  for(let i=0;i<n;i++){
    paint(m,4+6*i,4,11);paint(m,4+6*i,27,12);
  }
  for(let i=0;i<=n;i++)paint(m,4+6*i,34,i+1);
  const grid=reverse?m.map(r=>r.toReversed().map(t=>15-t)):m;
  return flip?grid[0].map((_,i)=>grid.map(r=>r[i])):grid;
}
test('Local evidence must be a new echo, and display and surrounding marks have distinct roles',()=>{
  const m=sketch(),before=scan(m),x=infer(before,[6,5],work()),p=[1,2,3];
  assert.equal(receipt(before,before,x,p,[11,11,11],work()),undefined);
  paint(m,4,4,1);
  paint(m,4,13,9,2);paint(m,10,13,8,2);
  for(const [i,c]of p.entries())paint(m,4+6*i,13,c);
  const after=scan(m),visible=panel(after,x,work());
  assert.deepEqual(receipt(before,after,x,p,visible.display,work()).readings,['here','elsewhere','absent']);
  assert.equal(receipt(after,after,x,p,visible.display,work()),undefined);
  assert.equal(receipt(before,after,x,[1,3,2],visible.display,work()),undefined);
  paint(m,10,11,13,0);
  assert.equal(receipt(before,scan(m),x,p,visible.display,work()).readings[1],null);
});
test('Reanchor by observation after a reverse write or a hole in the inventory, no read on unrelated commands',()=>{
  const m=sketch(),before=scan(m),x=infer(before,[6,5],work());
  const cost=budget({investigations:3}),g=generation(cost,'entry');
  const r={law:{effect:'conform',missing:[0,1,2]},ref:'site',id:'x'};
  const plan=construct(x,r,{cost,remaining:14},()=>true,g,{},{}),first=plan.steps[0];
  assert.equal(anticipate(x,before,{d:5},cost),undefined);
  const f=anticipate(x,before,first,cost);
  paint(m,16,27,1);paint(m,4,34,13);
  const received=reflect(x,before,scan(m),f,cost);
  assert.equal(received.status,'confirmed');
  assert.deepEqual(x.slots[0],[16,27]);
  assert.equal(x.renewable,false);
  assert.deepEqual(ground(x,[1,2,3],work())[0].p,[10,34]);
  paint(m,10,34,13);
  assert(reanchor(x,scan(m),[6,5],budget()).stop);
});
test('The closed course carries no concrete mapping, and all planned interventions use the common boundary',()=>{
  for(const c of Object.values({...paired,...contrast}))assert(admission(c));
  const bad=structuredClone(paired.active);
  bad.lessons.find(t=>t.proposition.kind==='allocation').positions=[0];
  assert.throws(()=>admission(bad));
  assert(!JSON.stringify(resources).match(/MIND|DICO|HOLE|CATL/));
  assert.throws(()=>admission({...paired.active,controls:{code:true}}));
});
