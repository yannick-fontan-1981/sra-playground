// B58. Transformation de Möbius sur les bits. Une strate E07 par passage.
import {program} from './strates.mjs'
import {fullAdder} from './retenue.mjs'
import {lattice} from './provenance.mjs'

const xor=['00','01','10','11'].map(([a,b],i)=>[a,b,fullAdder[0][i][1]])
const transform=program([[
  'At e i q v,Input e q v,Start i',
  'At e j p u,At e i p u,Add p q i,Next i j',
  'At e j q w,Add p q i,At e i q v,At e i p u,Xor u v w,Next i j',
  'Result e q v,End i,At e i q v'
]])
const select=program([[
  'Coefficient e q v,Measured q,Raw e q v',
  'Coefficient e q z,Excluded q,Event e,Zero z',
  'Term e q,Coefficient e q v,One v',
  'Uses e x,Term e q,Add p q x'
]])

export function interpolate(width,events,probe,{degree=width,audit=false}={}){
  const {Add,Mask}=lattice(width)
  if(!Number.isInteger(degree)||degree<0||degree>width)throw RangeError('degré invalide')
  const known=new Set(events)
  if(known.size!==events.length)throw Error('adresse répétée')
  const Next=Array.from({length:width},(_,i)=>[i,i+1])
  const pass=Input=>transform({Input,Start:[[0]],End:[[width]],Next,Add,Xor:xor})('Result')
  const measured=[],excluded=[]
  for(const [q] of Mask){
    let k=0
    for(let v=q;v;v&=v-1)k++
    const group=k<=degree?measured:excluded
    group.push([q])
  }
  const values=[],queries=[]
  function consult(q){
    const seen=new Set(probe(q))
    for(const e of seen)if(!known.has(e))throw Error('adresse inconnue')
    for(const e of events)values.push([e,q,seen.has(e)?'1':'0'])
    queries.push(q)
  }
  for(const [q] of measured)consult(q)
  function fit(Measured,Excluded){
    const f=select({Measured,Excluded,Raw:pass(values),Event:events.map(e=>[e]),
      Zero:[['0']],One:[['1']],Add})
    const predicted=new Map(events.map(e=>[e,new Map()]))
    for(const [e,q,v] of pass(f('Coefficient')))predicted.get(e).set(q,v)
    return {predicted,terms:f('Term'),influences:f('Uses')}
  }
  const initial=fit(measured,excluded)
  if(!excluded.length||!audit)return {...initial,queries,status:excluded.length?'conditionnel':'exact'}
  const offset=values.length
  for(const [q] of excluded)consult(q)
  const errors=values.slice(offset).filter(([e,q,v])=>initial.predicted.get(e).get(q)!==v)
  return {...(errors.length?fit(Mask,[]):initial),queries,errors,status:'exact'}
}
