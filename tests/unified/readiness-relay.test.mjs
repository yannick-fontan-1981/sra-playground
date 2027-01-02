import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {cede,spent,student,seal} from '../../scripts/unified/readiness/relay.mjs';
import {registry,game,openCode,read,recordAt,digest} from '../../scripts/unified/readiness/admissions.mjs';
const full=initialEffort();
test('the only admissions match the historical development receipts',()=>{
  assert.equal(registry.length,40);
  assert.equal(registry.reduce((s,t)=>s+t.levels,0),270);
  assert.equal(registry.filter(x=>x.population==='A').length,10);
  assert.equal(registry.filter(x=>x.population==='B').length,30);
  for(const {code}of registry){
    const t=game.get(code);
    assert.equal(openCode(code).levels,t.budgets.length);
    for(const id of [t.memoryDigest,t.receipt,t.opening])assert.match(id,/^[a-f0-9]{64}$/);
    assert(t.budgets.every(x=>x>0&&Number.isInteger(x)));
  }
  assert.throws(()=>openCode('outside'));
  assert.throws(()=>recordAt());
  assert.throws(()=>read('docs/unified/evidence/outside.json.gz'));
  assert.throws(()=>read('../u-lab/U926-relay/active/OUTSIDE.json.gz'));
});
test('same budget and evidence rules as native development',()=>{
  const text=p=>readFileSync('scripts/unified/'+p+'.mjs','utf8').replaceAll('\r\n','\n');
  const original=text('harness'),local=text('readiness/admissions');
  assert(local.includes(original.slice(original.indexOf('export function check('),original.indexOf('export function capture(')).trim()));
  const conditions=text('teach-conditions');
  const reader=conditions.slice(conditions.indexOf('let cached;\nexport function conditionsFor'),conditions.indexOf('if(process.argv[1]')).trim();
  assert(reader.length>150&&local.replace('  openCode(c);\n','').includes(reader));
});
test('one exhausted dimension cannot borrow from a different account',()=>{
  assert.deepEqual(spent(full,full),Object.fromEntries(Object.keys(full).map(k=>[k,0])));
  for(const k of Object.keys(full)){
    const empty={...full,[k]:0};
    assert.equal(spent(full,empty)[k],full[k]);
    assert.throws(()=>spent(empty,full));
    for(const n of [-1,0.5,NaN])assert.throws(()=>spent(full,{...full,[k]:n}));
    assert.equal(cede('reserve',{left:empty}),'half');
    assert.equal(cede('reserve',{left:{...full,[k]:full[k]/2}}),'half');
    assert.equal(cede('reserve',{left:{...full,[k]:full[k]/2+1}}),undefined);
    assert.equal(cede('decline',{left:empty}),undefined);
  }
});
test('an unknown receipt cannot count as a credit and a solo never elects H',()=>{
  const x={left:full,unmeasured:true,conflict:true,changedActor:true};
  for(const arm of ['decline','credit','reserve']){
    assert.equal(cede(arm,x),undefined);
    assert.equal(cede(arm,{...x,abstain:true}),'abstain');
  }
  assert.equal(cede('credit',{...x,credit:true}),'boundary');
  for(const arm of ['empty','active','restart'])
    assert.equal(cede(arm,{...x,abstain:true,failed:true,credit:true}),undefined);
  assert.throws(()=>cede('unknown',x));
});
test('the solo chamber remains byte identical, no history module',async()=>{
  const room=await student();
  assert.equal(digest(room.manifest.listing),seal);
  const paths=room.manifest.listing.map(([p])=>p);
  assert.deepEqual(paths.filter(p=>!p.startsWith('src/')),['scripts/unified/transmission/student.mjs']);
  assert(!paths.some(p=>/\/(?:readiness|evidence)\/|\/(?:agent|model-advisor|history|handover|panel)\.mjs$/.test(p)));
});
