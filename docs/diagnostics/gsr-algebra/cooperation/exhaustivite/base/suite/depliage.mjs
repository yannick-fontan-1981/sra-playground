// B111. Déplier un terme du graphe quotient B107 en préordre.
// Le dernier numéro d'un enfant achevé fournit l'adresse de son frère.
import {program} from './strates.mjs'
import {slots} from './termes.mjs'

const expand=program([[
  'Visit t i,Root t i',
  'Branch t p +t,Visit t i,Start i p',
  'Visit s j,Branch t p s,Visit t i,Edge i p j',
  'Branch t q +u,Visit t i,Branch t p s,Done s u,After i p q',
  'Done t t,Visit t i,Leaf i',
  'Done t u,Visit t i,End i p,Branch t p s,Done s u',
  'Complete u,Root t i,Done t u'
]],{successor:true})

export function unfold(solution,side,name,capacity){
  if(!Number.isSafeInteger(capacity)||capacity<1)throw Error('capacité')
  if(!solution.matched)throw Error('unification refusée')
  const binding=solution.bindings.find(([s,v])=>s===side&&v===name)
  if(!binding)throw Error('variable absente')
  const facts=slots(solution.labels)
  // B171 certifie positivement les classes sans constructeur.
  if(solution.free){
    for(const row of solution.free)facts.Leaf.push(row)
  }else{
    // Compatibilité avec l'ancienne interface B107, qui utilise déjà C.
    const rigid=new Set(solution.labels.map(([i])=>i))
    for(const [, ,i] of solution.bindings)if(!rigid.has(i))facts.Leaf.push([i])
  }
  const p=expand({...facts,Root:[[0,binding[2]]],Edge:solution.edges},capacity-1)
  if(p.interrupted)return {status:'interrompu'}
  if(!p('Complete').length)throw Error('graphe incomplet')
  return {status:'complet',occurrences:p('Visit'),edges:p('Branch')}
}
