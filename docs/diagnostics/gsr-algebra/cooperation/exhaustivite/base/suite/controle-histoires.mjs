import assert from 'node:assert/strict'
import {machines} from './machines.mjs'
import {journal,fit} from './histoires.mjs'
import {words} from '../../passe-3/invention.mjs'
import {range} from './reductions.mjs'
import {letters,follow} from './apprentissage.mjs'

// Juge par tables complètes étiquetées, en ignorant les transitions non visitées.
const cases=new Map()
for(const n of [1,2,3])for(const m of machines(n))for(const d of range(5))for(const w of words(letters,d)){
  let s=0
  const labels=new Map([[0,0]]),reps=[0],trace=[]
  for(const a of w){
    s=m.transitions[s][a]
    trace.push([a,m.observations[s]])
    if(!labels.has(s))labels.set(s,trace.length)
    reps.push(labels.get(s))
  }
  const key=JSON.stringify([m.observations[0],trace])
  if(!cases.has(key))cases.set(key,{n,paths:new Set(),future:new Map()})
  const c=cases.get(key)
  if(c.n!==n)continue
  c.paths.add(String(reps))
  for(const a of ['x','y','xy','yx']){
    if(!c.future.has(a))c.future.set(a,new Set())
    c.future.get(a).add(m.observations[follow(m,s,a)])
  }
}
let direct=0,unique=0,certificates=0,ambiguous=0,hidden=0,forecasts=0,unknown=0
for(const [key,c] of cases){
  const [first,trace]=JSON.parse(key),r=fit(first,trace,2000)
  assert.equal(r.size,c.n)
  assert.deepEqual(new Set(r.models.map(m=>String(m.reps))),c.paths)
  assert.equal(r.models.length,c.paths.size)
  if(r.directProof.minimum)direct++
  if(r.directProof.unique){unique++;assert.equal(r.trials,0);assert.equal(c.paths.size,1)}
  if(c.paths.size>1)ambiguous++
  if(r.proof.minimum)certificates++
  if(r.size>new Set([first,...trace.map(t=>t[1])]).size)hidden++
  for(const [word,set] of c.future){
    const p=r.predict(word)
    if(p.status==='provisoire'){
      assert.deepEqual(set,new Set([p.value]))
      forecasts++
    }else if(p.status==='ambigu')assert.equal(set.size,2)
    else unknown++
  }
}
assert.deepEqual([cases.size,direct,unique,certificates,ambiguous,hidden,forecasts,unknown],
  [622,498,410,566,180,280,1176,1208])
console.log({cases:cases.size,direct,unique,certificates,ambiguous,hidden,forecasts,unknown})
// Rejet d'une fusion qui respecte les lectures mais change la transition.
const trace=[['x',0],['x',1]]
const j=journal(0,trace)
assert(j.incompatible[0].has(1))
assert(!j.certify([0,0,2]).valid)
assert(!journal(0,[['x',0]]).certify([0,1]).minimum)
assert.equal(fit(0,[...trace,['x',0]],0).status,'budget')
assert.throws(()=>fit(0,[['z',0]],1),/geste/)

// Apprendre les phases sans fournir ni le nombre ni l'existence d'un cycle.
for(const p of [4,5,11,17]){
  const observed=range(2*p).map(i=>['x',Number((i+1)%p===0)])
  const r=fit(1,observed,5000)
  assert(r.directProof.unique)
  assert(r.proof.minimum)
  assert.equal(r.size,p)
  assert.equal(r.models.length,1)
  for(let i=1;i<=3*p;i++)assert.equal(r.predict('x'.repeat(i)).value,Number(i%p===0))
  assert.equal(r.predict('y').status,'inconnu')
  console.log({p,trials:r.trials})
}

// Reprendre également le signal B70 avec sa lecture initiale nulle.
// Le zéro de démarrage est une position transitoire supplémentaire.
for(const p of [4,5]){
  const r=fit(0,range(30).map(i=>['x',Number((i+1)%p===0)]),500)
  assert.equal(r.size,p+1)
  assert.equal(r.models.length,1)
  for(let i=1;i<=3*p;i++)assert.equal(r.predict('x'.repeat(i)).value,Number((i+30)%p===0))
  console.log({pulse:p,states:r.size,trials:r.trials})
}
