// B47. Confronter les prédictions au retour observé, sans poids fourni.
import {program} from './strates.mjs'
import {observe} from './observations.mjs'
import {compareRatios} from './ratios-binaires.mjs'

const label=program([[
  'Match c e t,Prediction c e t p,Outcome t p',
  'Tested c e t,Prediction c e t p,Outcome t o'
],[
  'Report c e t y,Match c e t,Yes y',
  'Report c e t n,Tested c e t,No n,!Match c e t'
]])

function functional(rows,keys){
  const known=new Map()
  for(const r of rows){
    const k=JSON.stringify(keys.map(i=>r[i])),v=r.at(-1)
    if(known.has(k)&&known.get(k)!==v)throw Error('observations incompatibles')
    known.set(k,v)
  }
}

export function calibrate({Item,Edge,Closed,Prediction,Outcome},questions){
  functional(Outcome,[0])
  functional(Prediction,[0,2])
  functional(Prediction.map(([c,e,t])=>[c,e,t]),[0,1])
  const report=label({Prediction,Outcome,Yes:[['ok']],No:[['ko']]})
  const {result}=observe({Item,Edge,Closed,Report:report('Report'),Declared:[['ok'],['ko']]})
  const weights=new Map(),fractions=[],pairs=[]
  for(const [c,row] of result){
    const {seen,sources,hits,events}=row.get('ok')
    const index=fractions.length
    for(const [n,d] of [[seen,sources],[hits,events]])
      fractions.push({terms:[['+','1',n]],den:[d]})
    const {seen:failedProfiles,hits:failedMessages}=row.get('ko')
    weights.set(c,{index,seen,sources,hits,events,failedProfiles,failedMessages})
  }
  for(const [a,b] of questions){
    if(!weights.has(a)||!weights.has(b))throw Error('piste incomplète')
    const x=weights.get(a).index,y=weights.get(b).index
    pairs.push([x,y],[x+1,y+1])
  }
  const {answers}=compareRatios(fractions,pairs)
  return {weights,choices:questions.map((_,i)=>({trial:answers[2*i],message:answers[2*i+1]}))}
}
