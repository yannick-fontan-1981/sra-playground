// B22. Contre-calcul statique sur toutes les parties des quatre mondes.
// Construire les faits de victoire par profondeur avec les règles de B15.
// Les politiques et coûts attendus de B18 ne sont pas des entrées du calcul.
import assert from 'node:assert/strict'
import {diagnostics} from './interfaces.mjs'
import {saturate,range} from './reductions.mjs'
import {disjoint} from './generateurs.mjs'
const absent=disjoint(4)
const subsets=range(16),depths=range(4)
const code=(d,x)=>16*d+x
function solve(tests,answers){
  const base=[],rules=[]
  const partitions=Object.values(tests).map(rows=>{
    const part=[0,0]
    for(const [i,[signal,next]] of rows.entries()){
      assert.equal(next,i)
      part[signal]|=1<<i
    }
    return part
  })
  for(const S of subsets){
    // Il existe une réponse dont aucune alternative incompatible
    // n'appartient à S. Le cas vide représente une branche impossible.
    const pure=answers.some(q=>{
      const bad=answers.reduce((mask,r,i)=>q===r?mask:mask|(1<<i),0)
      return absent[S][bad]
    })
    if(pure)base.push(code(0,S))
    for(let d=1;d<depths.length;d++){
      rules.push([code(d,S),code(d-1,S)])
      for(const [left,right] of partitions)
        rules.push([code(d,S),code(d-1,S&left),code(d-1,S&right)])
    }
  }
  const wins=saturate(base,rules)
  return depths.find(d=>wins.has(code(d,15)))??Infinity
}
const counts=[0,0,0,0,0]
for(const {tests,answers,cost} of diagnostics){
  const answer=solve(tests,answers)
  assert.equal(answer,cost)
  counts[Number.isFinite(answer)?answer:4]++
}
assert.equal(diagnostics.length,8704)
console.log({steps:counts.slice(0,4),impossible:counts[4]})
