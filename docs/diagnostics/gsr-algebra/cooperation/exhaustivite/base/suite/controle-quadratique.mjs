import assert from 'node:assert/strict'
import {quadratic} from './quadratique.mjs'
import {words} from '../../passe-3/invention.mjs'

const cube=words([0,1],3)
let correct=0,refuted=0
for(let mask=0;mask<256;mask++){
  const anchor=cube[mask%8]
  const truth=row=>(mask>>parseInt(row.join(''),2))&1
  const seen=new Set([anchor.join('')])
  const f=quadratic(anchor,truth(anchor),row=>{
    assert.equal(row.length,3)
    seen.add(row.join(''))
    return truth(row)
  })
  assert.equal(seen.size,7)
  const opposite=anchor.map(b=>1-b)
  const cubic=cube.reduce((p,r)=>p^truth(r),0)
  const error=f.predict(opposite)^truth(opposite)
  assert.equal(error,cubic)
  if(error)refuted++
  else correct++
}
assert.equal(correct,128)
for(const n of [1,2,8,32]){
  const a=Array.from({length:n},(_,i)=>i%2)
  const law=r=>1^r[0]^(r[0]&r[n-1])
  const f=quadratic(a,law(a),law)
  assert.equal(f.count,n*(n+1)/2)
  for(const r of [a,a.map(v=>1-v),a.map(()=>1),a.map(()=>0)])assert.equal(f.predict(r),law(r))
}
assert.throws(()=>quadratic([1],0,()=>undefined),/lecture/)
console.log({correct,refuted})
