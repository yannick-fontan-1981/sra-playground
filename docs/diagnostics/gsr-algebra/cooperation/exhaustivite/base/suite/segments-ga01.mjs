// B210. H10 et E11-08. Le support de chaque paramètre est le segment fermé.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {geometry,ratios} from './reperes-ga01.mjs'

const incidence=program([[
  'Opposite x y,Turn x y,Less x,More y',
  'Opposite x y,Turn x y,More x,Less y',
  'Pierce k a b,Cross k a b i j u v,Opposite i j,Opposite u v',
  'On k a,Endpoint k a i j,Equal i,!More j',
  'On k a,Pierce k a b','On k b,Pierce k a b',
  'Touch a b,On k a,On k b',
  'Point a,Norm a q,Equal q'
]])
function intersect(segments,extra=()=>{}){
  names(segments.map(([id])=>id))
  const c=geometry(),{vec,minus,det,dot,cmp,zero}=c
  const Endpoints=[],Endpoint=[],Norm=[],Cross=[],Turn=[],param=new Map()
  const lines=segments.map(([id,layer,p,q])=>{
    if(typeof layer!=='string')throw Error('niveau')
    const a=vec(p),b=vec(q),v=minus(b,a),n=dot(v,v)
    Norm.push([id,cmp(n,zero)])
    Endpoints.push([layer,a],[layer,b])
    return {id,layer,a,b,v,n}
  })
  const put=(k,id,n,d)=>param.set(JSON.stringify([k,id]),[n,d])
  for(const [k,[layer,p]] of Endpoints.entries())for(const s of lines){
    if(layer!==s.layer)continue
    const w=minus(p,s.a)
    Endpoint.push([k,s.id,cmp(det(s.v,w),zero),cmp(dot(w,minus(p,s.b)),zero)])
    put(k,s.id,dot(w,s.v),s.n)
  }
  let count=Endpoints.length
  for(const [i,s] of lines.entries())for(const t of lines.slice(0,i)){
    if(s.layer!==t.layer)continue
    const turn=(a,b)=>{
      const pair=[b.a,b.b].map(p=>cmp(det(a.v,minus(p,a.a)),zero))
      Turn.push(pair);return pair
    }
    const k=count++,w=minus(t.a,s.a),d=det(s.v,t.v)
    Cross.push([k,s.id,t.id,...turn(s,t),...turn(t,s)])
    put(k,s.id,det(w,t.v),d);put(k,t.id,det(w,s.v),d)
  }
  const data=extra(c,lines),r=c.solve()
  const proof=incidence({Norm,Endpoint,Turn,Cross,...r.tests})
  return {proof,r,data,Endpoints,count,param}
}
const sight=program([[
  'Block a,Ray r,Obstacle a,Touch r a',
  'Blocked,Block a',
  'Outside,Distance q,More q',
  'Invalid,Radius q,Less q'
],[
  'Visible,Ray r,!Blocked,!Outside,!Invalid'
]])
export function visibility({from,to,layer,radius,obstacles}){
  const ray='@sight'
  const {proof,r,data}=intersect([[ray,layer,from,to],...obstacles],(c,[s])=>{
    const v=c.scalar(radius)
    return {Radius:[[c.cmp(v,c.zero)]],Distance:[[c.cmp(s.n,c.mul(v,v))]],square:s.n}
  })
  const {More,Less}=r.tests
  const test=sight({Ray:[[ray]],Obstacle:obstacles.map(([a])=>[a]),Touch:proof('Touch'),
    Radius:data.Radius,Distance:data.Distance,More,Less})
  return {proof:test,squared:r.value(data.square)}
}

const topology=program([[
  'Earlier i j,Next i j','Earlier i k,Earlier i j,Next j k',
  'Same i i,On i a',
  'Same i j,Pair a i j q,Equal q','Same j i,Pair a i j q,Equal q',
  'Same i k,Same i j,Same j k',
  'Redundant i,Same i j,Earlier j i',
  'Before a i j,Pair a i j q,Less q','Before a j i,Pair a i j q,More q',
  'Between a i k,Before a i j,Before a j k'
],[
  'Id i j,Same i j,!Redundant j',
  'Vertex l j,On i a,Layer a l,Id i j',
  'Part a x y,Before a i j,!Between a i j,Id i x,Id j y',
  'Edge l x y,Layer a l,Part a x y,Earlier x y',
  'Edge l y x,Layer a l,Part a x y,Earlier y x',
  'Reach x x,Vertex l x',
  'Reach x y,Edge l x y','Reach y x,Edge l x y',
  'Reach x z,Reach x y,Reach y z',
  'Later y,Reach x y,Earlier x y'
],[
  'Root l x,Vertex l x,!Later x'
]])

export function subdivide(segments){
  const {proof,r,Endpoints,count,param}=intersect(segments)
  const On=proof('On'),Layer=segments.map(([a,l])=>[a,l])
  const point=new Set(proof('Point').map(([a])=>a))
  const fractions=On.map(([k,a])=>{
    if(point.has(a))return [['0','1'],['1','1']]
    return param.get(JSON.stringify([k,a])).map(r.value)
  })
  const c=geometry(),Pair=[],ts=ratios(fractions).map(c.scalar)
  const coords=new Map(Endpoints.map(([,p],i)=>[i,p.map(r.value).map(c.scalar)]))
  for(const [i,[k,a]] of On.entries()){
    for(let j=0;j<i;j++)if(On[j][1]===a)Pair.push([a,k,On[j][0],c.cmp(ts[i],ts[j])])
    if(!coords.has(k)){
      const [,,p,q]=segments.find(([s])=>s===a)
      const start=c.vec(p)
      coords.set(k,c.plus(start,c.scale(c.minus(c.vec(q),start),ts[i])))
    }
  }
  const result=c.solve(),graph=topology({Layer,Pair,On,Next:ticks(count-1),...result.tests})
  const vertices=graph('Vertex').map(([l,k])=>[l,k,coords.get(k).map(result.value)])
  const b=geometry()
  const faces=[...new Set(Layer.map(([,l])=>l))].map(l=>{
    const size=key=>graph(key).filter(([h])=>l===h).reduce(n=>b.add(n,b.one),b.zero)
    return [l,b.sub(b.add(size('Edge'),size('Root')),size('Vertex'))]
  })
  const out=b.solve()
  return {graph,vertices,faces:faces.map(([l,g])=>[l,out.value(g)])}
}
