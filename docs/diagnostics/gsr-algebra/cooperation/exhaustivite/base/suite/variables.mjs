// B99. Le dernier tableau est la lecture courante, avant l'effet à prédire.
// Une variable est une lecture, ou l'égalité de deux lectures.
import {separate} from './separateurs.mjs'

function partition(values){
  const ranks=new Map()
  return {column:anonymous(ranks)(values),ranks}
}
// Le rang est attribué à la première rencontre, sans lecture du futur.
export function anonymous(ranks=new Map()){
  return frame=>frame.map(v=>{
    if(!atom(v))throw Error('lecture incomplète')
    if(!ranks.has(v))ranks.set(v,ranks.size)
    return ranks.get(v)
  })
}
// Les canaux peuvent subir chacun un renommage différent entre épisodes.
export function localRanks(){
  const alphabets=[]
  return frame=>frame.map((v,i)=>{
    if(!atom(v))throw Error('lecture incomplète')
    const a=alphabets[i]??=[]
    const k=a.indexOf(v)
    return k<0?a.push(v)-1:k
  })
}
const atom=v=>typeof v==='string'||Number.isSafeInteger(v)
function read(history,[i,lag,j]){
  const v=history.at(-1-lag)[i]
  return j===undefined?v:Number(v===history.at(-1)[j])
}

export function induce(samples,{memory=0,relations=false,limit}={}){
  const width=samples[0]?.history.at(-1)?.length
  if(!width||!Number.isSafeInteger(memory)||memory<0)throw Error('dimensions')
  function validate(h,lag){
    if(h.length<=lag)throw Error('historique trop court')
    for(let i=0;i<=lag;i++){
      const row=h.at(-1-i)
      if(row.length!==width||![...row].every(atom))throw Error('lecture incomplète')
    }
  }
  const labels=samples.map(({history,target})=>{
    validate(history,0)
    if(!atom(target))throw Error('cible')
    return target
  })
  const y=partition(labels).column,classes=[],index=new Map(),collisions=[]
  function add(sensor){
    const {column,ranks}=partition(samples.map(s=>read(s.history,sensor)))
    if(ranks.size===1)return
    const key=column.join(',')
    if(!index.has(key)){
      index.set(key,classes.length)
      classes.push({column,aliases:[]})
    }
    classes[index.get(key)].aliases.push({sensor,ranks})
  }
  for(let lag=0;lag<=memory;lag++){
    if(lag)for(const {history} of samples)validate(history,lag)
    for(let i=0;i<width;i++){
      add([i,lag])
      if(lag)add([i,lag,i])
      else if(relations)for(let j=0;j<i;j++)add([i,0,j])
    }
    const fit=separate(y,classes.map(c=>c.column),limit)
    const info={...fit,lag,classes,collisions}
    if(fit.status==='interrompu')return info
    if(fit.status==='collision'){
      collisions.push(fit.pair)
      if(lag===memory)return info
      continue
    }
    const rules=fit.solutions.map(indices=>{
      const table=new Map()
      labels.forEach((v,i)=>table.set(indices.map(c=>classes[c].column[i]).join(','),v))
      return {indices,table}
    })
    // Une partition commune pendant l'apprentissage peut se scinder ensuite.
    // Chaque alias choisit un rang, ou une valeur jamais rencontrée.
    function project(history){
      validate(history,lag)
      return classes.map(({aliases})=>aliases.map(({sensor,ranks})=>ranks.get(read(history,sensor))))
    }
    function predict(history){
      const ranks=project(history).map(a=>new Set(a))
      const possible=new Set()
      let unknown=false
      for(const {indices,table} of rules){
        let remaining=1
        for(const c of indices)remaining=Math.min(table.size+1,remaining*ranks[c].size)
        for(const [key,v] of table){
          const row=key.split(',')
          if(indices.every((c,j)=>ranks[c].has(Number(row[j])))){
            possible.add(v)
            remaining--
          }
        }
        if(remaining)unknown=true
      }
      const values=[...possible]
      if(unknown||values.length!==1)return {status:'abstention',unknown,values}
      return {status:'accord',value:values[0]}
    }
    const count=rules.reduce((n,r)=>n+r.indices.reduce((m,c)=>m*BigInt(classes[c].aliases.length),1n),0n)
    return {...info,rules,project,predict,count}
  }
}
