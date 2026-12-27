// Offline proof material only. The engine never receives this index.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { digest, read } from './harness.mjs';

export const folder='docs/unified/distillation/';
export const {games}=read(folder+'sources.json');
export const command=t=>t.id===6 ? [t.data.x,t.data.y] : t.id;
export const hash=d=>createHash('sha256').update(d).digest('hex');

function edit(sequence,[start,drop,...insert]) {
  assert(Number.isInteger(start)&&start>0&&Number.isInteger(drop)&&drop>=0);
  assert(start-1+drop<=sequence.length,'invalid edit');
  for(const action of insert)assert(action==='undo'||action==='reset'||Number.isInteger(action)&&action>0&&action<=7&&action!==6||
    Array.isArray(action)&&action.length===2&&action.every(n=>Number.isInteger(n)&&n>=0&&n<64));
  return sequence.toSpliced(start-1,drop,...insert);
}
export function variant(source,edits){
  let v=source;
  let limit=source.length+2;
  for(const e of edits.toReversed()){
    assert(e[0]+e[1]<=limit,'overlap');
    limit=e[0];
    v=edit(v,e);
  }
  assert.notDeepEqual(source,v);
  return v;
}
export function loadTape(cache,code) {
  const raw=gunzipSync(readFileSync(join(cache,code+'.json.gz')));
  assert.equal(hash(raw),games[code].traceSHA256,code);
  return JSON.parse(raw);
}

export function checkPair(r,p,i,what) {
  const base=r.reference,v=r.changed;
  assert.equal(r.probe,i+1,what);
  assert.equal(r.design,digest(p),what);
  assert.equal(typeof p.predict,'boolean',what);
  assert.equal(base.credit,true,what);
  assert.equal(base.reason,'credit',what);
  assert.equal(v.prior,base.prior,what);
  assert.equal(v.credit,v.reason==='credit',what);
  assert.equal(r.prefix,base.prior+p.edits[0][0]-1,what);
  assert.equal(v.planned,base.planned+p.edits.reduce((n,e)=>n+e.length-2-e[1],0),what);
  assert(v.count<=v.planned&&base.count<=base.planned,what);
  assert(base.count>=p.edits[0][0]&&v.count>=p.edits[0][0]-1,what);
  assert.notEqual(v.trajectory,base.trajectory,what);
  assert([r.common,base.trajectory,v.trajectory,base.final,v.final].every(x=>/^[0-9a-f]{64}$/.test(x)),what);
  const result=v.reason==='unavailable'?'unavailable':v.credit===p.predict?'agrees':'contradicts';
  assert.equal(r.result,result,what);
  return result;
}
export function teaching(code) {
  return read(folder+'cases/'+code+'.json');
}
export function demonstrated(code,level,lesson,extension,tape) {
  if(tape[level-1].won)return tape[level-1].steps.map(command);
  const substitute=[...lesson.probes,...extension?.probes??[]].find(p=>p.level===level&&p.control);
  assert(substitute,code+' absent control '+level);
  return substitute.control;
}
