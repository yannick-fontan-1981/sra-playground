// B91. Les prédictions sont déjà fixées. Échantillonner l'image
// suivante avec une politique adaptative avant de lire le reste.
import {design} from './experience.mjs'
import {execute} from './continu.mjs'

export function sensor(frames){
  const unique=new Map()
  for(const f of frames)if(f)unique.set(JSON.stringify(f),f)
  const candidates=[...unique.values()]
  if(!candidates.length)throw Error('aucune prédiction')
  const h=candidates[0].length,w=candidates[0][0].length
  if(!candidates.every(f=>f.length===h&&f.every(r=>r.length===w)))throw Error('dimensions')
  const columns=new Map()
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const values=candidates.map(f=>f[y][x])
    const key=values.map(v=>values.indexOf(v)).join(',')
    if(new Set(values).size>1&&!columns.has(key))columns.set(key,{x,y,values})
  }
  const tests={},costs={},sites=new Map()
  for(const {x,y,values} of columns.values()){
    const name='p'+sites.size
    sites.set(name,{x,y})
    tests[name]=values.map((v,i)=>[v,i])
    costs[name]=1
  }
  const ids=candidates.map((_,i)=>i)
  const plan=design(ids,ids.map(i=>[i]),tests,costs,ids.length-1)
  return {hypotheses:ids.length,sites:sites.size,cost:plan.cost,
    observe(read){
      const r=execute(plan,name=>{
        const {x,y}=sites.get(name)
        return read(x,y)
      })
      return {status:r.status,reads:r.trace.length,frame:candidates[r.answer]}
    }}
}
