import assert from 'node:assert/strict'
import {agreement} from './accord.mjs'
import {predictor} from './futurs.mjs'
import {words} from '../../passe-3/invention.mjs'
import {range} from './reductions.mjs'
import {letters,follow} from './apprentissage.mjs'

function machines(n){
  const all=[]
  for(const observations of words([0,1],n))for(const row of words(range(n),2*n))
    all.push({observations,transitions:range(n).map(i=>({x:row[2*i],y:row[2*i+1]}))})
  return all
}

// Juge indépendant par raffinements simultanés des classes de tous les états.
function classes(models){
  let labels=models.map(m=>m.observations),count=new Set(labels.flat()).size
  for(;;){
    const ids=new Map()
    labels=models.map(({transitions},i)=>transitions.map(({x,y},s)=>{
      const key=[labels[i][s],labels[i][x],labels[i][y]].join('/')
      if(!ids.has(key))ids.set(key,ids.size)
      return ids.get(key)
    }))
    if(ids.size===count)return labels
    count=ids.size
  }
}

function audit(models){
  const run=predictor(models),color=classes(models),histories=new Map()
  let pairs=0,steps=0,worst=0,both=0
  for(const [i,m] of models.entries()){
    let state=0
    const {answer,trace,status}=run(m.observations[0],a=>{
      state=m.transitions[state][a]
      return m.observations[state]
    })
    assert.equal(status,'identifié')
    const {index,current,witness}=answer
    assert.equal(color[i][state],color[index][current])
    // Comparaison E07 de tous les couples d'états des deux tables.
    const proof=agreement(m,models[index])
    const same=new Set(proof('Equal').map(String)),diff=new Set(proof('Diff').map(String))
    for(const s of range(color[i].length))for(const t of range(color[index].length)){
      const key=[s,t].join(','),equal=color[i][s]===color[index][t]
      assert.equal(same.has(key),equal)
      assert.equal(diff.has(key),!equal)
      pairs++
    }
    const history=JSON.stringify([m.observations[0],trace])
    if(!histories.has(history))histories.set(history,{origins:new Set(),members:new Set(),answer})
    const h=histories.get(history)
    h.origins.add(color[i][0])
    h.members.add(i)
    if(!witness)both++
    steps+=trace.length
    worst=Math.max(worst,trace.length)
  }
  for(const {origins,members,answer:{index,witness}} of histories.values()){
    assert(members.has(index))
    assert.equal(!!witness,origins.size>1)
    if(witness){
      const {other,difference}=witness
      assert(members.has(other))
      const read=i=>models[i].observations[follow(models[i],0,difference)]
      assert.notEqual(read(index),read(other))
    }
  }
  return {total:models.length,both,future:models.length-both,steps,worst,pairs}
}

// Suite de B60. x inverse la lecture dans le monde visible.
// Dans le second, y commute silencieusement une inhibition de x.
const visible={observations:[0,1],transitions:[{x:1,y:0},{x:0,y:1}]}
const hidden={observations:[0,1,0,1],transitions:range(4).map(i=>({x:i>=2?i:1-i,y:i^2}))}
const distinguish=predictor([visible,hidden])
for(const [index,m] of [visible,hidden].entries()){
  let s=0
  const result=distinguish(0,a=>m.observations[s=m.transitions[s][a]])
  assert.deepEqual(result.trace,[['y',0],['x',1-index]])
  assert.equal(result.answer.index,index)
}

// Même les permutations peuvent cacher un premier changement arbitrairement tard.
for(const k of range(12)){
  const ring={observations:[...Array(k+1).fill(0),1],
    transitions:range(k+2).map(i=>({x:(i+1)%(k+2),y:(i+1)%(k+2)}))}
  const one={observations:[0],transitions:[{x:0,y:0}]}
  const delayed=predictor([one,ring])
  assert.equal(delayed(0,()=>0,k).status,'budget')
  assert.equal(delayed(0,()=>0,k+1).answer.index,0)
}

const all=[1,2,3].flatMap(machines)
const reversible=all.filter(({transitions:t})=>letters.every(a=>new Set(t.map(r=>r[a])).size===t.length))
const free=audit(all),permutations=audit(reversible)
assert.equal(free.total,5898)
assert.deepEqual([free.both,free.future,free.worst],[1392,4506,16])
assert.equal(permutations.both,306)
assert.equal(permutations.future,0)
const run=predictor(all)
assert.equal(run(0,()=>1,0).status,'budget')
assert.equal(run(9,()=>0).status,'hors modèle')
assert.equal(run(0,()=>9).status,'hors modèle')
// Deux machines à trois états, indiscernables jusqu'à profondeur 3 incluse.
const cycle=t=>({observations:[0,0,1],transitions:[1,2,t].map(i=>({x:i,y:i}))})
const test=agreement(cycle(0),cycle(1))
assert.deepEqual(test('Depth').filter(([s,t])=>!s&&!t).map(r=>r[2]).sort(),[0,1,2,3])
assert(test('Diff').some(([s,t])=>!s&&!t))
assert(!test('Equal').some(([s,t])=>!s&&!t))
assert.throws(()=>agreement(cycle(0),cycle(3)),/incomplète/)
console.log({free,permutations})
