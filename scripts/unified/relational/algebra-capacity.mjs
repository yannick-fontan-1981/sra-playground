// Examiner on disclosed, finite assignment tables only. None of the
// historical solvers or expected answers crosses into K.
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {read,save,digest} from '../harness.mjs';
import {modelsOf} from '../../../src/sic/algebra/finite.ts';
import {match} from '../../../src/gsa/exclusive-resources.ts';
import {measure} from '../../../src/gsa/knowledge/atlas/address-effort.mjs';
import {initialEffort} from '../../../src/gsa/knowledge/atlas/projects.mjs';
import {supportDomain} from '../../../src/gsa/knowledge/common/situated-supply.mjs';
import {episode,exhaustive} from './situation-cases.mjs';

export const asset='docs/unified/evidence/U923a-laws.json.gz';
const indices=[0,1,2];
const names=['a','b','c'];
function finite(domains,dated=false,budget=12288){
  const bindings=Object.fromEntries(domains.map((row,i)=>[names[i],row]));
  const rules=dated?[]:[{id:'simultaneous',scope:names,
    accepts:row=>new Set(names.map(k=>row[k])).size===names.length}];
  const out=modelsOf(bindings,rules,budget);
  return {work:out.work,status:out.status,satisfiable:out.status==='complete'?out.models.length>0:null};
}
function one(index){
  const domains=indices.map(i=>indices.filter(j=>index&(1<<(i*3+j))));
  const whole=finite(domains),separate=finite(domains,true);
  const raw=match(domains,3);
  const cost=measure(initialEffort());
  const sig=cost.q.lookup('minimumShortage:n',['domains:sets'],true);
  const out=cost.q.ask(sig.output,{[sig.inputs[0]]:domains},'audit');
  assert.equal(out.status,'found');assert.equal(sig.output,'reasoning.constraints.hall');
  const shortage=out.value;
  assert.equal(shortage,domains.length-raw.size);
  const truth=[0,1,2].map(time=>!!exhaustive(index,time));
  assert.equal(whole.satisfiable,truth[0]);assert.equal(separate.satisfiable,truth[1]);
  assert.equal(shortage===0,truth[0]);
  const required=indices.map(time=>{
    const bill=measure(initialEffort()),v=supportDomain(episode(index,time),bill);
    assert.equal(v.status,truth[time]?'compatible':'insufficient');
    return {status:v.status,cause:v.cause??null,spent:bill.report().spent};
  });
  return {index,domains,whole,separate,shortage,truth,
    matching:raw.size,deficit:raw.size===3?null:raw.witness(),required};
}
export function compareFinite(){
  const rows=Array.from({length:512},(_,index)=>one(index));
  const unknown=finite([[0,1,2],[0,1,2],[0,1,2]],false,1);
  assert.equal(unknown.status,'incomplete');
  assert.equal(unknown.satisfiable,null);
  const summary={byPeriod:indices.map(i=>rows.filter(t=>t.truth[i]).length),
    different:rows.filter(t=>t.truth[1]&&!t.truth[0]).length,
    simple:rows.filter(t=>t.truth[2]!==t.truth[0]).length,
    effort:rows.reduce((s,t)=>s+t.whole.work,0)};
  return {rows,summary,unknown};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const x=compareFinite();
  if(process.argv[2]==='--write'){assert(!existsSync(asset));save(asset,x)}
  assert.equal(digest(x),digest(read(asset)));
  console.log(x.summary,digest(x));
}
