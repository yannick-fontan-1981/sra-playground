import test from 'node:test';
import assert from 'node:assert/strict';
import {align} from '../../scripts/unified/missing-opening.mjs';
import {read} from '../../scripts/unified/harness.mjs';

function rows(){
  const row={code:'pair',view:'native',seed:4,opening:'start'};
  const step=(level,action,after)=>({level,action,after});
  const k={...row,won:1,steps:[step(1,2,'new'),step(2,1,'turn')]};
  const r={...row,won:2,steps:[step(1,1,'mid'),step(1,2,'new'),step(2,1,'turn'),step(2,3,'end')]};
  return {k,r};
}
test('do not confuse an early disagreement on a success with the next loss',()=>{
  const {k,r}=rows();
  const x=align(k,r);
  assert.equal(x.i,1);assert.equal(x.j,2);
  assert.equal(x.common,1);assert.equal(x.at,'turn');
  assert.equal(x.k,null);assert.deepEqual(x.r,{d:3});
});
test('refuse comparisons on divergent public state or source',()=>{
  for(const field of ['code','view','seed','opening']){
    const {k,r}=rows();k[field]='bad';assert.throws(()=>align(k,r));
  }
  for(const step of [0,1]){
    const {k,r}=rows();k.steps[step].after='other';
    assert.throws(()=>align(k,r));
  }
});
test('same action number at different coordinates is a divergence',()=>{
  const {k,r}=rows();
  k.steps[1]={level:2,action:6,point:{x:0,y:1},after:'a'};
  r.steps[2]={level:2,action:6,point:{x:1,y:1},after:'b'};
  assert.equal(align(k,r).common,0);
});
test('two unresolved cues elicit opposite replies to a control hypothesis',()=>{
  const {rows}=read('docs/unified/evidence/U830-losses.json.gz');
  const pair=rows.filter(t=>t.r[0].project.intent==='identify');
  assert.equal(pair.length,2);
  for(const t of pair){
    assert.equal(t.k.offered,false);
    const site=t.r[0].project.role.site;
    assert(t.k.first.requests.some(s=>s.end==='unresolved-trigger/'+site));
    assert.equal(t.k.last.left.walks,0);assert(t.k.last.left.edges>0);
  }
  assert.equal(pair.filter(t=>t.r[0].return.active===t.r[0].project.role.site).length,1);
  assert.equal(rows.filter(t=>t.k.last.left.edges===0).length,3);
});