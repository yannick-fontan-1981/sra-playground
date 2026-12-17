import assert from 'node:assert/strict'
import {trees} from './synthese.mjs'
import {build,witness,evaluate,gate,projections} from './expressions.mjs'
import {words} from '../../passe-3/invention.mjs'

const grammar=[...projections(2),gate(7)],inputs=words([0,1],2)
const limit=Math.max(...[...trees.values()].map(t=>t.cost))
let revisions=0,max=0
for(const [mask,reference] of trees){
  const target=inputs.map((_,i)=>(mask>>i)&1)
  // Le synthétiseur ne reçoit que les lignes déjà réfutées par le juge.
  let f=build(grammar,[],limit)
  const seen=[]
  for(;;){
    const candidate=f.find('bit',seen.map(i=>target[i]))
    assert(candidate)
    const t=witness(candidate)
    const i=inputs.findIndex((row,j)=>evaluate(t,row)!==target[j])
    if(i<0){
      assert.equal(candidate.cost,reference.cost)
      max=Math.max(max,seen.length)
      break
    }
    assert(!seen.includes(i))
    seen.push(i)
    f=f.refine(inputs[i])
    revisions++
  }
}
// La parité sur trois entrées est un cas de calcul à vérifier sur tout le domaine.
const all=words([0,1],3)
const f=build([...projections(3),gate(7)],all,14)
const target=all.map(([a,b,c])=>a^b^c)
const match=f.find('bit',target)
assert.deepEqual([limit,revisions,max],[6,40,4])
assert.deepEqual([f.trees,f.nodes.size,f.edges,match.cost],[42294731855466n,2224,412243,14])
assert.equal(new Set([...f.nodes.values()].map(n=>n.values.join(''))).size,256)
assert.deepEqual(all.map(r=>evaluate(witness(match),r)),target)
console.log({limit,revisions,max,trees:f.trees,classes:f.nodes.size,edges:f.edges,
  functions:new Set([...f.nodes.values()].map(n=>n.values.join(''))).size,parity:match?.cost})
