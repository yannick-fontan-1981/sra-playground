// B50–51. Une expérience active un ensemble de commandes binaires.
// On observe la présence de chaque message après remise à zéro.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

const close=program([[
  'On e p,Yes e p',
  'Off e p,No e p',
  'On e q,Monotone,Yes e p,Subset p q',
  'Off e q,Monotone,No e p,Subset q p',
  'Id e e,Event e',
  'Conflict e q,On e q,Off e q',
  'Different e f,On e q,Off f q',
  'Different f e,On e q,Off f q',
  'Rise e x p,Add p q x,Off e p,On e q',
  'Fall e x p,Add p q x,On e p,Off e q',
  'Influence e x,Rise e x p',
  'Influence e x,Fall e x p',
  'Reversal e x,Rise e x p,Fall e x q'
],[
  'Open e q,Event e,Mask q,!On e q,!Off e q',
  'Incomplete e,Open e q',
  'Unproved e q,On e q,Add p q x,!Off e p',
  'UnprovedMax e p,Off e p,Add p q x,!On e q'
],[
  'Minimal e q,Monotone,On e q,!Unproved e q',
  'Maximal e p,Monotone,Off e p,!UnprovedMax e p',
  'Same e e,Event e',
  'Same e f,Event e,Event f,!Different e f,!Incomplete e,!Incomplete f',
  'Pending e f,Incomplete e,Event f,!Different e f,!Id e f',
  'Pending f e,Incomplete e,Event f,!Different e f,!Id e f'
]])

export function lattice(width){
  if(!Number.isInteger(width)||width<0||width>8)throw RangeError('banc borné à huit commandes')
  const masks=range(2**width),Subset=[],Add=[]
  for(const p of masks){
    for(const q of masks)if((p&q)===p)Subset.push([p,q])
    for(const x of range(width))if(!(p&(1<<x)))Add.push([p,p|(1<<x),x])
  }
  return {Mask:masks.map(q=>[q]),Subset,Add}
}

// B59. Relire un journal d'interventions sans inférence monotone.
export function observations(grid,events,history){
  const Event=events.map(e=>[e]),known=new Set(events),Yes=[],No=[]
  if(known.size!==events.length)throw Error('adresse répétée')
  const masks=new Set(grid.Mask.flat())
  for(const [q,outputs] of history){
    if(!masks.has(q))throw Error('configuration inconnue')
    const seen=new Set(outputs)
    for(const e of seen)if(!known.has(e))throw Error('adresse inconnue')
    for(const e of events)(seen.has(e)?Yes:No).push([e,q])
  }
  const facts=close({...grid,Event,Yes,No,Monotone:[]})
  if(facts('Conflict').length)throw Error('journal contradictoire')
  return {facts,monotone:false}
}

// Une paire ne doit être regroupée que si toutes les complétions
// compatibles donnent les mêmes réponses aux deux événements.
export function investigate(grid,events,probe,{goal='partition',budget=grid.Mask.length,monotone=false}={}){
  if(typeof monotone!=='boolean')throw Error('contrat de monotonie invalide')
  if(!['partition','model','audit'].includes(goal))throw Error('objectif inconnu')
  const Event=events.map(e=>[e]),known=new Set(events)
  if(known.size!==events.length)throw Error('adresse répétée')
  const Yes=[],No=[],queries=[],Monotone=monotone?[[]]:[]
  for(;;){
    const facts=close({...grid,Event,Yes,No,Monotone})
    if(facts('Conflict').length)return {status:'contradiction',queries}
    const pending=facts('Pending'),open=facts('Open')
    const auditing=!open.length&&goal==='audit'&&queries.length<grid.Mask.length
    if(!auditing&&(!open.length||(goal==='partition'&&!pending.length)))
      return {status:'certifié',queries,facts,monotone}
    if(queries.length>=budget)return {status:'ambigu',queries,facts,monotone}
    const active=new Set(goal==='partition'?pending.flat():events)
    const cells=new Map()
    for(const [e,q] of open)if(active.has(e)){
      if(!cells.has(e))cells.set(e,[])
      cells.get(e).push(q)
    }
    // Borne garantie du nombre de cases fixées, même si chaque
    // message reçoit la moins informative des deux réponses.
    const scores=new Map()
    for(const qs of cells.values())for(const q of qs){
      if(!monotone){scores.set(q,(scores.get(q)??0)+1);continue}
      let up=0,down=0
      for(const p of qs){
        if((p&q)===q)up++
        if((p&q)===p)down++
      }
      scores.set(q,(scores.get(q)??0)+Math.min(up,down))
    }
    if(auditing)for(const [q] of grid.Mask)if(!queries.some(t=>t.q===q))scores.set(q,0)
    const [q,gain]=[...scores].sort(([a,x],[b,y])=>y-x||a-b)[0]
    const seen=new Set(probe(q))
    for(const e of seen)if(!known.has(e))throw Error('adresse inconnue')
    for(const e of events)(seen.has(e)?Yes:No).push([e,q])
    queries.push({q,gain})
  }
}
