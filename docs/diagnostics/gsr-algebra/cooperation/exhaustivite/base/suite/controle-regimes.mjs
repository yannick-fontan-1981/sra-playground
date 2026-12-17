import assert from 'node:assert/strict'
import {regimes} from './regimes.mjs'
import {words} from '../../passe-3/invention.mjs'
import {range} from './reductions.mjs'

function history(w){
  return w.map(([a,b],i)=>({keys:[a,(w[i-1]?.[0]??'x')+a],value:b}))
}
let trials=0,exceptions=0,overlap=0
for(let n=1;n<=5;n++)for(const w of words([['x',0],['x',1],['y',0],['y',1]],n)){
  const rows=history(w),r=regimes(rows)
  for(const f of [0,1]){
    const valid=events=>events.every(a=>events.every(b=>a.keys[f]!==b.keys[f]||a.value===b.value))
    assert.equal(r.stable.includes(f),valid(rows))
    assert.equal(r.conflicts.some(([g])=>g===f),!valid(rows))
    const cuts=range(n).filter(k=>k&&valid(rows.slice(0,k))&&valid(rows.slice(k)))
    assert.deepEqual(r.cuts.filter(([g])=>g===f).map(([,k])=>k).sort(),cuts)
  }
  if(!r.stable.includes(0)&&r.stable.includes(1)){
    exceptions++
    if(r.cuts.some(([f])=>f===0))overlap++
  }
  trials++
}
// Même journal. La garde « après y » et une rupture avant le dernier x
// expliquent les quatre observations, mais le x suivant les départage.
const data=[['x',0],['x',0],['y',0],['x',1]]
const h=regimes(history(data))
assert.deepEqual(h.stable,[1])
assert.throws(()=>h.predict(0,'x'),/réfutée/)
assert.equal(h.predict(1,'xx').value,0)
assert.equal(h.predict(0,'x',3).value,1)
assert.equal(h.predict(0,'y',3).status,'inconnu')
const exception=regimes(history([...data,['x',0]]))
assert(exception.stable.includes(1)&&!exception.cuts.some(([f])=>f===0))
const change=regimes(history([...data,['x',1]]))
assert(!change.stable.includes(1)&&change.cuts.some(([f])=>f===0))
assert.deepEqual([trials,exceptions,overlap],[1364,272,192])
console.log({trials,exceptions,overlap})
