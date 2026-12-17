// Un cas contrasté par voie B3 dont la seule extension est fixe.
// Chaque test porte sur une sous-question explicite de la capacité.
import assert from 'node:assert/strict'
import {least} from '../noyau.mjs'
import {saturate,range} from './reductions.mjs'
export const contrasts=new Map()
function check(key,change,test){
  const off=test(false),on=test(true)
  assert.deepEqual([off,on],[false,true],key)
  assert(!contrasts.has(key))
  contrasts.set(key,change)
}
const V=[0,1,2], arc=flag=>[[1],flag?[2]:[],[]]
const mu=(nodes,p)=>least(nodes,X=>nodes.filter(i=>p(i,X)))
const nu=(nodes,p)=>{
  const remove=mu(nodes,(i,bad)=>!p(i,new Set(nodes.filter(j=>!bad.has(j)))))
  return new Set(nodes.filter(i=>!remove.has(i)))
}
const reach=(graph,start)=>mu(range(graph.length),(i,X)=>i===start||graph.some((to,j)=>X.has(j)&&to.includes(i)))
const can=(graph,goal)=>mu(range(graph.length),(i,X)=>i===goal||graph[i].some(j=>X.has(j)))
const must=(graph,goal)=>mu(range(graph.length),(i,X)=>i===goal||(graph[i].length>0&&graph[i].every(j=>X.has(j))))
const know=(agents,fact,s)=>agents[s].every(fact)
const edgeRules=[['b','a'],['c','b']]
check('A07','Héritage transitif, retirer le veto sur c',f=>{
  const exceptions=new Set(f?[]:['c'])
  return saturate(['a'],edgeRules).has('c')&&!exceptions.has('c')
})
check('E07','Ajouter la seconde prémisse d’une règle conjointe',f=>
  saturate(f?['a','d']:['a'],[...edgeRules,['e','c','d']]).has('e'))
check('E09','Retirer une justification indirecte de blocage en strate basse',f=>{
  const lower=saturate(f?[]:['a'],edgeRules)
  return saturate(lower.has('c')?[]:['autorisé'],[['conclu','autorisé']]).has('conclu')
})
check('H01','Relier les deux composantes par une arête',f=>reach([[1],f?[0,2]:[0],f?[1]:[]],0).has(2))
check('J08','Préserver le fait initial en retirant une suppression explicite',f=>
  saturate(f?['a']:[],edgeRules).has('c'))
check('P04','Rendre le but accessible après le préfixe imposé 0 → 1',f=>can(arc(f),2).has(1))
check('P08','Retirer une issue dangereuse de la boucle de maintien',f=>{
  const graph=[[1],f?[1]:[1,2],[]]
  return nu(V,(i,X)=>i!==2&&graph[i].every(j=>X.has(j))).has(0)
})
check('Q04','Retirer le dernier support, propager deux exclusions',f=>{
  const supports=[[1],[2],f?[]:[2]]
  return mu(V,(i,X)=>supports[i].every(j=>X.has(j))).has(0)
})
check('R02','Ouvrir le second arc et restituer son prédécesseur atteint',f=>{
  const graph=arc(f),seen=reach(graph,0)
  return seen.has(2)&&graph.some((to,i)=>seen.has(i)&&to.includes(2))
})
check('R10','Fermer le dernier accès au but pour créer une impasse',f=>!can(arc(!f),2).has(0))
check('X06','Rendre accessible un état qui viole l’invariant',f=>reach(arc(f),0).has(2))
check('Y05','Ajouter une action dont toutes les réponses adverses sont gagnantes',f=>{
  const actions=[f?[[1,0],[1,2]]:[[1,0]],[[2]],[]]
  return mu(V,(i,X)=>i===2||actions[i].some(a=>a.length>0&&a.every(j=>X.has(j)))).has(0)
})
check('I09','Retirer une boucle qui peut différer indéfiniment le but',f=>must([[1],f?[2]:[1,2],[2]],2).has(0))
check('E2-06','Introduire une branche où le but possible cesse d’être inévitable',f=>{
  const graph=[f?[1,2]:[2],[1],[2]]
  return can(graph,2).has(0)&&!must(graph,2).has(0)
})
check('E2-07','Étendre la vérité du fait au monde accessible par deux agents successifs',f=>{
  const access=[[0,1],[0,1,2],[1,2]]
  return [...reach(access,0)].every(i=>i!==2||f)
})
check('E3-11','Ajouter un cycle soutenu uniquement par le plus grand point fixe',f=>{
  const p=(i,X)=>f&&X.has((i+1)%3)
  return nu(V,p).has(1)&&!mu(V,p).has(1)
})
check('E4-01','Ajouter un défenseur sans attaquant',f=>{
  const attackers=[[1],f?[2]:[],[]]
  return mu(V,(i,X)=>attackers[i].every(j=>attackers[j].some(k=>X.has(k)))).has(0)
})
// Bisimulation à un seul symbole d’action, avec observations.
function related(graph,labels,a,b){
  const n=graph.length
  const matches=(i,j,X)=>graph[i].every(s=>graph[j].some(t=>X.has(n*s+t)))
  return nu(range(n*n),(k,X)=>{
    const i=Math.floor(k/n),j=k%n
    return labels[i]===labels[j]&&matches(i,j,X)&&matches(j,i,X)
  }).has(n*a+b)
}
check('I08','Distinguer deux états déterministes par leur observation future',f=>
  !related([[2],[3],[2],[3]],[0,0,0,+f],0,1))
check('N08','Rendre compatibles les observations de deux classes candidates',f=>
  related([[0,2],[1,3],[2],[3]],[0,0,1,+f],0,1))
check('E4-06','Fournir la réponse manquante à une transition non déterministe',f=>
  related([[0,2],f?[1,2]:[1],[]],[0,0,1],0,1))
check('E5-15','Séparer deux états atteignables par un effet visible au pas suivant',f=>{
  const graph=[[1],[2],[2]]
  return reach(graph,0).has(1)&&!related(graph,[0,0,+f],0,1)
})
check('E15-04','Éliminer une valeur impossible sans modifier l’intersection concrète',f=>{
  const domains=[[0,1],f?[0]:[0,1]]
  const excluded=mu([0,1,2,3],(k,X)=>!domains[k>>1].includes(k&1)||X.has(k^2))
  const common=domains[0].filter(x=>domains[1].includes(x))
  assert.deepEqual([0,1].filter(x=>!excluded.has(x)),common)
  return excluded.has(1)
})
check('E15-15','Rendre savoir-puis-futur vrai alors que futur-puis-savoir reste faux',f=>{
  // K(EF but) et EF(K but), à partir de 0. Les mondes 0,1,2
  // sont indiscernables et le but ne vaut qu’en 2.
  const graph=[[2],f?[2]:[1],[2]],access=[V,V,V]
  const future=can(graph,2)
  const goalKnown=i=>know(access,j=>j===2,i)
  return know(access,i=>future.has(i),0)&&![...reach(graph,0)].some(goalKnown)
})
check('E23-01','Décaler la seconde liaison après la date de la première',f=>{
  const events=[[0,1,2],[1,2,f?3:1]]
  const reached=mu([0,1],(i,X)=>events[i][0]===0||events.some(([a,b,t],j)=>
    X.has(j)&&b===events[i][0]&&t<events[i][2]))
  return reached.has(1)
})
assert.equal(contrasts.size,24)
console.log(contrasts.size,'contrastes de point fixe')
