import {program} from './strates.mjs'
import {names,name} from './archive.mjs'
import {consequences} from './regles-gi02.mjs'
import {training} from './sources-gi05.mjs'

// B141. Une tête libre de largeur n expose le produit, sans boucle hôte sur les affectations.
export function tuples(domain,n,budget){
  if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(budget)||budget<1)throw Error('borne invalide')
  const head=['Tuple',...Array.from({length:n},(_,i)=>({var:String(i)}))]
  const r=consequences({domain,rules:[{head}]},{positive:true,budget:budget-1})
  if(r.status!=='complete')return null
  return {Row:r.proof('Answer').map(([,q])=>[q]),Digit:r.proof('Value').map(([,q,i,v])=>[q,i,v])}
}
const admitted=program([['Use i,Support i x']])
export function library(view,{target,families=[],withdraw=[],context=[]}){
  if(!name(target))throw Error('univers cible requis')
  const {Support}=training(view,{games:[target],families,withdraw,context})
  const records=new Map(view.visible.map(e=>[e.id,e]))
  return admitted({Support})('Use').map(([id])=>{
    const {skill,sample}=records.get(id)
    return {id,skill,sample}
  })
}

const project=program([[
  'Map m q r x,At m i r,Value m q i x',
  'Self r r,At m i r',
  'Bind m q kind l x y,Pattern m kind l r s,Map m q r x,Map m q s y',
  'Changed u a v l x y,Edge u a v,Holds v l x y,!Holds u l x y',
  'Removed u a v l x y,Edge u a v,Holds u l x y,!Holds v l x y'
],[
  'Bad m q,Map m q r x,Map m q s x,!Self r s',
  'Bad m q,Bind m q k l x y,Static k,!Link l x y',
  'Missing m q u,Bind m q k l x y,Pre k,Vertex u,!Holds u l x y',
  'Miss m q u a,Bind m q k l x y,Add k,Edge u a v,!Changed u a v l x y',
  'Miss m q u a,Bind m q k l x y,Drop k,Edge u a v,!Removed u a v l x y',
  'Miss m q u a,Bind m q k l x y,Post k,Edge u a v,!Holds v l x y'
],[
  'Aligned m q,Assignment m q,!Bad m q',
  'Role m q r x,Aligned m q,Map m q r x',
  'Projected m q k l x y,Aligned m q,Bind m q k l x y',
  'Ports m q f x y,Aligned m q,Recipe m f r s,Map m q r x,Map m q s y',
  'Local m q u a,Aligned m q,Edge u a v,!Missing m q u,!Miss m q u a'
]])
export function align(records,{objects,links,holds},graph,budget){
  const At=[],Assignment=[],Value=[],Recipe=[],Pattern=[]
  names(objects)
  const product=new Map()
  for(const {id,skill} of records){
    if(!skill)continue
    const {roles,kind,input,output}=skill
    names(roles)
    if(!name(kind)||!roles.includes(input)||!roles.includes(output)||
      !['add','drop','post'].some(k=>skill[k]?.length))throw Error('fonction incomplète')
    roles.forEach((r,i)=>At.push([id,i+1,r]))
    Recipe.push([id,kind,input,output])
    for(const k of ['links','pre','add','drop','post'])for(const [l,x,y] of skill[k]??[]){
      if(!name(l)||!roles.includes(x)||!roles.includes(y))throw Error('motif invalide')
      Pattern.push([id,k,l,x,y])
    }
    if(!product.has(roles.length))product.set(roles.length,tuples(objects,roles.length,budget))
    const p=product.get(roles.length)
    if(!p)return null
    for(const [q] of p.Row)Assignment.push([id,q])
    for(const row of p.Digit)Value.push([id,...row])
  }
  return project({At,Assignment,Value,Recipe,Pattern,Link:links,Holds:holds,
    Edge:graph('Edge'),Vertex:graph('Vertex'),Static:[['links']],Pre:[['pre']],
    Add:[['add']],Drop:[['drop']],Post:[['post']]})
}
