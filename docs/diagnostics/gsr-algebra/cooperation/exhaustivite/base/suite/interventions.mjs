// B90. On connaît les interventions disponibles, jamais leur résultat futur.
import {build,witness} from './expressions.mjs'
import {design} from './experience.mjs'
import {program} from './strates.mjs'

const effects=program([[
  'Gain x i j,Pair x i j,Zero i,One j',
  'Loss x i j,Pair x i j,One i,Zero j',
  'Depends x,Gain x i j',
  'Depends x,Loss x i j'
]])
function contrasts(rows,seen){
  const Pair=[],Zero=[],One=[]
  for(const [i,y] of seen){
    ;(y?One:Zero).push([i])
    rows[i].forEach((v,x)=>{
      if(v===0)rows.forEach((r,j)=>{
        if(r[x]===1&&r.every((u,k)=>k===x||u===rows[i][k]))Pair.push([x,i,j])
      })
    })
  }
  const proof=effects({Pair,Zero,One})
  return {gain:proof('Gain'),loss:proof('Loss'),depends:proof('Depends').flat()}
}

export function discover(rows,ops,initial,probe,budget,limit){
  if(![budget,limit].every(x=>Number.isSafeInteger(x)&&x>=0))throw Error('borne')
  const seen=new Map(),queries=[],rejected=[]
  function record(i,y){
    if(!rows[i]||seen.has(i)||![0,1].includes(y))throw Error('observation')
    seen.set(i,y)
  }
  for(const [i,y] of initial)record(i,y)
  let depth=0,models=[]
  const result=status=>({status,depth,rejected,queries,...contrasts(rows,seen)})
  for(;;){
    while(!models.length){
      if(depth>limit)return result('hors modèle')
      const signatures=new Map()
      for(const n of build(ops,rows,depth).nodes.values()){
        if(n.sort!=='bit'||![...seen].every(([i,y])=>n.values[i]===y))continue
        const key=JSON.stringify(n.values)
        if(!signatures.has(key))signatures.set(key,n)
      }
      models=[...signatures.values()]
      if(!models.length)rejected.push(depth++)
    }
    const unseen=rows.map((_,i)=>i).filter(i=>!seen.has(i))
    if(!unseen.length){
      const law=models[0]
      return {...result('vérifié'),tree:witness(law),choice:law.values.indexOf(1)}
    }
    const left=budget-queries.length
    if(!left)return result('incomplet')
    const tests={},prices={},ids=models.map((_,i)=>i)
    for(const i of unseen){
      tests['p'+i]=models.map((n,k)=>[n.values[i],k])
      prices['p'+i]=1
    }
    // Peut-on choisir un nouveau succès avant d'avoir identifié la loi ?
    const wins=models.map(n=>{
      const good=unseen.filter(i=>n.values[i]===1)
      return good.length?good:['aucun']
    })
    let i=unseen[0],reason='audit'
    for(const [goal,answers] of [['décision',wins],['loi',ids.map(k=>[k])]]){
      const plan=design(ids,answers,tests,prices,left)
      if(!Number.isFinite(plan.cost))return result('incomplet')
      if(plan.cost){
        i=Number(plan.policy.get(plan.root).name.slice(1))
        reason=goal
        break
      }
    }
    const y=probe(rows[i].slice())
    record(i,y)
    queries.push({i,y,depth,reason,candidates:models.length})
    models=models.filter(n=>n.values[i]===y)
  }
}
