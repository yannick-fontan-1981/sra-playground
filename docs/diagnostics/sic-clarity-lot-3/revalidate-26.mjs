import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=path=>JSON.parse(readFileSync(path));
const review=read(new URL('bindings-26.json',import.meta.url));
const lot5=read('src/sic/exact-field-lot5-revalidations.json');
const approved=read('src/sic/exact-field-revalidations.json');
export const bindings=new Map(review.decisions.map(r=>[r.key,r]));
assert.equal(bindings.size,29);
export function reviewed(key,token,observation){
  const r=bindings.get(key);
  if(!r)return {signature:token};
  assert.equal(token,r.original,key+' original');
  assert.equal((r.game==='SS01'?lot5:approved)[token],r.current,key+' revalidation');
  if(observation){
    assert.equal(observation.level,r.level,key);
    assert.equal(observation.criterion,r.criterion,key);
    for(const k of ['beforeSha256','afterSha256'])assert.equal(observation.proof[k],r[k],key+k);
  }
  return {signature:r.current,text:r.candidate};
}
