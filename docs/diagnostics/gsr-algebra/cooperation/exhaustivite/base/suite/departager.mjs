// B100. Chercher le premier essai qui permet de reconnaître le profil
// des prédictions concurrentes. Aucun résultat du banc n'entre ici.
import {design} from './experience.mjs'

export function distinguish(model,pool,budget,limit=256){
  if(!Number.isSafeInteger(limit)||limit<1)throw Error('borne')
  if(!Number.isSafeInteger(budget)||budget<0)throw Error('budget')
  if(pool.some(p=>!Number.isSafeInteger(p.price)||p.price<1))throw Error('tarif')
  const rows=pool.map(p=>model.project(p.history))
  const profiles=new Map()
  let work=0
  for(const {indices,table} of model.rules){
    const variants=indices.map(c=>{
      const distinct=new Map()
      for(let j=0;j<model.classes[c].aliases.length;j++){
        const column=rows.map(r=>r[c][j])
        distinct.set(JSON.stringify(column),column)
      }
      return [...distinct.values()]
    })
    function expand(prefix){
      if(work>limit)return
      if(prefix.length<indices.length){
        for(const v of variants[prefix.length]){
          expand([...prefix,v])
          if(work>limit)return
        }
        return
      }
      work++
      const profile=rows.map((_,i)=>{
        const key=prefix.map(column=>column[i])
        return key.includes(undefined)?undefined:table.get(key.join(','))
      })
      profiles.set(JSON.stringify(profile),profile)
    }
    expand([])
    if(work>limit)return {status:'interrompu'}
  }
  const all=[...profiles.values()]
  const usable=pool.flatMap((_,i)=>all.every(row=>row[i]!==undefined)?[i]:[])
  // Si les réponses complètes ne séparent plus les profils, rechercher
  // une lecture manquante. Ce geste n'a pas de garantie d'identification.
  function extend(){
    const missing=pool.map((_,i)=>i).filter(i=>!usable.includes(i))
    if(!missing.length)return {status:'accord',usable}
    const index=missing.sort((i,j)=>pool[i].price-pool[j].price)[0]
    const cost=pool[index].price
    return cost>budget?{status:'budget'}:{status:'extension',index,cost,usable}
  }
  if(!usable.length)return extend()
  const reduced=all.map(row=>usable.map(i=>row[i]))
  const worlds=[...new Map(reduced.map(row=>[JSON.stringify(row),row])).values()]
  if(worlds.length===1)return extend()
  const costs={},tests={}
  for(const [j,i] of usable.entries()){
    costs['p'+i]=pool[i].price
    tests['p'+i]=worlds.map((row,w)=>[row[j],w])
  }
  const ids=worlds.map((_,i)=>i)
  const plan=design(ids,ids.map(i=>[i]),tests,costs,budget)
  if(!Number.isFinite(plan.cost))return {status:'budget'}
  const index=Number(plan.policy.get(plan.root).name.slice(1))
  return {status:'essai',index,cost:plan.cost,profiles:worlds.length,usable}
}

// B102. À tarif uniforme, tenter de réfuter un accord sur des observations
// éloignées du journal. Ce classement ne consulte aucune cible de la réserve.
export function challenge(samples,pool){
  let index,best=0
  for(const [i,{history}] of pool.entries()){
    const frame=history.at(-1)
    let nearest=Infinity
    for(const seen of samples){
      const other=seen.history.at(-1)
      if(frame.length!==other.length)throw Error('dimensions')
      let distance=0
      for(let k=0;k<frame.length;k++)distance+=Number(frame[k]!==other[k])
      nearest=Math.min(nearest,distance)
      if(nearest<=best)break
    }
    if(nearest>best){best=nearest;index=i}
  }
  return index===undefined?{status:'épuisé'}:{status:'audit',index,distance:best}
}
