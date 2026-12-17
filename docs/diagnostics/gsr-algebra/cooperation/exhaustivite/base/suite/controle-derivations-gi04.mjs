import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {chart,parse} from './derivations-gi04.mjs'
import {words} from '../../passe-3/invention.mjs'

// Toutes les transitions étiquetées 0/1 sur deux états, boucles incluses.
// S engendre 0,1 et la concaténation de deux occurrences de S.
const grammar={read:[['S',0],['S',1]],rules:[['S','S','S']]}
let checked=0,yes=0
for(const mask of range(256)){
  const edges=range(8).filter(i=>(mask>>i)&1).map(i=>[i>>2,(i>>1)&1,i&1])
  const forest=chart(grammar,edges,4)
  for(const a of [0,1])for(const b of [0,1])for(const n of [1,2,3,4]){
    const valid=word=>{
      let at=new Set([a])
      for(const x of word)at=new Set(edges.filter(([s,v])=>at.has(s)&&v===x).map(e=>e[2]))
      return at.has(b)
    }
    const plan=forest.extract(['S',a,b,n])
    assert.equal(!!plan,words([0,1],n).some(valid))
    if(plan){assert.equal(plan.length,n);assert(valid(plan));yes++}
    checked++
  }
}
const graph=chart(grammar,[[0,1,0]],20)
const counts=[0n,1n]
for(let n=2;n<=20;n++){
  const options=graph.alternatives.get(JSON.stringify(['S',0,0,n]))
  counts[n]=options.reduce((sum,r)=>sum+counts[r.left[3]]*counts[r.right[3]],0n)
}
assert.equal(graph.paths.length,20)
assert.equal(counts[20],1767263190n)
const nested={read:[['A','a'],['B','b']],rules:[['S','A','B'],['S','A','T'],['T','S','B']]}
for(let n=1;n<=6;n++)for(const word of words(['a','b'],n))
  assert.equal(!!parse(nested,word,'S'),n%2===0&&word.join('')==='a'.repeat(n/2)+'b'.repeat(n/2))
console.log({checked,yes,derivations:String(counts[20])})
