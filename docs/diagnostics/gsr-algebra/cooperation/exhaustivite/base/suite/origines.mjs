import {calibrate} from './fiabilite.mjs'
import {compareRatios} from './ratios-binaires.mjs'
import {investigate} from './provenance.mjs'

// B52. Les adresses stables désignent des messages et non des essais.
// Chaque piste utilise ses propres unités. Deux pistes ne sont pas couplées.
export function recover(grid,{Closed,Edge,Read},probe,questions,options){
  const ids=Read.map(([,e])=>e)
  const result=investigate(grid,ids,probe,options)
  if(result.status!=='certifié')return result
  const groups=new Map()
  for(const [e,f] of result.facts('Same')){
    if(!groups.has(e))groups.set(e,new Set())
    groups.get(e).add(f)
  }
  const index=new Map(ids.map((e,i)=>[e,i]))
  const Prediction=[],Outcome=[],Item=[]
  for(const [c,e,p,o] of Read){
    const tag=JSON.stringify([c,Math.min(...[...groups.get(e)].map(f=>index.get(f))),p,o])
    Item.push([c,e])
    Prediction.push([c,e,tag,p])
    Outcome.push([tag,o])
  }
  const {weights,choices}=calibrate({Closed,Edge,Item,Prediction,Outcome},questions)
  if(!Closed.every(([c])=>weights.has(c))||!Read.every(([c])=>weights.has(c)))
    throw Error('piste incomplète')
  const fractions=[],cuts=new Map()
  for(const [c,{seen,hits,failedProfiles,failedMessages}] of weights){
    cuts.set(c,fractions.length)
    fractions.push({terms:[['+','1',seen]],den:[seen,failedMessages]},
      {terms:[['+','1',hits]],den:[hits,failedProfiles]})
  }
  const pairs=questions.flatMap(([a,b])=>{
    const x=cuts.get(a),y=cuts.get(b)
    return [[x,y+1],[x+1,y]]
  })
  const {answers}=compareRatios(fractions,pairs)
  const decisions=choices.map(({trial,message},i)=>{
    const lo=answers[2*i],hi=answers[2*i+1]
    const robust=lo==='Undefined'?'Undefined':questions[i][0]===questions[i][1]?'EQ':lo==='GT'?'GT':hi==='LT'?'LT':
      lo==='EQ'&&hi==='EQ'?'EQ':'ambigu'
    return {robust,byProfile:trial,byMessage:message}
  })
  return {...result,weights,decisions}
}
