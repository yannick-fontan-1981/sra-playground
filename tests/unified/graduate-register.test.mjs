import {test} from 'node:test';
import assert from 'node:assert/strict';
import {read,evidence} from '../../scripts/unified/harness.mjs';
import {enroll,loadRegister,register,partition} from '../../scripts/unified/graduate-register.mjs';

test('native wins enter review exactly once, survive subsequent failure and never become original teachers',()=>{
 const roles=new Map(['t','a','b'].map(code=>[code,{levels:2,teacher:code==='t',kinship:3}]));
 const result=(code,won,hash)=>({code,won,levels:2,finished:won===2,hash,opening:code,steps:[1,2]});
 const first=enroll([], [result('t',2),result('a',2,'first'),result('b',1)],{tag:'first'},roles);
 assert.deepEqual(first.added,['a']);
 const second=enroll(first.entries,[result('a',0),result('b',2,'second')],{tag:'second'},roles);
 assert.deepEqual(second.added,['b']);
 const third=enroll(second.entries,[result('a',2,'other')],{tag:'third'},roles);
 assert.deepEqual(third.entries,second.entries);
 assert.equal(third.entries[0].hash,'first');
 assert.throws(()=>enroll(first.entries,[result('a',2,'changed')],{tag:'first'},roles));
 assert.throws(()=>enroll([],[result('other',2)],{},roles));
 assert(!roles.get('a').teacher);
});
test('transformed wins, ablations and scratch comparisons cannot enlarge the official roster',()=>{
 for(const [view,policy]of [['mirror','counted-factoredrelative'],['native','counted-factoredneutralallatrelative']]){
   assert.equal(register(evidence+'U1000-results.json.gz',{arms:[{manifest:{view,policy}}]}),undefined);
 }
 assert.equal(register('../tmp/U1000-results.json.gz',{arms:[]}),undefined);
});
test('the live register retains the original frozen cohort and every later audited completion',()=>{
 const list=loadRegister();
 const {roles}=partition();
 const covered=new Set(list.map(e=>e.code));
 const archived=read(evidence+'U148a-branches.json.gz');
 assert.equal(archived.cases.length,27);
 for(const t of archived.cases)assert.equal(list.find(q=>q.code===t.code).hash,t.trace.mentor);
 for(const r of read(evidence+'U149a-inventory.json').rows){
   if(r.teacher||r.current!==r.levels)continue;
   assert(covered.has(r.code));
 }
 for(const e of list){
   assert(!roles.get(e.code).teacher);
   assert.equal(new Date(e.recordedAt).toISOString(),e.recordedAt);
   assert(e.receipt&&e.source&&e.hash);
 }
});
