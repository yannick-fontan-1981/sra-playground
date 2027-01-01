import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {read,digest} from '../../scripts/unified/harness.mjs';
import {authority,compare,verdict} from '../../scripts/unified/historical-verdict.mjs';
import {lexicon,render} from '../../scripts/unified/historical-report.mjs';
import {rows} from '../../scripts/unified/distillation-register.mjs';

const archive=read(authority);
const results=verdict(archive);
const {info,pairs}=results;
const probe=(code,k)=>pairs.find(t=>t.code===code&&t.relation===k);
test('historical declarations, openings, receipts and 107 independent replay records match',()=>{
  assert.equal(digest(archive),'4a6a5ba21d9928c1834ba3bbd9f989413051610ba3caf94542b2114a3b65eab4');
  assert.deepEqual([info.controls.actions,info.total.actions],[7078,18368]);
  assert.deepEqual(info.total.restorations,{undo:29,reset:9});
  assert.deepEqual([info.comparisons,info.replacement,info.decisions,info.loss,info.affected],[67,61,58,39,31]);
  assert.deepEqual([info.free,info.smaller,info.larger],[22,8,7]);
  assert.equal(Object.keys(info.byRelation).length,21);
  assert.equal(info.byRelation.relative,8);
  assert.equal(info.byRelation.itinerary,6);
});
test('unchanged access decisions are ineffective interventions, not erased authority',()=>{
  const retained=pairs.filter(t=>t.remaining);
  assert.equal(retained.length,6);
  assert.equal(retained.reduce((s,t)=>s+t.remaining,0),211);
  assert(retained.every(t=>t.relation==='access'&&t.remaining===t.times&&t.unchanged&&!t.motion&&!t.role));
  assert.deepEqual(pairs.filter(t=>t.role&&!t.motion).map(t=>[t.code,t.relation]),
    ['registration','relative','transformation'].map(k=>['DIM6',k]));
  assert.equal(pairs.filter(t=>t.motion&&t.role?.at<t.motion.at).length,16);
});
test('chosen premise, action and outcome are three distinct contrasts',()=>{
  const a=probe('DIM6','contact'),b=probe('LS20','transformation');
  assert.deepEqual([a.role.at,a.motion.at,a.won,b.role.at,b.motion.at,b.won],[16,20,0,17,21,1]);
  const x=probe('LS20','discovery'),y=probe('LS19','discovery');
  assert.deepEqual([x.motion.at,x.won,x.reference-x.steps,y.lost],[309,7,18,1]);
  const z=probe('LOGI','itinerary');
  assert.deepEqual([z.reference,z.steps,z.lost],[16,239,0]);
});
test('substituting a physical return or another treatment is detected',()=>{
  const a=results.refs.get('DIM6'),b=structuredClone(a);
  b.r.steps[0].after='0'.repeat(64);
  assert.throws(()=>compare(a,b,'contact'));
  const rows=archive.rows.slice();
  [rows[0],rows[1]]=[rows[1],rows[0]];
  assert.throws(()=>verdict({...archive,rows}));
});
test('all winning H records have a specific test and both directions remain distinct',()=>{
  assert.equal(render(results),readFileSync('docs/unified/U769-attribution.md','utf8').replaceAll('\r\n','\n'));
  const h=rows().filter(t=>t.mode==='H');
  assert.equal(h.length,40);
  for(const t of h){
    assert(t.page.endsWith('#'+t.code.toLowerCase()));
    assert(t.up&&t.down&&t.up!==t.down&&t.next.length>20);
  }
  assert.deepEqual(new Set(Object.keys(lexicon)),new Set(pairs.map(x=>x.relation)));
  for(const [,name]of Object.values(lexicon))assert(existsSync('src/gsa/factors/'+name+'.mjs'));
});
