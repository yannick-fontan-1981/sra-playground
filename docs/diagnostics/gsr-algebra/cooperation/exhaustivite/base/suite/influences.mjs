// B55. Le contrat sur la distribution des commandes est extérieur
// à la table de réponses observée sous intervention.
import {program} from './strates.mjs'

const overlap=program([[
  'Shared e f x,Influence e x,Influence f x',
  'Possible e x,Event e,Add p q x,!On e p,!Off e q',
  'Maybe e f x,Possible e x,Possible f x'
]])

export function structural(grid,report,events,{product=false,fullSupport=false}={}){
  if(report.status==='contradiction')return {status:'réfuté'}
  if(report.monotone!==true||!product||!fullSupport)return {status:'inconnu'}
  const f=report.facts
  const included=new Set(f('Event').flat())
  if(events.length<2||events.some(e=>!included.has(e)))throw Error('événement manquant')
  const facts=overlap({Add:grid.Add,Event:f('Event'),On:f('On'),Off:f('Off'),Influence:f('Influence')})
  const shared=new Set(facts('Shared').map(JSON.stringify))
  const possible=new Set(facts('Maybe').map(JSON.stringify))
  let uncertain=false
  const controls=new Set(grid.Add.map(([, ,x])=>x))
  for(const [i,e] of events.entries())for(const other of events.slice(i+1))for(const x of controls){
    const key=JSON.stringify([e,other,x])
    if(shared.has(key))return {status:'dépendante',witness:[e,other,x]}
    if(possible.has(key))uncertain=true
  }
  return {status:uncertain?'inconnu':'factorisée'}
}
