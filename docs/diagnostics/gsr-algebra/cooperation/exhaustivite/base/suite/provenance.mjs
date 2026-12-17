// B50–51. Une expérience active un ensemble de commandes binaires.
// On observe la présence de chaque message après remise à zéro.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

const close=program([[
  'On e q,Yes e p,Subset p q',
  'Off e q,No e p,Subset q p',
  'Id e e,Event e',
  'Conflict e q,On e q,Off e q',
  'Different e f,On e q,Off f q',
  'Different f e,On e q,Off f q',
  'Influence e x,Add p q x,Off e p,On e q'
],[
  'Open e q,Event e,Mask q,!On e q,!Off e q',
  'Incomplete e,Open e q',
  'Unproved e q,On e q,Add p q x,!Off e p',
  'UnprovedMax e p,Off e p,Add p q x,!On e q'
],[
  'Minimal e q,On e q,!Unproved e q',
  'Maximal e p,Off e p,!UnprovedMax e p',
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

// Une paire ne doit être regroupée que si toutes les complétions
// monotones compatibles donnent les mêmes réponses aux deux événements.
export function investigate(grid,events,probe,{goal='partition',budget=grid.Mask.length}={}){
  if(!['partition','model','audit'].includes(goal))throw Error('objectif inconnu')
  const Event=events.map(e=>[e]),known=new Set(events)
  if(known.size!==events.length)throw Error('adresse répétée')
  const Yes=[],No=[],queries=[]
  for(;;){
    const facts=close({...grid,Event,Yes,No})
    if(facts('Conflict').length)return {status:'contradiction',queries}
    const pending=facts('Pending'),open=facts('Open')
    const auditing=!open.length&&goal==='audit'&&queries.length<grid.Mask.length
    if(!auditing&&(!open.length||(goal==='partition'&&!pending.length)))
      return {status:'certifié',queries,facts}
    if(queries.length>=budget)return {status:'ambigu',queries,facts}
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
