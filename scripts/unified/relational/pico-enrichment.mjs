// Examiner only. Preserve the initial 32 questions and every older receipt.
// A new version may refine the verdict but never silently reclaim a transfer.
import assert from 'node:assert/strict';
import {digest} from '../harness.mjs';

export function extend(base,study,items,observations={}){
  const before=digest(base);
  const {rows,...old}=structuredClone(base);
  assert.equal(rows.length,32);
  const index=new Map(rows.map(r=>[r.id,r]));
  assert.equal(index.size,rows.length);
  const links=new Set(rows.flatMap(t=>[...t.N2,...t.N3]).map(t=>t.key));
  for(const {id,sense,receipt:t} of items){
    const row=index.get(id);
    assert(row&&['N2','N3'].includes(sense));
    for(const field of ['recipient','source','level','effect','origin','qualification','reference'])
      assert(t[field],field);
    const key=[id,sense,study,t.recipient].join('/');
    assert(!links.has(key));links.add(key);
    row[sense].push({...structuredClone(t),key});
  }
  const seen=(row,k)=>row[k].some(t=>t.level!=='NR');
  const status={};
  for(const k of ['N2','N3']){
    status[k]=rows.filter(r=>seen(r,k)).length;
    status['untested'+k]=rows.filter(r=>!seen(r,k)).map(r=>r.id);
  }
  assert.equal(before,digest(base));
  return {...old,rows,status,history:[...old.history??[],{study,before,observations}]};
}
