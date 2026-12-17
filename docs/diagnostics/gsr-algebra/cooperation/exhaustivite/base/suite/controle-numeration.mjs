import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {paths,readWords} from './numeration.mjs'
import {evaluate} from './binaire.mjs'

const sizes=[...range(66),127,128,129,255,256,257,1023,1024,1025]
for(const flip of [false,true]){
  const Closed=[],Item=[],Edge=[]
  for(const [g,n] of sizes.entries()){
    Closed.push([g])
    const ids=range(n).map(i=>'p'+(flip?n-i:i))
    for(const [i,x] of ids.entries()){
      Item.push([g,x],[g,x])
      if(i)Edge.push([g,ids[i-1],x])
    }
  }
  if(flip){Item.reverse();Edge.reverse()}
  const facts=paths({Closed,Item,Edge})
  assert.deepEqual(facts('Invalid'),[])
  const words=new Map(readWords(facts).map(([[g],w])=>[g,w]))
  assert.equal(words.size,sizes.length)
  for(const [g,n] of sizes.entries())assert.equal(words.get(g),n.toString(2))
  const circuit=evaluate(12,{Input:[...words],Add:[['sum',72,74]],Ask:[['q',73,'sum']]})
  assert.equal(circuit.order.get('q'),'Less')
  assert.equal(BigInt('0b'+circuit.output.get('sum')),2048n)
}
// Une chaîne et un cycle disjoints, branche, deux racines, arc externe,
// fusion, cycle pur et piste ouverte. Aucun de ces cas ne vaut zéro.
const Closed=range(6).map(i=>[i])
const Item=range(7).flatMap(g=>[0,1,2].map(i=>[g,i]))
const Edge=[[0,1,2],[0,2,1],[1,0,1],[1,0,2],[2,1,2],[3,0,1],[3,1,3],
  [4,0,2],[4,1,2],[5,0,1],[5,1,2],[5,2,0],[6,0,1],[6,1,2]]
const failed=paths({Closed,Item,Edge})
assert.deepEqual(failed('Invalid').sort(),Closed)
assert.deepEqual(readWords(failed),[])
console.log({paths:sizes.length*2,rejected:6,open:1})
