import assert from 'node:assert/strict'
import {induce,anonymous,localRanks} from './variables.mjs'
import {distinguish,challenge} from './departager.mjs'
import {range} from './reductions.mjs'

// Deux canaux inutiles et deux symboles anonymes dont seule l'égalité importe.
const rows=[0,1,2].flatMap(a=>[0,1,2].map(b=>({
  history:[[0,b,(a+b)%3,a]],target:Number(a===b)
})))
const raw=induce(rows)
assert.equal(raw.solutions[0].length,2)
const relation=induce(rows,{relations:true})
assert.equal(relation.solutions[0].length,1)
for(const a of ['vert','bleu'])for(const b of ['vert','bleu'])
  assert.equal(relation.predict([[1,b,4,a]]).value,Number(a===b))

// Une lecture isolée ne détermine jamais si un canal vient de changer.
const logs=[0,1,2].flatMap(a=>[0,1,2].map(b=>({
  history:[[a,8],[b,8]],target:Number(a!==b)
})))
assert.equal(induce(logs).status,'collision')
const past=induce(logs,{memory:2})
assert.equal(past.lag,1)
assert.equal(past.count,1n)
assert.equal(past.predict([[5,4],[6,4]]).value,1)
assert.equal(past.predict([[5,4],[5,4]]).value,0)
assert.throws(()=>past.predict([[5,4]]),/court/)
assert.throws(()=>induce([{history:[[undefined]],target:0}]),/incomplète/)

// Contrôler aussi les prévisions hors échantillon après regroupement.
// Les quatre alias physiques donnent quatre projections admissibles du XOR.
const xor=[0,1].flatMap(a=>[0,1].map(b=>({history:[[a,1-a,b,b]],target:a^b})))
const m=induce(xor)
assert.equal(m.count,4n)
for(const q of range(81)){
  const r=range(4).map(i=>Math.floor(q/3**i)%3)
  const expected=new Set()
  let missing=false
  for(const i of [0,1])for(const j of [2,3]){
    const sample=xor.find(({history:[s]})=>s[i]===r[i]&&s[j]===r[j])
    if(sample)expected.add(sample.target)
    else missing=true
  }
  const p=m.predict([r])
  if(!missing&&expected.size===1)assert.equal(p.value,[...expected][0])
  else{
    assert.equal(p.status,'abstention')
    assert.equal(p.unknown,missing)
    assert.deepEqual(new Set(p.values),expected)
  }
}

// L'expérience coûteuse et sa réplique moins chère séparent deux alias.
const seed=[0,1].map(v=>({history:[[v,1-v]],target:v}))
const model=induce(seed)
const pool=[[2,2],[0,0],[1,1]].map((r,i)=>({history:[r],price:[1,5,2][i]}))
assert.equal(model.predict(pool[1].history).status,'abstention')
assert.equal(distinguish(model,pool,1).status,'budget')
assert.equal(distinguish(model,pool,5,1).status,'interrompu')
assert.equal(distinguish(model,pool.slice(0,1),1).status,'extension')
assert.equal(distinguish(model,pool.slice(0,1),0).status,'budget')
const plan=distinguish(model,pool,5)
assert.equal(plan.index,2)
assert.equal(plan.cost,2)
for(const i of [0,1]){
  const truth=r=>i?1-r[1]:r[0]
  const {history}=pool[plan.index]
  const revised=induce([...seed,{history,target:truth(history[0])}])
  assert.equal(revised.count,1n)
  assert.equal(revised.predict(pool[1].history).value,truth(pool[1].history[0]))
}
console.log({relation:relation.count,lag:past.lag,aliases:m.count,plan})
const rank=anonymous()
assert.deepEqual(rank([8,9,9]),[0,1,1])
assert.deepEqual(rank([9,8,2]),[1,0,2])
assert.equal(challenge(seed,pool).index,0)
assert.equal(challenge(seed,seed).status,'épuisé')
const trace=[[3,3,8],[4,3,7],[3,6,8]]
assert.deepEqual(trace.map(localRanks()),[[0,0,0],[1,0,1],[0,1,0]])
assert.deepEqual(trace.map(([x,y,z])=>[10-x,2*y,z]).map(localRanks()),trace.map(localRanks()))
