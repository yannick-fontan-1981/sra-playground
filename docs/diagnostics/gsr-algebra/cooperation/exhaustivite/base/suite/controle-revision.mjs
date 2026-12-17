import assert from 'node:assert/strict'
import {reviser,automata} from './revision.mjs'
import {machines} from './machines.mjs'

const stream=automata()
let bound=0
while(stream.next().value.size<=3)bound++
// Une prévision peut échouer même après clôture apparente. La recherche
// interrompue reprend au candidat suivant sans geste supplémentaire.
const watch=reviser(0)
assert.equal(watch.search(1).size,1)
watch.observe('x',0)
watch.observe('y',0)
assert.equal(watch.probe(),null)
assert.equal(watch.predict('x').value,0)
watch.observe('x',1)
assert.equal(watch.search(0).status,'recherche')
assert.equal(watch.predict('x').status,'recherche')
assert.equal(watch.search(bound).size,2)
assert.equal(watch.search(0).steps,3)
assert.throws(()=>watch.search(-1))

let count=0,misses=0,errors=0,revisions=0,maxTried=0,maxSize=0
// Chaque essai continue sans retour.
// On vérifie la stabilisation sur le cycle réel (monde, mémoire, position).
for(const n of [1,2,3])for(const m of machines(n)){
  count++
  const agent=reviser(m.observations[0])
  let s=0,faults=0
  const block='xxyxyyyx'
  const seen=new Set()
  for(let i=0;;i++){
    const h=agent.search(bound)
    assert.equal(h.status,'provisoire')
    assert(h.size<=n&&h.tried<=bound)
    maxTried=Math.max(maxTried,h.tried)
    maxSize=Math.max(maxSize,h.size)
    const a=block[i%block.length]
    const guess=agent.predict(a)
    const key=[s,i%block.length,h.tried,h.position].join('/')
    // Depuis le dernier apprentissage, le même quadruplet se répète
    // sans aucune transition nouvelle. Le cycle est désormais déterminé.
    if(seen.has(key))break
    seen.add(key)
    s=m.transitions[s][a]
    const o=m.observations[s]
    if(guess.status==='inconnu'){misses++;seen.clear()}
    else if(guess.value!==o){errors++;faults++;seen.clear()}
    agent.observe(a,o)
    assert(i<10000)
  }
  const last=agent.search(0)
  assert.equal(last.revisions,faults)
  revisions+=last.revisions
}
assert.deepEqual([count,bound,maxTried,maxSize,misses,errors,revisions],[5898,229,222,3,19972,3612,3612])
// Sur x seul, la mémoire évolue sans lire le capteur. La période 4
// impose ici quatre phases pour distinguer les trois zéros successifs.
// Tranches de recherche indépendantes de la taille du monde.
const pulse=reviser(0)
for(let i=1;i<=30;i++){
  let r=pulse.search(32)
  while(r.status==='recherche'&&r.tried<10000)r=pulse.search(32)
  assert.equal(r.status,'provisoire')
  if(i>15)assert.equal(pulse.predict('x').value,Number(i%4===0))
  pulse.observe('x',Number(i%4===0))
}
assert.equal(pulse.search(0).size,4)
console.log(pulse.search(0))
console.log({count,bound,maxTried,maxSize,misses,errors,revisions})
