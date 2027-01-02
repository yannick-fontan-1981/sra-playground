import {test} from 'node:test';
import assert from 'node:assert/strict';
import {asset} from '../../scripts/unified/transmission/pattern-growth.mjs';
import {read} from '../../scripts/unified/harness.mjs';

test('credit transfer by reuse of a convention stays within one opening',()=>{
  const {comparison:t,extra,links,inverse}=read(asset);
  assert.equal(t.totals.complete,27);
  assert.equal(t.totals.reached,189);
  assert.equal(t.same,39);
  assert.equal(t.admission,6);
  assert.deepEqual(t.opened.map(t=>t.issued).sort((a,b)=>a-b),[4,39]);
  assert(t.opened.every(t=>!t.terms.includes('reciprocity')));
  assert.equal(t.added.length,2);
  assert.equal(t.totals.forms,18);
  assert.equal(extra.declarations.length,36);
  assert.deepEqual(inverse.filter(t=>t.closed).map(t=>t.code).sort(),['CONN','DAME','STCK']);
  assert(links.every(t=>!t.independent));
  assert.deepEqual(links.map(t=>t.contrasts[0].delta),[5,0,0,0]);
  assert.deepEqual(t.consulted.map(t=>t.emitted),[7,0,0]);
});

test('the same possible first move competes differently if its predicted consequences are withheld',()=>{
  const x=read('docs/unified/evidence/U886b-cases.json.gz').report.combined;
  const {evidence:e,fixed,source:s}=x;
  assert.equal(e.receipts.length,37);
  assert.equal(e.receipts.filter(t=>t.observed!=null).length,34);
  assert.deepEqual(e.credit,[4,8,17,21,32,43]);
  assert.deepEqual(fixed.map(t=>t.at),[1,5]);
  assert.equal(fixed[0].base.length,4);
  assert.equal(fixed[0].withdrawn.length,1);
  assert.equal(fixed[1].base.length,1);
  for(const t of fixed){
    assert.notDeepEqual(...t.choices);
    assert.equal(t.charges[0].search,t.charges[1].search);
    assert.equal(t.base.gains[4]>0,true);
    assert.equal(t.withdrawn.gains[4],0);
  }
  assert.equal(x.unopposed.at,30);
  assert.equal(x.unopposed.actual.status,'contradicted');
  assert.deepEqual(e.guards.map(t=>t.at),[15,29,30,40,41]);
  assert.equal(s.unsafe.won,4);
  assert.equal(s.shallow.won,6);
  assert.equal(s.shallow.n,51);
  assert.equal(s.free.contradictions,1);
  assert.equal(s.forget.won,1);
});
