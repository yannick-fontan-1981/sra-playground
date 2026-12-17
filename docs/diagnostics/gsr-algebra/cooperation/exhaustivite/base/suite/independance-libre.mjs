// B59. Tester l'indépendance pour TOUTES les lois produit à support complet.
// Une sortie peut se contenter de S si S distingue les lignes en désaccord.
import {program} from './strates.mjs'

const supports=program([[
  'Need e d,On e p,Off e q,Diff p q d',
  'Bad e s,Need e d,Avoid d s',
  'Maybe e x,Influence e x',
  'Maybe e x,Incomplete e,Add p q x',
  'Shared e f x,Maybe e x,Maybe f x'
],[
  'Fits e s,Event e,Mask s,!Bad e s'
]])

export function productDiagnostic(grid,report){
  if(!report.facts||report.monotone!==false)throw Error('observations brutes requises')
  const f=report.facts,Diff=[],Avoid=[]
  for(const [p] of grid.Mask)for(const [q] of grid.Mask){
    Diff.push([p,q,p^q])
    if(!(p&q))Avoid.push([p,q])
  }
  const facts=supports({Mask:grid.Mask,Add:grid.Add,Diff,Avoid,Event:f('Event'),
    On:f('On'),Off:f('Off'),Influence:f('Influence'),Incomplete:f('Incomplete')})
  const fits=new Map(f('Event').map(([e])=>[e,new Set()]))
  for(const [e,s] of facts('Fits'))fits.get(e).add(s)
  const possible=new Set(facts('Shared').map(([e,g])=>JSON.stringify([e,g])))
  const all=grid.Mask.length-1
  return (a,b)=>{
    if(a===b||!fits.has(a)||!fits.has(b))throw Error('deux sorties distinctes requises')
    if(!possible.has(JSON.stringify([a,b])))return {status:'universelle'}
    for(const s of fits.get(a))if(fits.get(b).has(all^s))return {status:'ambigu',split:[s,all^s]}
    return {status:'non universelle'}
  }
}
