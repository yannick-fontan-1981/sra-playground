import assert from 'node:assert/strict'
import {universe} from './univers.mjs'
import {camera} from './camera.mjs'
import {challenge} from './boucles.mjs'
import {learnFrames} from './capteurs.mjs'

const corpus=[
  ...[3,6,10,13,16,17].map(width=>['cycle2',width===10?17:7,'anneau',width,'standard']),
  ['cycle3',7,'anneau',9,'standard'],
  ['cycle2',5,'tore',10,'standard'],
  ['cycle2',7,'anneau',11,'pulse']
]
function inspect([family,p,shape,width,variant],swap){
  const w=universe(family,p,shape,swap,variant,width)
  const {run,render}=camera(w,p,shape,swap)
  const symbols=new Map()
  function check({model,encode}){
    symbols.clear()
    for(const s of w.states){
      const obs=w.obs(s)
      assert.equal(encode(render(obs,0)),encode(render(obs,1)))
      symbols.set(encode(render(obs,0)),obs)
    }
    const proof=w.check({...model,observations:model.observations.map(v=>symbols.get(v))})
    if(proof.ok){
      assert.equal(proof.pairs,w.reachable.size)
      assert.equal(proof.pairs,model.transitions.length)
    }
    return proof.ok
  }
  const legacy=learnFrames(run,5,8)
  function test(method,budget){
    const r=challenge(run,budget,method)
    assert(r.cost<=budget)
    return {ok:check(r),before:r.before.access.length,after:r.model.access.length,
      initial:r.initial,cost:r.cost,total:r.total,length:r.refutation?.length??null}
  }
  const dense=test('dense',40),fast=test('double',40)
  const extended=fast.length?null:test('double',160)
  return {family,p,shape,width,variant,old:check(legacy),oldCost:legacy.commands,dense,fast,extended}
}
export const delays=corpus.map(t=>inspect(t,0))
for(const [i,t] of corpus.entries())assert.deepEqual(inspect(t,1),delays[i])
const target=delays[2]
assert(!target.old&&target.fast.ok&&target.fast.after===340)
assert(!delays.at(-1).fast.ok&&delays.at(-1).extended.ok)
assert(!delays[5].extended.ok)
console.log(delays.map(t=>[t.width,t.variant,t.old,t.dense.ok,t.fast.ok,t.fast.cost,t.fast.total,t.extended?.ok]))
