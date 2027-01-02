// No outcomes, identifiers, observed gestures, original requests or
// active hypothesis histories are exchanged between workers.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {existsSync} from 'node:fs';
import {digest,read,save} from '../harness.mjs';
import {leased} from './sealed-room.mjs';
import {version} from './contrast-school.mjs';
import {arms,bundle,transact,reset} from './facility-controls.mjs';
import {laws,cohort,applications,failures,apparatus,verdict} from './facility-examples.mjs';
import {validate} from '../../../src/gsa/knowledge/common/consequence-classes.mjs';

export const tests=[8,9,12,13,16,17,20,21];
export const additional=['cold','withheld','inactive','inverted','half'];
const allowed=new Set(['marked','own','also','single','question']);
function restore(model){
  if(!model)return null;
  validate(model);
  const name=key=>{assert.equal(key.length,1);assert(allowed.has(key[0]));return [...key]};
  const bit=x=>{assert(x===0||x===1);return x};
  const support=model.support.map(f=>{
    if(f.law==='constant')return {law:f.law,label:bit(f.label)};
    if(f.law==='table')return {law:f.law,table:f.table.map(bit)};
    if(f.law==='partition')return {law:f.law,left:name(f.left),table:f.table.map(a=>a.map(bit))};
    return {law:f.law,conditions:f.conditions.map(t=>({left:name(t.left),op:t.op,
      ...t.right?{right:name(t.right)}:{value:bit(t.value)}})),labels:f.labels.map(bit)};
  });
  const restored={support};
  validate(restored);
  return restored;
}
export function source(runs,mode,i){
  const k=additional.includes(mode)?'live':mode;
  const x=runs[k].result[i];
  const model=mode==='cold'||mode==='inverted'?null:
    mode==='half'?x.rows[3].at(-1).result.lesson.model:x.model;
  return {model:restore(model),controls:{...arms[k],
    ...mode==='withheld'&&{withdraw:true},...mode==='inverted'&&{reverseTruth:true}}};
}

export function compact(job,events){
  const t=events.map(q=>q.result),last=t.at(-1);
  const seq=t.filter(q=>q.proposal);
  const rows=t[0].transfer.rows;
  const spent=last.cost.spent;
  const salary=t[0].transfer.work;
  return {checksum:digest(t),outcome:verdict(job,last),left:last.terms.maintain.length,
    trials:seq.map(q=>[q.proposal.instrument,q.proposal.sample.authority.length]),
    wrong:t.filter(q=>q.revision&&!q.revision.expected).length,
    changed:rows.filter(q=>q.effective!==q.prior).length,
    known:rows.filter(q=>q.predicted!=null).length,
    first:t[0].cost.spent,peak:last.cost.peak,spent,lookup:salary.links+salary.inspected};
}
export async function restoreAndTest(acquired,conditions){
  const data=cohort(),b=bundle(),test=applications();
  assert.equal(acquired.revision,version());
  assert.equal(acquired.data,digest(data));
  assert.deepEqual(acquired.manifest,b.manifest);
  const runs={};
  const keys=conditions??[...Object.keys(arms),...additional];
  for(const k of keys){
    runs[k]=await leased(b,{mode:'apply'},async worker=>{
      const sets=[];
      for(const i of laws){
        const {model,controls}=source(acquired.runs,k,i);
        await reset(worker,model,controls);
        const rows=[];
        for(const {bench}of test)for(const t of tests){
          const events=await transact(worker,data[t],bench,i,k==='inactive'?{noEffect:true}:{});
          assert(events.every(v=>!v.result.lesson));
          rows.push(compact(data[t],events));
        }
        const revisits=[];
        // The two contradictory installations of the earlier study
        // instantiate the complement of the stated right on two resources.
        if(i===3)for(const {bench,actual}of failures()){
          assert.deepEqual(apparatus(bench,i),actual);
          for(const job of data){
            const events=await transact(worker,job,bench,i,k==='inactive'?{noEffect:true}:{});
            assert(events.every(v=>!v.result.lesson));
            revisits.push(compact(job,events));
          }
        }
        sets.push({model:digest(model),rows,revisits});
      }
      return sets;
    });
    console.log(k,runs[k].result.length,Math.round(runs[k].performance.ms));
  }
  return {revision:version(),manifest:b.manifest,input:digest(acquired),tests,
    applications:digest(test),runs};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [out,path,conditions]=process.argv.slice(2);
  assert(out&&path&&!existsSync(out));
  const q=await restoreAndTest(read(path),conditions?.split(','));
  save(out,q);
  assert.equal(digest(read(out)),digest(q));
  console.log(q.revision,q.manifest.seal,Object.keys(q.runs).length,digest(q));
}
