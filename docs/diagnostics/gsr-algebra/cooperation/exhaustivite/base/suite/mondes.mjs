import assert from 'node:assert/strict'
import {universe} from './univers.mjs'
import {learnFrames} from './capteurs.mjs'
import {laboratory,follow,vocabulary} from './apprentissage.mjs'
import {choose} from './familles.mjs'

// Caméra du banc seulement. La permutation des positions et la palette
// dépendent du codage, jamais des prédictions de l'apprenant.
function inspect(f,p,shape,width,swap,repetitions=8){
  const w=universe(f,p,shape,swap,'standard',width)
  const size=shape==='anneau'?p:p*p
  const W=Math.ceil(Math.sqrt(size))+2,H=Math.ceil(size/(W-2))+2
  const frames=new Map()
  function render(symbol,t){
    const key=symbol+'/'+(t%2)
    if(!frames.has(key)){
      const index=(Number(symbol.slice(1))*(swap?2:1)+3)%size
      const grid=Array.from({length:H},()=>Array(W).fill(swap?7:3))
      const ink=swap?3:7
      grid[0][0]=ink
      grid[0][W-1]=(t%2)?ink:grid[0][W-1]
      grid[1+Math.floor(index/(W-2))][1+index%(W-2)]=ink
      frames.set(key,grid)
    }
    return frames.get(key)
  }
  const run=word=>w.run(word).map(render)
  assert.throws(()=>laboratory(raw=>run(raw).map(g=>JSON.stringify(g))),/ambigu/)
  const learned=learnFrames(run,5,repetitions)
  const {model,before,encode,word,corrections,ignored,commands}=learned
  // Le juge relit chaque observation avec les deux parités du distracteur.
  const symbols=new Map()
  for(const state of w.states){
    const symbol=w.obs(state),image=encode(render(symbol,0))
    assert.equal(image,encode(render(symbol,1)))
    symbols.set(image,symbol)
  }
  assert.equal(symbols.size,size)
  const check=m=>w.check({...m,observations:m.observations.map(x=>symbols.get(x))})
  const original=check(before),verdict=check(model)
  const expected=vocabulary(11).find(t=>w.isInverse(t,w.reachable))??null
  let moves=0
  if(verdict.ok){
    assert.equal(verdict.pairs,w.reachable.size)
    assert.equal(model.transitions.length,verdict.pairs)
    assert.equal(word,expected)
    // But supplémentaire : rétablir l'état de départ. Vérifier les
    // gestes du modèle appris depuis chaque état réel accessible.
    const ids=model.transitions.map((_,i)=>i)
    const edges=ids.flatMap(i=>['x','y'].map(a=>[i,a,follow(model,i,a)]))
    const plans=choose(ids.length,edges,[0])
    const best=new Set(plans('Best').map(String))
    const dist=new Map([[0,0]])
    for(let d=0;d<w.reachable.size;d++)for(const s of w.reachable)for(const a of ['x','y']){
      const t=w.step(s,a)
      if(dist.has(t)&&(!dist.has(s)||dist.get(s)>1+dist.get(t)))dist.set(s,1+dist.get(t))
    }
    assert.equal(dist.size,w.reachable.size)
    for(const [i,a] of edges){
      const s=w.apply(0,model.access[i])
      assert.equal(best.has(String([i,a])),dist.get(s)===dist.get(w.step(s,a))+1)
      moves++
    }
  }
  return {f,p,shape,width,ignored,initial:before.transitions.length,original:original.ok,
    states:model.transitions.length,corrections,ok:verdict.ok,counter:verdict.w,word,expected,moves,commands}
}
export const worlds=[]
for(const [shape,sizes] of [['anneau',[7,11,13,17]],['tore',[5,7]]])
  for(const p of sizes)for(const [f,width] of [['cycle2',1],['cycle3',1],['miroir4',1],['cycle2',4]]){
    const result=inspect(f,p,shape,width,0)
    assert.deepEqual(inspect(f,p,shape,width,1),result)
    assert(result.ok)
    worlds.push(result)
  }
export const delayed=inspect('cycle2',17,'anneau',6,0,0)
export const repaired=inspect('cycle2',17,'anneau',6,0)
export const beyond=inspect('cycle2',17,'anneau',10,0)
assert(repaired.ok&&!beyond.ok)
assert(!delayed.ok)
console.log({targets:worlds.length,initial:worlds.filter(t=>t.original).length,
  commands:worlds.reduce((s,t)=>s+t.commands,0),moves:worlds.reduce((s,t)=>s+t.moves,0),delayed,repaired,beyond})
