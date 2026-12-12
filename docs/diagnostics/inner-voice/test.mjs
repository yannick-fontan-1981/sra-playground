import assert from 'node:assert/strict';
import {compare} from './banc.mjs';
import {ask,assess,review} from './revision.mjs';
const {base,observer,active,report}=await compare();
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
console.log('IV-01 OK',report.map(s=>[s.mode,s.actions,s.memoryChange,s.firstChoiceChange]));
