// B26. Paires de situations qui séparent les contrats.
import assert from 'node:assert/strict'
import {program} from './strates.mjs'
import {identify} from './information.mjs'
import {range} from './reductions.mjs'
import {machine} from './piles.mjs'
import {compileVM} from './croissance.mjs'

// Un calcul positif préserve l'inclusion des faits. Vérifier concrètement
// qu'une entrée complétée change cet ordre et permet de se passer de !.
const negative=program([['Free x,U x,!Blocked x']])
const explicit=program([['Free x,U x,Negative x']])
let completions=0,losses=0
for(const n of range(8).slice(1)){
  const U=range(n).map(i=>[i])
  for(const m of range(2**n)){
    const Blocked=U.filter(([i])=>m&(1<<i))
    const Negative=U.filter(([i])=>!(m&(1<<i)))
    const free=negative({U,Blocked})('Free')
    assert.deepEqual(free,explicit({U,Negative})('Free'))
    for(const [i] of Negative){
      const after=negative({U,Blocked:[...Blocked,[i]]})('Free')
      assert(free.some(([x])=>x===i)&&!after.some(([x])=>x===i))
      losses++
    }
    completions++
  }
}
// Un cycle anonyme ne désigne pas de chef. Un ordre extérieur rompt
// la symétrie. Les entiers d'entrée ne sont jamais comparés par leur ordre.
const candidates=program([['Peer y,Link x y'],['Leader x,Peer x,!Earlier x']])
let symmetries=0
for(const n of range(15).slice(2)){
  for(const shift of range(n)){
    const ids=range(n).map(i=>(i+shift)%n)
    const Link=ids.map((x,i)=>[x,ids[(i+1)%n]])
    assert.equal(candidates({Link,Earlier:[]})('Leader').length,n)
    assert.deepEqual(candidates({Link,Earlier:ids.slice(1).map(x=>[x])})('Leader'),[[ids[0]]])
    symmetries++
  }
}
// Fixer l'arité des identifiants et demander une adresse par sous-ensemble.
const firstOverflow=range(8).slice(1).map(k=>{
  let n=2
  while(2n**BigInt(n)<=BigInt(n)**BigInt(k))n++
  return n
})
// Un préfixe d'exécution ne permet pas de conclure à la divergence.
// Les machines sont différentes, l'observateur n'a accès qu'au flux émis.
const endless=compileVM(machine('a',['q'],'q',()=>['q','','','x']))
const finite=compileVM(machine('a',['q'],'q',(q,l,r)=>[r==='_'?'ok':q,'','','x']))
for(const b of [1,2,4,8,16,32]){
  const input='a'.repeat(b)
  assert.deepEqual(endless(input,b),finite(input,b))
  assert.equal(finite(input,b+1).state,'ok')
  assert.equal(endless(input,b+1).state,'budget')
}
// E5-05. X=U, Y=X ou Y=U. Même loi observée, effets différents.
// Une expérience imposant X=1 pour chaque valeur de U distingue les lois.
const worlds=[false,true].map(copy=>{
  const U=[0,1],Y=(u,x)=>copy?x:u
  const obs=JSON.stringify(U.map(u=>[u,Y(u,u)]))
  const intervention=JSON.stringify(U.map(u=>Y(u,1)))
  return {data:{obs,intervention},answer:U.reduce((s,u)=>s+Y(u,1),0)/2}
})
assert(identify(worlds,['obs']).conflict)
assert.deepEqual(identify(worlds,['obs','intervention']).sets,[['intervention']])
console.log({completions,losses,symmetries,firstOverflow})
