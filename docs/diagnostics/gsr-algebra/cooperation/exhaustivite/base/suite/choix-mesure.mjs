// B46. Chercher quelle grandeur gouverne un verdict comparatif.
import {observe} from './observations.mjs'
import {diagnose} from './interfaces.mjs'
import {compareRatios} from './ratios-binaires.mjs'

export function predict(result,laws,pairs){
  const fractions=[],queries=[]
  for(const {mark,count,base} of laws){
    const indices=new Map()
    for(const [c,stats] of result){
      const m=stats.get(mark)
      if(!m)throw Error('marque hors vocabulaire')
      indices.set(c,fractions.length)
      fractions.push({terms:[['+','1',m[count]]],den:[base?m[base]:'1']})
    }
    for(const [a,b] of pairs){
      if(!indices.has(a)||!indices.has(b))throw Error('journal non validé')
      queries.push([indices.get(a),indices.get(b)])
    }
  }
  const {answers}=compareRatios(fractions,queries)
  return laws.map((_,i)=>answers.slice(i*pairs.length,(i+1)*pairs.length))
}

export function design(data){
  const {result,labels}=observe(data)
  const laws=labels.flatMap(mark=>[['hits','events'],['seen','sources']].flatMap(([count,d])=>
    [null,d].map(base=>({mark,count,base}))))
  const ids=[...result.keys()],pairs=ids.flatMap((a,i)=>ids.slice(i+1).map(b=>[a,b]))
  if(!laws.length)throw Error('aucune observation')
  const outcomes=predict(result,laws,pairs)
  const tests=pairs.map((_,q)=>outcomes.map((row,i)=>[row[q],i]))
  const indices=laws.map((_,i)=>i)
  const {root,policy,cost}=diagnose(indices,indices,tests)
  function identify(probe){
    let node=policy.get(root),used=0
    if(!node)return {status:'ambigu',used}
    while(node.rank){
      const response=probe(...pairs[node.name])
      used++
      node=policy.get(new Map(node.edges).get(response))
      if(!node)return {status:'réfuté',used}
    }
    return {status:'identifié',used,law:laws[node.answer]}
  }
  return {laws,pairs,outcomes,cost,identify}
}
