// Compare the actual indices selected in each laboratory trial. Literal
// carriers and all hidden labels are excluded. Equality is asserted only
// for the choices encoded in this protocol.
import assert from 'node:assert/strict';
import {digest,read,evidence,save} from './harness.mjs';
import {unpack} from './variation-bindings.mjs';
import {patterns,subjects,axes} from './variation-book.mjs';
export function compare(ledger,book=subjects(),ideas=patterns()){
  assert.equal(ledger.source,digest(book.map(t=>[t.id,t.contract,t.samples,t.expected])));
  assert.equal(ledger.ideaDigest,digest(ideas));
  const count=a=>new Set(a).size,group=list=>Object.values(Object.groupBy(list,t=>t.key)).map(xs=>xs.map(t=>t.id));
  const buckets=book.map(({id,contract:{formula,method}})=>{
    const {counts,evidence:raw}=ledger.rows[id];
    assert.deepEqual(raw.map(t=>t.n),ledger.scales);
    const choices=raw.flatMap(({on,off})=>[on,off]);
    for(const codes of choices)assert.equal(codes.length,ideas.length);
    return {id,method,formula,counts,choices,raw};
  });
  const act=t=>t.choices.join('');
  const counter=group(buckets.map(t=>({id:t.id,key:digest(t.counts)})));
  const selection=group(buckets.map(t=>({id:t.id,key:digest(t.choices)})));
  const complete=group(buckets.map(t=>({id:t.id,key:digest(t.raw)})));
  const fields={};
  const patternsByTrial=new Set();
  for(const k of axes){
    const indices=ideas.flatMap((t,i)=>t.key===k?[i]:[]);
    const vectors=indices.map(i=>buckets.map(t=>t.choices.map(c=>c[i]).join('')).join(''));
    const unique=vectors.map(v=>count(Array.from({length:buckets.length},(_,j)=>{
      const n=buckets[0].choices.length;
      return v.slice(j*n,(j+1)*n);
    })));
    for(const v of vectors)patternsByTrial.add(v);
    fields[k]={trials:indices.length,sameForEveryCard:unique.filter(n=>n===1).length,
      different:unique.filter(n=>n>1).length,profiles:count(vectors),maximum:Math.max(...unique)};
  }
  const byMethod=Object.entries(Object.groupBy(buckets,t=>t.method)).map(([method,list])=>
    ({method,rows:list.length,patterns:count(list.map(act))}));
  const byFormula=Object.entries(Object.groupBy(buckets,t=>t.formula)).map(([formula,list])=>
    ({formula,rows:list.length,patterns:count(list.map(act))}));
  const slots=fn=>count(buckets.map(t=>Array.from(act(t),x=>fn(unpack(x))).join('')));
  const changed=Object.values(fields).reduce((n,t)=>n+t.different,0);
  const summary={subjects:buckets.length,counts:counter.length,indices:selection.length,withGuards:complete.length,
    forward:slots(t=>t.forward),reverse:slots(t=>t.back),availability:slots(t=>(+!!t.forward)*2+Number(!!t.back)),
    trials:ideas.length,changed,same:ideas.length-changed,distinctPatterns:patternsByTrial.size};
  return {scope:'Same serialized forward and reverse intervention slots across both polarity assignments and all recorded sizes. Equality does not imply identity of consequences, mechanisms or emitted actions in play.',
    source:ledger.execution,summary,fields,byMethod,byFormula,counter,selection,complete};
}
if(import.meta.main){
  const d=compare(read(evidence+'U448g-bindings.json.gz'));
  save(evidence+'U448j-choice-profiles.json',d);
  console.log(d.summary,d.fields);
}
