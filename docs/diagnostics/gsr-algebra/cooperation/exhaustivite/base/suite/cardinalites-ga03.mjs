// B243. Les sortes portent leurs noms globaux. Les symboles de fonction sont privés.
import {program} from './strates.mjs'
import {calculus} from './calcul-ga02.mjs'
import {natural} from './echelle-ga06.mjs'
import {names} from './archive.mjs'

const decide=program([[
  'Infinite s i,Injection s i','Infinite s i,Unbounded s i',
  'NeedsInfinity s,Infinite s i',
  'Dominated i,Compare i j q,Less q',
  'Clash s i j,Limit s i j q,More q',
  'Clash s i j,Infinite s i,Upper s j',
  'Blocked s,Clash s i j','Conflict,Blocked s'
],[
  'Finite s i,Lower s i,!Dominated i,!NeedsInfinity s,!Conflict',
  'Naturals s,NeedsInfinity s,!Conflict',
  'Possible,Ready,!Conflict'
]])
function combine(sorts,conditions,last){
  const c=calculus(),values=[],sources=[],Lower=[],Upper=[],Injection=[],Unbounded=[]
  function add(s,x,source,into){
    const i=values.length
    values.push(x);sources.push(source);into.push([s,i])
  }
  for(const s of sorts)add(s,c.one,{sort:s,kind:'nonempty'},Lower)
  for(const row of conditions){
    const {sort:s,kind}=row
    if(!sorts.includes(s))throw Error('sorte')
    switch(kind){
      case 'min':case 'max':case 'exact':{
        const v=c.scalar(natural(row.size))
        if(kind!=='max')add(s,v,row,Lower)
        if(kind!=='min')add(s,v,row,Upper)
        break
      }
      case 'escape':add(s,null,row,Injection);break
      case 'family':{
        const a=c.positive(c.scalar(natural(row.first))),d=c.positive(c.scalar(natural(row.step)))
        if(last===null)add(s,null,row,Unbounded)
        else add(s,c.add(a,c.mul(c.scalar(last),d)),row,Lower)
        break
      }
      default:throw Error('contrainte')
    }
  }
  const Compare=[],Limit=[]
  for(const [s,i] of Lower){
    for(const [t,j] of Lower)if(s===t)Compare.push([i,j,c.cmp(values[i],values[j])])
    for(const [t,j] of Upper)if(s===t)Limit.push([s,i,j,c.cmp(values[i],values[j])])
  }
  const r=c.solve(),{Less,More}=r.tests
  const proof=decide({Lower,Upper,Injection,Unbounded,Compare,Limit,Less,More,Ready:[[]]})
  return {proof,sources,bounds:values.map(x=>x===null?null:r.value(x))}
}
// last=k demande les instances 0..k de chaque famille. null désigne leur réunion.
export function spectra({sorts,modules,last=null}){
  names(sorts);names(modules.map(m=>m.id))
  if(last!==null)natural(last)
  const groups=modules.map(({id,conditions})=>conditions.map(row=>({...row,module:id})))
  return {joint:combine(sorts,groups.flat(),last),separate:groups.map(g=>combine(sorts,g,last))}
}

const inspect=program([[
  'Hit y,Map x y','Same x x,Node x'
],[
  'Collision a b,Map a v,Map b v,!Same a b'
],[
  'Omitted y,Node y,!Hit y','Duplicate,Collision a b'
],[
  'Injective,Ready,!Duplicate','Proper,Omitted y,!Duplicate'
]])
export function endomorphism(domain,images){
  const Node=names(domain)
  if(!domain.length||images.length!==domain.length||!Array.from(images).every(y=>domain.includes(y)))throw Error('fonction totale')
  return inspect({Node,Map:domain.map((x,i)=>[x,images[i]]),Ready:[[]]})
}
// Le constructeur de modèle infini interprète chaque injection propre par le successeur.
const successor=program([['Image +i,Argument i']],{successor:true})
export function successorAt(i){
  natural(i)
  const p=successor({Argument:[[i]]},Number.MAX_SAFE_INTEGER)
  return p.interrupted?{status:'interrupted'}:{status:'complete',image:p('Image')[0][0]}
}
