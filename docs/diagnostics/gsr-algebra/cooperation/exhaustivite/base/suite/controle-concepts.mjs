import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {context} from './concepts.mjs'

let cases=0,queries=0,concepts=0
for(const n of [1,2,3])for(const m of [1,2,3])for(let mask=0;mask<2**(n*m);mask++){
  const has=(i,a)=>!!(mask&(1<<(i*m+a)))
  const c=context(n,m,has)
  const closed=[],extents=[]
  const subset=(a,b)=>a.every(x=>b.includes(x))
  for(const code of range(2**m)){
    const s=range(m).filter(a=>code&(1<<(m-1-a)))
    const extent=range(n).filter(i=>s.every(a=>has(i,a)))
    const answer=range(m).filter(a=>extent.every(i=>has(i,a)))
    assert.deepEqual(c.close(s),answer)
    if(subset(answer,s)){closed.push(s);extents.push(extent)}
    queries++
  }
  function compare(limit){
    const r=c.all(limit)
    assert.equal(r.complete,limit>=closed.length)
    assert.equal(r.count,Math.min(limit,closed.length))
    const pairs=rows=>new Set(rows.map(String))
    const ids=range(r.count)
    const expand=list=>ids.flatMap(i=>list[i].map(x=>[i,x]))
    assert.deepEqual(pairs(r.keys),pairs(expand(closed)))
    assert.deepEqual(pairs(r.objects),pairs(expand(extents)))
    assert.deepEqual(pairs(r.order),pairs(ids.flatMap(i=>ids.filter(j=>subset(closed[i],closed[j])).map(j=>[i,j]))))
  }
  compare(closed.length)
  if(closed.length>1)compare(closed.length-1)
  concepts+=closed.length
  cases++
}
assert.throws(()=>context(1,1,()=>undefined),/manquante/)
const flat=context(16,16,()=>true).all(1)
assert(flat.complete&&flat.count===1)
const many=context(8,8,(i,a)=>i!==a).all(5)
assert(!many.complete&&many.count===5)
console.log({cases,queries,concepts})
