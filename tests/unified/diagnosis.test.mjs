import test from 'node:test';
import assert from 'node:assert/strict';
import { Diagnosis } from '../../src/gsa/diagnosis.mjs';

function act(d,i,options={}){
  const trial={seq:i,command:'move',source:'obs'+i,strategy:'try',proposals:[],prediction:false,
    ...options.trial};
  return d.observe({from:'same',to:'same',after:'obs'+(i+1),changed:false,outcome:'still',
    ...options,trial}).map(x=>x.reason);
}
test('Unproductive repetition requires prior returns, and a new scene resets its evidence',()=>{
  const d=new Diagnosis();
  assert.deepEqual(act(d,1),[]);
  assert.deepEqual(act(d,2),[]);
  assert.deepEqual(act(d,3),['cycle']);
  assert.deepEqual(act(d,4),['exhausted']);
  assert.deepEqual(act(d,5,{to:'other',changed:true}),['alias']);
  assert.equal(d.flush().length,3);
  assert.deepEqual(d.flush(),[]);
  d.boundary();
  assert.deepEqual(act(d,6),[]);
  assert.deepEqual(act(d,7,{credit:true,changed:true,to:'other'}),[]);
  assert.equal(d.counts.alias,1);
});
test('A rejected prediction and an unobserved movement have different repairs',()=>{
  const d=new Diagnosis();
  const result=act(d,1,{trial:{prediction:true,expectations:{world:{tests:[{kind:'motion'}]}}},
    review:{refuted:1,unresolved:1},outcome:'refuted'});
  assert.deepEqual(result,['tracking','law','forecast','inert']);
  assert.equal(new Set(d.records.map(x=>x.test)).size,4);
  assert.deepEqual(act(d,2,{trial:{prediction:true},outcome:'confirmed'}),[]);
  assert.deepEqual(act(d,3,{trial:{prediction:true},outcome:'confirmed'}),[]);
});
test('Imported harm requires an actual source, a local comparator and a public return',()=>{
  const d=new Diagnosis();
  const events=(sources,adaptive,edit)=>({trial:{expectations:{world:{analogy:{sources,
    tests:{edit:{adaptive,local:0.4}}}}}},review:{analogy:{edit}}});
  assert.deepEqual(act(d,1,events(0,0.8,false)),[]);
  assert.deepEqual(act(d,2,events(3,0.8,false)),['import']);
  d.boundary();
  assert.deepEqual(act(d,3,events(3,0.8,true)),[]);
  assert.deepEqual(act(d,4,events(3,0.8,undefined)),[]);
});
test('Structural impasses are cited, deduplicated and remain hypotheses',()=>{
  const d=new Diagnosis();
  const q=d.investigate('premise','source',{missing:[2]});
  assert.equal(d.investigate('premise','source',{missing:[2]}),q);
  assert.equal(d.flush().length,1);
  assert.equal(q.organ,'reasoning');
  assert(q.alternative);
  assert.throws(()=>d.impasse('unspecified','source',{}));
  assert.throws(()=>d.impasse('orientation','',{}));
});
