// Anonymous evidence on recurring families of controls. The correspondence
// itself and its effects must be grounded again in the receiving scene.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {mentors,recordAt,decode} from './distill-records.mjs';
import {digest,evidence,read,save} from './harness.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {nominate,mergeReferences,validReferences} from '../../src/gsa/factors/referents.mjs';

export function gather(events){
 const rows=[];
 for(const t of events)if(t.d===6&&t.xy){
   rows.push(nominate(scan(decode(t.frame,t.w)),t.xy));
 }
 return mergeReferences(rows);
}
export function fit(records){
 const {identities}=read(evidence+'U28-bank.json.gz');
 const keys=new Map(identities.map(t=>[t.code,t]));
 return read(evidence+'U83-analogy.json.gz').folds.map(({donors,test})=>{
   for(const k of test)for(const s of donors){
     assert.notEqual(keys.get(s).fold,keys.get(k).fold);
     assert.notEqual(keys.get(s).shape,keys.get(k).shape);
   }
   const lesson=mergeReferences(donors.map(k=>records[k].terms));
   assert(validReferences(lesson));
   const models={inferences:[lesson]};
   return {test,donors,models,hash:digest(models)};
 });
}
export function verify({records,proof,folds}){
 assert.equal(proof,digest(records));
 assert.deepEqual(Object.keys(records),mentors.map(m=>m.code));
 for(const m of mentors){
   const row=records[m.code];
   assert.equal(row.hash,m.hash);
   assert(validReferences(row.terms));
   assert(row.terms.seen<=m.steps.filter(t=>t.action===6).length);
 }
 assert.deepEqual(folds,fit(records));
 return {folds};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [dir]=process.argv.slice(2);
 const archive=evidence+'U161-references.json.gz',bank=evidence+'U161-inferences.json.gz';
 if(dir&&dir!=='--show'){
   const records=Object.fromEntries(mentors.map(t=>{
     const src=recordAt(dir,t);
     return [t.code,{hash:t.hash,trace:src.proof,terms:gather(src.events)}];
   }));
   const study={records,proof:digest(records),folds:fit(records)};
   save(bank,verify(study));save(archive,study);
 }
 const study=read(archive);
 assert.deepEqual(verify(study),read(bank));
 console.log(study.folds.map(t=>[t.donors.length,t.models.inferences[0].hits]));
}
