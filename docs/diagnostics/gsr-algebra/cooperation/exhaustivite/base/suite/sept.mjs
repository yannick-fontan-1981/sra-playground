// B19. Réutiliser le point fixe pour calculer les sommes de sept petits cas.
// Le domaine des sommes est annoncé avant le calcul. Aucun bouclage modulo.
import assert from 'node:assert/strict'
import {least} from '../noyau.mjs'
import {range} from './reductions.mjs'
const direct=xs=>xs.reduce((n,v)=>n+v,0)
function accumulate(xs,bound=12){
  const width=bound+1
  assert(xs.every(x=>Number.isInteger(x)&&x>=0))
  const reached=least(range((xs.length+1)*width),X=>{
    const result=[0]
    for(const code of X){
      const i=Math.floor(code/width)
      if(i===xs.length)continue
      const value=code%width+xs[i]
      if(value>bound)throw RangeError('support insuffisant')
      result.push((i+1)*width+value)
    }
    return result
  })
  const end=[...reached].filter(code=>code>=xs.length*width)
  assert.equal(end.length,1)
  return end[0]%width
}
assert.throws(()=>accumulate([8,5]),/support insuffisant/)
const V=range(3)
const closure=(initial,rule)=>least(V,X=>V.filter(i=>initial.includes(i)||rule(i,X)))
export const trials=new Map()
function check(key,change,run){
  assert(!trials.has(key))
  for(const flag of [false,true]){
    assert.equal(run(direct,flag),flag,key+' référence')
    assert.equal(run(accumulate,flag),flag,key+' somme par point fixe')
  }
  trials.set(key,change)
}
check('D07','Réduire le coût de codage des exceptions sous le seuil de compression',(sum,f)=>{
  const sources=closure([0],(i,X)=>X.has(i-1))
  return sum([2,f?1:4])<sum([...sources].map(()=>2))
})
check('R09','Déplacer une unité de masse de l’échec vers le succès',(sum,f)=>{
  const winners=closure([2],(i,X)=>i===1&&X.has(2))
  const mass=f?[1,1,2]:[2,1,1]
  return sum([...winners].map(s=>mass[s]))>=3 // trois quarts en un tirage
})
check('AB06','Remplacer un doublon par une confirmation indépendante',(sum,f)=>{
  const sources=f?[0,1,2]:[0,0,2]
  const independent=closure(sources,()=>false)
  return sum([...independent].map(()=>1))>=3
})
check('E8-03','Changer le troisième bulletin pour créer un cycle majoritaire',(sum,f)=>{
  const votes=['abc','bca',f?'cab':'abc']
  const wins=(i,j)=>sum(votes.map(v=>Number(v.indexOf('abc'[i])<v.indexOf('abc'[j]))))>=2
  const reachable=closure(V.filter(i=>wins(0,i)),(i,X)=>[...X].some(j=>wins(j,i)))
  return reachable.has(0)
})
check('E15-07','Ajouter un troisième événement disjoint au lieu de recompter le premier',(sum,f)=>{
  const proofs=[[0,1],f?[0,2]:[0]]
  const atoms=closure([],i=>proofs.some(events=>events.includes(i)))
  // Première preuve {0,1}, seconde {0} ou {0,2}. Masses en quarts.
  return sum([...atoms].map(i=>[1,1,2][i]))===4
})
check('E23-10','Abaisser de deux à un le seuil de propagation depuis une seule graine',(sum,f)=>{
  const threshold=f?1:2
  return V.some(seed=>closure([seed],(i,X)=>sum(V.filter(j=>j!==i).map(j=>Number(X.has(j))))>=threshold).size===3)
})
check('E25-05','Rendre la négation abordable dans un budget de trois unités',(sum,f)=>{
  // Fonctions unaires codées par les valeurs en 0 et 1. Identité 2, NON 1.
  const available=sum([1,f?2:3])<=3?[2,1]:[2]
  const value=(m,x)=>(m>>x)&1
  const generated=least(range(4),X=>[...available,...[...X].flatMap(a=>
    [...X].map(b=>value(a,value(b,0))+2*value(a,value(b,1))))])
  return generated.has(1)
})
console.log(trials.size,'cas de réduction conditionnelle')
