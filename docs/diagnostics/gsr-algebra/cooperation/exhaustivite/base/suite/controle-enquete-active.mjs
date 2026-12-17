import assert from 'node:assert/strict'
import {explore} from './enquete-active.mjs'
import {interpolate} from './interactions.mjs'
import {range} from './reductions.mjs'

const id=r=>r.reduce((x,b,i)=>x+b*2**i,0)
const bit=(m,q)=>(m>>q)&1
const all=range(256)
const ref=interpolate(3,all,q=>all.filter(m=>bit(m,q)))
const degrees=[0,0,0,0]
let corrections=0
for(const m of all){
  const f=explore(3,r=>bit(m,id(r)))
  assert.equal(f.status,'exact')
  assert.equal(new Set(f.trace.map(t=>t.q)).size,8)
  assert.equal(f.spent,8)
  for(const {predicted,alternative} of f.trace)assert.notEqual(predicted,alternative)
  for(const q of range(8))assert.equal(f.law.get(q),bit(m,q))
  const d=Math.max(0,...ref.terms.filter(([e])=>e===m).map(([,q])=>q.toString(2).split('1').length-1))
  assert.equal(f.degree,d)
  assert.deepEqual(f.rejected,range(d))
  degrees[d]++
  corrections+=f.rejected.length
}

// Toutes les configurations de droits et de prix sur quatre essais.
// Pour une loi affine, trois cases distinctes quelconques fixent la quatrième.
let possible=0,blocked=0
for(const tariff of range(81))for(const history of range(16)){
  const points=range(4),known=points.filter(q=>bit(history,q))
  const prices=points.map(q=>[null,1,3][Math.floor(tariff/3**q)%3])
  const f=explore(2,([a,b])=>a^b,{degree:1,price:r=>prices[id(r)],
    observations:known.map(q=>[q,bit(6,q)])})
  let best=Infinity
  for(const subset of range(16)){
    const added=points.filter(q=>bit(subset,q))
    if(added.some(i=>prices[i]===null)||new Set([...known,...added]).size<3)continue
    best=Math.min(best,added.reduce((sum,i)=>sum+prices[i],0))
  }
  if(best===Infinity){
    assert.equal(f.status,'inaccessible')
    const {q,current,rival}=f.proposal
    assert.equal(prices[q],null)
    assert.notEqual(current.get(q),rival.get(q))
    for(const i of points)if(prices[i]!==null||known.includes(i))assert.equal(current.get(i),rival.get(i))
    blocked++
  }else{
    assert.equal(f.status,known.length===4?'exact':'conditionnel')
    assert.equal(f.spent,best)
    for(const q of points)assert.equal(f.law.get(q),bit(6,q))
    possible++
  }
}
const shifted=explore(3,([a,b,c])=>1^a^c,{degree:1,observations:[[7,1]],
  price:r=>r.filter(Boolean).length<2?10:1})
assert.equal(shifted.spent,3)
assert.deepEqual(shifted.trace.map(t=>t.q),[3,5,6])
assert.equal(explore(2,assert.fail,{budget:0}).status,'budget')
assert.equal(explore(3,assert.fail,{ceiling:6}).status,'interrompu')
assert.equal(explore(2,assert.fail,{observations:[[0,1],[0,0]]}).status,'contradiction')
assert.equal(explore(2,assert.fail,{degree:0,observations:[[0,1],[1,0]]}).status,'hors modèle')
assert.equal(explore(2,()=>null).status,'lecture invalide')
assert.equal(explore(2,()=>1,{price:()=>null}).status,'inaccessible')
console.log({degrees,corrections,possible,blocked})
