import {geometry} from './reperes-ga01.mjs'
import {quantities} from './unites-ga01.mjs'
import {program} from './strates.mjs'
import {names} from './archive.mjs'

const intervals=program([[
  'Reversed i,Bounds i q,More q',
  'Pair i j,Order i j q,Less q',
  'Rise i j,Pair i j,Delta i j a b e,More a',
  'Fall i j,Pair i j,Delta i j a b e,Less b',
  'Flat i j,Pair i j,Delta i j a b e,Equal a,Equal b',
  'Exact i j,Pair i j,Delta i j a b e,Equal e',
  'Mixed k,Rise i j,Fall u v,Context i k,Context u k'
],[
  'Ambiguous i j,Pair i j,!Rise i j,!Fall i j,!Flat i j'
]])
export function variations({observations,unit,...spec}){
  names(observations.map(([id])=>id))
  const queries=observations.flatMap(([,,,lo,hi])=>[lo,hi].map(x=>[[unit,'+','0','1'],x]))
  const conversion=quantities({...spec,queries})
  if(conversion.results.length!==queries.length)return {status:'unavailable',conversion}
  const c=geometry(),values=new Map(),Order=[],Delta=[],Bounds=[],Context=[]
  const trim=x=>x.replace(/^0+(?=.)/,'')
  for(const {id,sum} of conversion.results){
    const [p,m,d]=sum.map(trim)
    values.set(id,c.sub(c.scalar([p,d]),c.scalar([m,d])))
  }
  const data=observations.map(([id,k,x],i)=>{
    const lo=values.get(2*i),hi=values.get(2*i+1)
    Bounds.push([id,c.cmp(lo,hi)]);Context.push([id,k])
    return {id,k,x:c.scalar(x),lo,hi}
  })
  const gates=new Map()
  for(const a of data)for(const b of data)if(a.k===b.k&&a!==b){
    const l=c.sub(b.lo,a.hi),h=c.sub(b.hi,a.lo)
    Order.push([a.id,b.id,c.cmp(a.x,b.x)])
    Delta.push([a.id,b.id,c.cmp(l,c.zero),c.cmp(h,c.zero),c.cmp(l,h)])
    gates.set(JSON.stringify([a.id,b.id]),[l,h])
  }
  const r=c.solve(),proof=intervals({...r.tests,Bounds,Context,Order,Delta})
  if(proof('Reversed').length)throw Error('intervalle inversé')
  const ranges=proof('Pair').map(ids=>[...ids,...gates.get(JSON.stringify(ids)).map(r.value)])
  return {status:'complete',conversion,proof,ranges}
}
