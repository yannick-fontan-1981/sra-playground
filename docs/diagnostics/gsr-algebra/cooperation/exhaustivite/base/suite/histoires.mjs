// B82. Les positions du journal sont les noms disponibles.
// Une continuation commune qui sépare deux lectures interdit la fusion.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'
import {letters} from './apprentissage.mjs'

const difference=[
  'Lt i j,Next i j',
  'Lt i k,Lt i j,Next j k',
  'Ne i j,Lt i j',
  'Ne j i,Lt i j',
  'Diff i j,Read i x,Read j y,Ne x y',
  'Diff i j,Step i a u,Step j a v,Diff u v'
]
const validation=[
  // Chaque état proposé est représenté par une position qui se désigne elle-même.
  'Named i p,Mark i p,Mark p p',
  'OK i j,Named i p,Named j q,Ne p q',
  'OK i j,Named i p,Named j p,Read i x,Read j x,Compatible i j',
  'Compatible i j,Last i,Read j x',
  'Compatible i j,Read i x,Last j',
  'Compatible i j,Step i a u,Step j b v,Ne a b',
  'Compatible i j,Step i a u,Step j a v,Mark u p,Mark v p',
  // Une paire de représentants distincts doit être séparée par des faits.
  'Lower i j,Named i p,Named j p',
  'Lower i j,Named i p,Named j q,Diff p q',
  ...['OK','Lower'].flatMap(r=>[
    'Row'+r+' i j,'+r+' i j,First j',
    'Row'+r+' i k,Row'+r+' i j,Next j k,'+r+' i k',
    'All'+r+' i,Row'+r+' i j,Last j,First i',
    'All'+r+' k,All'+r+' i,Next i k,Row'+r+' k j,Last j',
    r+'Proof,All'+r+' i,Last i'
  ]),
  'Minimum,OKProof,LowerProof'
]
const check=program([[...difference,...validation]])
// Première position sans contradiction observable. Cette relation peut
// manquer de transitivité. Seule la validation autorise un verdict.
const direct=program([[...difference,
  'Agree i j,Last i,Read i x,Read j x',
  'Agree i j,Last j,Read i x,Read j x',
  'Agree i j,Read i x,Read j x,Step i a p,Step j b q,Ne a b',
  'Agree i j,Read i x,Read j x,Step i a p,Step j a q,Agree p q',
  'Skip i j,First j,Diff i j',
  'Skip i j,Skip i p,Next p j,Diff i j',
  'Mark i j,First j,Agree i j',
  'Mark i j,Skip i p,Next p j,Agree i j',
  ...validation,
  'Forced i j,Named i p,Named j p',
  'Forced i j,Named i p,Named j q,Diff i q',
  'Each i j,Forced i j,First j',
  'Each i k,Each i j,Next j k,Forced i k',
  'Fixed i,First i,Each i j,Last j',
  'Fixed k,Fixed i,Next i k,Each k j,Last j',
  'Unique,Minimum,Fixed i,Last i'
]])

export function journal(first,trace){
  const ids=new Map(),Read=[],Step=[],Next=[]
  function read(i,o){
    if(!Number.isSafeInteger(o)&&typeof o!=='string')throw Error('lecture')
    if(!ids.has(o))ids.set(o,ids.size)
    Read.push([i,ids.get(o)])
  }
  read(0,first)
  for(const [i,[a,o]] of trace.entries()){
    if(!letters.includes(a))throw Error('geste')
    Step.push([i,letters.indexOf(a),i+1])
    Next.push([i,i+1])
    read(i+1,o)
  }
  const n=Read.length
  const facts={Read,Step,Next}
  const result=direct({...facts,First:[[0]],Last:[[n-1]]})
  const directProof={minimum:!!result('Minimum').length,unique:!!result('Unique').length}
  const marks=new Map(result('Mark'))
  const reps=range(n).map(i=>marks.get(i))
  const incompatible=range(n).map(()=>new Set())
  for(const [i,j] of result('Diff'))incompatible[i].add(j)
  function certify(reps){
    if(reps.length!==n||!Array.from(reps).every(i=>Number.isInteger(i)&&i>=0&&i<n))
      throw Error('représentants')
    const result=check({...facts,Mark:reps.map((p,i)=>[i,p]),First:[[0]],Last:[[n-1]]})
    return {valid:!!result('OKProof').length,minimum:!!result('Minimum').length}
  }
  return {incompatible,certify,directProof,reps}
}

// B83. Explorer les partitions du journal, en nommant par ordre de
// première visite. Ne jamais inventer un geste non observé.
export function fit(first,trace,budget){
  if(!Number.isSafeInteger(budget)||budget<0)throw Error('budget')
  const {incompatible,certify,directProof,reps}=journal(first,trace)
  const readings=[first,...trace.map(([,o])=>o)]
  const path=[0],occ=[[0]],edges=[{}],models=[]
  let trials=0,interrupted=false
  function extend(i,limit){
    if(i===readings.length){
      models.push({observations:occ.map(times=>readings[times[0]]),
        transitions:edges.map(row=>({...row})),current:path[i-1],reps:path.map(c=>occ[c][0])})
      return
    }
    const row=edges[path[i-1]],a=trace[i-1][0],known=row[a]
    const count=occ.length
    for(let c=known??0;c<=(known??Math.min(limit-1,count));c++){
      if(trials===budget){interrupted=true;return}
      trials++
      const fresh=c===count
      if(!fresh&&occ[c].some(j=>incompatible[i].has(j)))continue
      if(fresh){occ.push([]);edges.push({})}
      row[a]=c
      occ[c].push(i)
      path.push(c)
      extend(i+1,limit)
      path.pop()
      occ[c].pop()
      if(known===undefined)delete row[a]
      if(fresh){occ.pop();edges.pop()}
      if(interrupted)return
    }
  }
  // Une clique de conflits donne une borne sûre, même si elle n'est pas maximale.
  const clique=[]
  for(const i of range(readings.length))if(clique.every(j=>incompatible[i].has(j)))clique.push(i)
  if(directProof.unique){
    const indices=new Map([...new Set(reps)].map((p,i)=>[p,i]))
    const transitions=range(indices.size).map(()=>({}))
    for(const [i,[a]] of trace.entries())transitions[indices.get(reps[i])][a]=indices.get(reps[i+1])
    models.push({observations:[...indices.keys()].map(i=>readings[i]),transitions,reps,current:indices.get(reps.at(-1))})
  }else for(let k=directProof.minimum?new Set(reps).size:clique.length;k<=readings.length;k++){
    extend(1,k)
    if(interrupted)return {status:'budget',trials}
    if(models.length)break
  }
  const proof=directProof.unique?{valid:true,minimum:true}:certify(models[0].reps)
  if(!proof.valid)throw Error('partition invalide')
  function predict(word){
    const values=new Set()
    for(const m of models){
      let i=m.current
      for(const a of word){
        if(!letters.includes(a))throw Error('geste')
        i=m.transitions[i][a]
        if(i===undefined)return {status:'inconnu'}
      }
      values.add(m.observations[i])
    }
    return values.size===1?{status:'provisoire',value:[...values][0]}:{status:'ambigu'}
  }
  return {status:'ajusté',size:models[0].observations.length,models,trials,proof,directProof,predict}
}
