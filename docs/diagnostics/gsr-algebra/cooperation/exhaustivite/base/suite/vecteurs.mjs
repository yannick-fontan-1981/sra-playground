// B80. Secours exact pour m lignes. La signature de la relation change
// avec m. Les coûts et la structure des arbres ne font pas partie du but.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'
import {gate} from './expressions.mjs'
import {decide} from './majorite.mjs'

function full(rows,targets,gates){
  const m=rows.length,indices=range(m)
  const Op=gates.flatMap(g=>range(4).map(i=>[g,i>>1,i&1,(g>>i)&1]))
  const Column=range(rows[0].length).map(i=>rows.map(r=>r[i]))
  const Target=targets.map((t,h)=>[h,...t])
  const xs=v=>indices.map(i=>v+i).join(' ')
  const x=xs('x'),y=xs('y'),z=xs('z')
  const result=program([[
    'Reach '+x+',Column '+x,
    ['Reach '+z,'Reach '+x,'Reach '+y,...indices.map(i=>'Op g x'+i+' y'+i+' z'+i)].join(','),
    'Yes h,Target h '+x+',Reach '+x
  ],['No h,Target h '+x+',!Yes h']])({Op,Column,Target})

  // Lecture d'un circuit à partir des vecteurs prouvés. Chaque nouvelle
  // valeur réutilise seulement les valeurs connues avant elle.
  const nodes=[],ids=new Map(),vectors=[]
  function add(v,node){
    const key=v.join('')
    if(ids.has(key))return
    ids.set(key,nodes.length)
    vectors.push(v)
    nodes.push(node)
  }
  Column.forEach((v,input)=>add(v,{input}))
  const library=gates.map(g=>[g,gate(g).run])
  const size=result('Reach').length
  for(let i=0;i<vectors.length&&nodes.length<size;i++)for(let j=0;j<=i;j++)
    for(const [left,right] of [[i,j],[j,i]])for(const [g,op] of library)
      add(indices.map(k=>op(vectors[left][k],vectors[right][k])),{gate:g,left,right})
  if(nodes.length!==size)throw Error('lecture des témoins')
  const no=new Set(result('No').flat()),yes=new Set(result('Yes').flat())
  const verdict=targets.map((t,h)=>{
    if(yes.has(h)===no.has(h)||yes.has(h)!==ids.has(t.join('')))throw Error('preuve incohérente')
    return no.has(h)?'impossible':'possible'
  })
  return {verdict,size,witness:h=>{
    const root=ids.get(targets[h].join(''))
    if(root!==undefined)return {nodes:nodes.slice(0,root+1),root}
  }}
}

export function synthesize(rows,targets,gates,term,maxRows=0){
  if(!Number.isSafeInteger(maxRows)||maxRows<0)throw Error('limite de lignes')
  const local=decide(rows,targets,gates,term),pending=new Map()
  local.verdict.forEach((s,h)=>{if(s==='indéterminé')pending.set(h,pending.size)})
  if(!pending.size||rows.length>maxRows)return {...local,additional:0,vectors:0}
  const fallback=full(rows,[...pending.keys()].map(h=>targets[h]),gates)
  const verdict=local.verdict.map((s,h)=>pending.has(h)?fallback.verdict[pending.get(h)]:s)
  return {verdict,additional:pending.size,vectors:fallback.size,
    witness:h=>pending.has(h)?fallback.witness(pending.get(h)):local.witness(h)}
}
