import test from 'node:test';
import assert from 'node:assert/strict';
import {scan,at,key} from '../../src/gsa/factors/scene.mjs';
import {sites,alignments,orbit,checkSites,evaluate} from '../../src/gsa/factors/site-roles.mjs';
import {chart,travel,possibilities,destinations,revise} from '../../src/gsa/factors/transport.mjs';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {sitesFor} from '../../scripts/unified/teach-sites.mjs';
import {trainingPacket} from '../../scripts/unified/panel.mjs';

function world(shape,p=[4,4],size=5,extra=false){
  const step=size+1,width=9*step+1;
  const rows=Array.from({length:width},()=>Array(width).fill(8));
  const offered=new Set(orbit(shape).map(d=>key(at(p,d))));
  if(extra)offered.add('0,0');
  for(let u=0;u<9;u++)for(let v=0;v<9;v++){
    if(u===1&&v===1)continue;
    const c=offered.has(key([u,v]))?12:9;
    const x=1+u*step,y=1+v*step;
    for(let j=0;j<size;j++)rows[y+j].fill(c,x,x+size);
    if(u===p[0]&&v===p[1])rows[y+1].fill(3,x+1,x+3);
    if(u===8&&v===8)rows[y+2][x+2]=1;
  }
  return scan(rows);
}
test('sparse translated supports expose different movement relations without a predefined stride',()=>{
  for(const shape of [[0,1],[0,2],[1,1],[1,3],[2,3],[3,3]]){
    const [area]=sites(world(shape));
    assert.equal(area.cells.length,80);
    assert(!area.get([1,1]));
    const origins=alignments(area).filter(a=>key(a.x.p)==='4,4');
    assert.deepEqual(origins.map(t=>t.shape),[shape]);
    assert.equal(origins[0].coverage,1);
    assert.equal(alignments(sites(world(shape,undefined,5,true))[0]).length,0);
  }
});
test('support contrast, displacement and carrier are stable after a change of scale and palette',()=>{
  const scene=world([1,3],undefined,6);
  for(const f of [x=>x.reverse(),x=>x[0].map((_,i)=>x.map(r=>r[i]))]){
    const n=scan(f(scene.rows.map(r=>r.map(t=>15-t))));
    const [area]=sites(n),[hint]=alignments(area);
    assert.deepEqual(hint.shape,[1,3]);
    assert.equal(hint.x.group.length,area.cells.length-8);
    assert.equal(hint.x.pattern.length>0,true);
    assert(hint.list.every(t=>t.contrast));
  }
});
test('an action is a test and only a visible arrival can teach a displacement',()=>{
  const memory=travel(),page=chart(),shape=[1,3],s=world(shape);
  const area=sites(s)[0];
  for(const x of area.cells)x.belief=evaluate(undefined,x);
  const [h]=possibilities(memory,area);
  assert(!h.supported);
  const [p]=destinations(memory,page,h,8);
  assert.equal(memory.laws.size,0);
  const target=p.field.cell;
  assert(h.list.includes(target));
  assert.deepEqual(p.command.p,target.source);
  const n=world(shape,target.p);
  assert(revise(memory,page,p.field,n,false).arrived);
  assert(possibilities(memory,sites(n)[0]).some(a=>a.supported));
  const denied=travel(),trial=chart();
  assert.equal(revise(denied,trial,p.field,s,false).arrived,false);
  assert(trial.refuted.size);
  assert(!possibilities(denied,area).length);
  assert(!memory.landmarks.size);
});
test('folded site lessons cannot include coordinates, roster or choices',async()=>{
  const data=read(evidence+'U68-sites.json.gz');
  for(const fold of data.folds)for(const code of fold.test){
    assert(!fold.donors.includes(code));
    assert.deepEqual(sitesFor(code),fold.models);
  }
  const code=data.folds[0].test[0];
  assert.deepEqual((await trainingPacket('factoredspace',code))[0].sites,sitesFor(code));
  assert(!('sites' in (await trainingPacket('factoredspacewithoutbare',code))[0]));
  assert.throws(()=>checkSites({point:{yes:3,no:1,belief:.3,at:[2,5]}}));
  assert.throws(()=>checkSites({policy:{yes:3,no:1,belief:.3}}));
});
