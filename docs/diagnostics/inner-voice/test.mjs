import assert from 'node:assert/strict';
import {compare} from './banc.mjs';
import {ask,assess,review,scopeReview} from './revision.mjs';
import {readFile,writeFile} from 'node:fs/promises';
const {base,observer,active,report,broad,initial,masked,muted,unlinked}=await compare(true);
assert.deepEqual(report[2].applied,[17]);
assert.deepEqual(active.rows.filter((r,i)=>r.memory!==base.rows[i].memory).map(t=>t.n),[17]);
assert.deepEqual(active.rows.map(t=>t.control),base.rows.map(t=>t.control));
assert.equal(active.rows[16].role,active.rows[16].after);
assert.equal(active.rows[17].role,null);
assert.equal(active.rows[16].value,null);
assert.equal(active.rows[17].separation,'not-tested');
assert.equal(active.rows[19].separation,'contradicted');
assert.ok(!observer.rows[24].decision && observer.rows[24].separation==='confirmed');
assert.equal(active.rows[1].turn.repeat,false);
assert.equal(active.rows[5].turn.repeat,true);
assert.deepEqual(active.rows.slice(21,23).map(t=>t.turn.from),[21,19]);
const input={recalled:{signature:'p',before:'b',after:'c'},before:'t',after:'u',
  sameScope:true,identity:true,primary:'contradicted',secondary:'confirmed'};
assert.deepEqual(review(input).proposal,{signature:'p',before:'t',after:'u'});
for(const change of [{sameScope:false},{identity:false},{recalled:null},{primary:'unreadable'},
  {secondary:'unknown'},{secondary:'contradicted'},{after:'t'},{primary:'confirmed'}])
  assert.equal(review({...input,...change}),null);
const same={sources:['x','y'],links:[{control:'a',source:'x'},{control:'b',source:'x'}],choices:[],requests:[]};
const split={...same,links:[same.links[0],{control:'b',source:'y'}]};
assert.equal(assess(same,split),'confirmed');
for(const bad of [null,{...split,choices:[{}]},{...split,requests:['x']},
  {...split,links:[...split.links,same.links[1]]},{...split,links:[same.links[0],{control:'c',source:'y'}]},
  {...split,links:[same.links[0],same.links[0]]}]) assert.equal(assess(same,bad),'unknown');
const f={prior:'g',returned:'h',source:'x',value:'diamond'};
const q={kind:'reply',source:'x',known:[f]};
const record={before:'g',after:'h',source:'x',value:'diamond',status:'confirmed',epoch:2,n:1};
assert.equal(ask(q,[record],2,['h']).from,1);
for(const bad of [{epoch:1},{source:'y'},{after:'g',before:'h'},{status:'contradicted'},{value:'ring'}])
  assert.equal(ask(q,[{...record,...bad}],2,['h']),null);
assert.equal(ask(q,[],2,['h']),null);
assert.equal(ask(q,[record],2,[]),null);
const tracked=review(input).proposal;
const attempt={tracked,existing:tracked,ordinary:undefined,identity:true,sameScope:true,
  primary:'contradicted',secondary:'contradicted',known:0,initialOnly:true};
assert.equal(scopeReview(attempt).retain,false);
assert.equal(scopeReview({...attempt,ordinary:tracked,primary:'confirmed'}).retain,false);
assert.equal(scopeReview({...attempt,known:1}).retain,true);
assert.equal(scopeReview({...attempt,known:1,initialOnly:false}).retain,false);
assert.equal(scopeReview({...attempt,secondary:'not-tested'}).retain,true);
for(const change of [{existing:null},{identity:false},{sameScope:false},{secondary:'unknown'},
  {ordinary:{...tracked,after:'another'}},{existing:{...tracked,signature:'another'}}])
  assert.equal(scopeReview({...attempt,...change}),null);
for(const passage of [base,initial,broad,masked,muted,unlinked]) {
  assert.equal(passage.stop,'win');
  assert.equal(passage.completed,6);
}
assert.deepEqual(broad.rows.map(t=>t.control),base.rows.map(t=>t.control));
for(const s of [broad,initial]) {
  assert.equal(s.rows[17].role,s.rows[16].after);
  assert.equal(s.rows[19].scope.broad,'contradicted');
}
assert.equal(broad.rows[19].role,null);
assert.equal(initial.rows[19].role,initial.rows[16].after);
assert.deepEqual(initial.costs,[4,4,4,4,7,5]);
assert.deepEqual(base.costs,[4,4,4,4,7,6]);
assert.ok(unlinked.rows.every(t=>!t.decision));
assert.ok(muted.rows.every(t=>!t.pre && !t.post));
const a=base.rows[23], b=initial.rows[23];
for(let i=0;i<24;i++) {
  const l=base.rows[i],r=initial.rows[i];
  assert.equal(l.image,r.image);
  assert.ok(l.image.length===4096 && l.before===r.before && l.remaining===r.remaining);
  if(i<23) assert.deepEqual([l.control,l.why,l.check,l.observed],[r.control,r.why,r.check,r.observed]);
}
assert.deepEqual([a.control,b.control,b.turn.from,b.withdrawal.from],['12,36','51,36',17,17]);
assert.deepEqual([b.withdrawal.control,b.withdrawal.why,b.withdrawal.before,b.withdrawal.remaining],
                 [a.control,a.why,a.before,a.remaining]);
assert.equal(b.turn.recalled.after,initial.rows[16].after);
assert.equal(b.separation,'confirmed');
assert.equal(b.status,'contradicted');
assert.equal(b.value,null);
assert.equal(a.separation,'contradicted');
assert.deepEqual(initial.rows.filter(r=>r.withdrawal).map(r=>r.n),[24]);
const proof={
  fixture:'../sic-bca-experiment/preuves/all.json', unit:'isolated family from L1', report,
  comparison:[base,active,broad,initial].map(s=>({mode:s.mode,steps:s.rows.slice(16,24).map(
    ({n,control,before,after,status,separation,role,turn,scope,withdrawal})=>
      ({n,control,before,after,status,separation,role,from:turn?.from,scope,withdrawal}))})),
  explanations:initial.rows.map(({n,epoch,control,why,check,observed,pre,post,turn,applied,scope})=>
    ({n,level:epoch,control,why,check,observed,pre,post,from:turn?.from,applied,scope}))
};
const file=new URL('preuves.json',import.meta.url), serialized=JSON.stringify(proof,null,2)+'\n';
if(process.argv.includes('--ecrire')) await writeFile(file,serialized);
assert.equal(await readFile(file,'utf8'),serialized);
console.log('IV-01 + IV-02 OK',report.map(s=>[s.mode,s.actions,s.memoryChange,s.firstChoiceChange]));
