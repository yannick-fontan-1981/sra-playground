// B201. Un seul aller-retour par tour. Aucun objet du juge transmis au décideur.
import {program} from './strates.mjs'
import {names,name} from './archive.mjs'
import {arithmetic,scale,natural} from './echelle-ga06.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {view} from './memoire-gi03.mjs'

const choose=program([[
  ...arithmetic,
  'Before i j,Next i j','Before i k,Before i j,Next j k',
  'Candidate a c,Request a,Cost a c',
  'Asked,Request a',
  'Fits a c d,Candidate a c,Add c d r,Left r',
  'Better a,Fits a c d,Fits b p q,Less p c',
  'Better a,Fits a c d,Fits b c d,Index i b,Index j a,Before i j'
],[
  'Send a d,Fits a c d,!Better a',
  'Selected,Send a d'
],[
  'Limited,Asked,!Selected'
]])
const verify=program([[
  'Bound s i,Issued s i a,Receipt s i b',
  'Performed s i a,Bound s i,Receipt s i a',
  'Correct s i a,Issued s i a,Performed s i a',
  'Admit s i a,Correct s i a,Continuous',
  'Admit s i a,Correct s i a,Reset m x,Origin m x',
  'Accepted i a v,Admit s i a,Result v'
]])
export function channel(io){
  const {session,mode,start}=io
  names([session]);names([mode]);names([start])
  return Object.freeze({session,mode,start})
}
export function interact(io,{menu,limit,reset=false},decide){
  const meta=channel(io),ids=menu.map(([a])=>a)
  names(ids)
  for(const [,c] of menu)if(!natural(c))throw Error('coût nul')
  const input={...scale(limit),Next:ticks(ids.length-1),Index:ids.map((a,i)=>[i,a]),Cost:menu.map(([a,c])=>[a,c])}
  const log=[],Read=[]
  let left=limit
  for(;;){
    const i=log.length+1
    const p=decide(Read)
    const finish=status=>({status,meta,log,proof:p,left})
    const q=choose({...input,Left:[[left]],Request:p('Request')})
    if(!q('Send').length)return finish(q('Limited').length?'budget':'stopped')
    const [[action,remaining]]=q('Send')
    const entry={i,action,predictions:p('Forecast').filter(([a])=>a===action).map(([,v])=>v)}
    log.push(entry)
    // Le coût est réservé à l'émission, même en l'absence de retour.
    left=remaining
    const request=Object.freeze({...meta,index:i,action,payload:structuredClone(menu[ids.indexOf(action)][2]),reset})
    const reply=io.send(request)
    if(!reply||reply.executed===undefined)return finish('unacknowledged')
    const {session,index,executed,mode,start,reading}=reply
    if(!name(session)||!Number.isSafeInteger(index)||!name(executed))return finish('invalid')
    const result=typeof reading==='string'||Number.isSafeInteger(reading)
    const r=verify({Issued:[[meta.session,i,action]],Receipt:[[session,index,executed]],
      Reset:reset?[[meta.mode,meta.start]]:[],Continuous:reset?[]:[[]],
      Origin:name(mode)&&name(start)?[[mode,start]]:[],Result:result?[[reading]]:[]})
    entry.receipt={session,index,executed,mode,start,reading:result?reading:undefined}
    if(!r('Bound').length)return finish('stale')
    entry.executed=executed
    if(!r('Correct').length)return finish('different-action')
    if(!r('Admit').length)return finish('different-context')
    if(!r('Accepted').length)return finish('unmeasured')
    const [row]=r('Accepted')
    entry.actual=row[2]
    Read.push(row)
  }
}

// Pour les procédures à prévision unique. Les deux dates sont ordonnées par le protocole synchrone.
export function journal({meta,log}){
  const events=[]
  function add(id,revision,tables){
    events.push({id,revision,tables,source:meta.session,scope:meta.mode,version:'v'})
  }
  for(const {i,action,predictions,executed,actual} of log){
    add('q'+i,2*i-1,{Request:[[i,action]],Forecast:predictions.map(v=>[meta.session,i,v])})
    if(executed!==undefined)add('r'+i,2*i,{Executed:[[i,executed]],
      Actual:actual===undefined?[]:[[meta.session,i,actual]]})
  }
  const asOf=2*log.length
  return view({ticks:Array.from({length:asOf+1},(_,i)=>i),asOf,versions:[{id:'v',parents:[]}],
    head:'v',scopes:[meta.mode],events})
}
