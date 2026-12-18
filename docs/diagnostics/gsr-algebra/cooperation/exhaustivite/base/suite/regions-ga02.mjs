// B228. E11-09 à E11-11. Régions continues, témoins rationnels.
import {calculus} from './calcul-ga02.mjs'
import {dimensions} from './equations-ga01.mjs'
import {subsets,pick} from './retraits-plans.mjs'
import {program} from './strates.mjs'
import {interrupted} from './logique-gi01.mjs'

const masks=program([[pick,'Use h,In h x,Case h']])
// Réduire les facteurs deux communs en retirant les mêmes bits de poids faible.
export function compact([n,d]){
  while(n.length>1&&n.endsWith('0')&&d.endsWith('0')){n=n.slice(0,-1);d=d.slice(0,-1)}
  return [n,n==='0'?'1':d]
}
// Projection orthogonale sur l'espace affine du support sélectionné.
function project(points,target,support){
  const c=calculus(),n=target.length,x=c.vec(target,n)
  const [u,...rest]=support.map(i=>c.vec(points[i],n))
  if(!rest.length)return [['1','1']]
  const v=rest.map(y=>c.minus(y,u)),delta=c.minus(x,u)
  const A=v.map(a=>v.map(b=>c.dot(a,b))),b=v.map(a=>c.dot(a,delta)),r=c.solve()
  const fit=dimensions({inputs:A.map((col,i)=>[String(i),col.map(r.value)]),target:b.map(r.value)})
  if(fit.status!=='unique')return null
  const d=calculus(),z=fit.particular.map(d.scalar),w=[d.sub(d.one,d.sum(z)),...z]
  const tests=w.map(t=>d.cmp(t,d.zero)),out=d.solve()
  if(tests.some(q=>out.order.get(q)==='Less'))return null
  return w.map(out.value).map(compact)
}
export function hull({points,target},budget=4096){
  const n=target.length
  if(!points.length||!n||points.some(p=>p.length!==n))throw Error('dimension')
  const words=subsets(points.map((_,i)=>i),budget)
  if(!words)return interrupted
  const proof=masks(words)
  for(const [h] of proof('Use')){
    const support=proof('In').filter(([k])=>h===k).map(([,i])=>i)
    if(support.length>n+1)continue
    const weights=project(points,target,support)
    if(!weights)continue
    const c=calculus(),v=points.map(row=>c.vec(row,n)),x=c.vec(target,n)
    const p=x.map((_,j)=>c.sum(support.map((i,k)=>c.mul(c.scalar(weights[k]),v[i][j]))))
    const normal=c.minus(x,p),bound=c.dot(normal,p),margin=c.dot(normal,normal)
    const test=c.cmp(margin,c.zero),check=v.map(y=>c.cmp(c.dot(normal,y),bound)),r=c.solve()
    if(check.some(q=>r.order.get(q)==='More'))continue
    const witness={support,weights,projection:p.map(r.value)}
    if(r.order.get(test)==='Equal')return {status:'inside',...witness}
    return {status:'outside',...witness,normal:normal.map(r.value),bound:r.value(bound),gap:r.value(margin)}
  }
  throw Error('projection absente')
}

const locate=program([[
  'Far i,Side i j q,More q','Far j,Side i j q,Less q'
],[
  'Nearest i,Site i,!Far i',
  'Tie i j,Side i j q,Equal q,Nearest i,Nearest j'
]])
// Pour i<j, normal.x <= bound du côté de i, >= du côté de j.
export function voronoi(sites){
  const n=sites[0]?.length
  if(!n)throw Error('sites')
  const c=calculus(),v=sites.map(row=>c.vec(row,n)),rows=[]
  for(const [i,x] of v.entries())for(let j=i+1;j<v.length;j++){
    const y=v[j],normal=c.scale(c.minus(y,x),c.scalar(2))
    rows.push([i,j,normal,c.sub(c.dot(y,y),c.dot(x,x))])
  }
  const r=c.solve()
  const walls=rows.map(([i,j,a,b])=>({i,j,normal:a.map(r.value),bound:r.value(b)}))
  const cells=sites.map((_,k)=>walls.flatMap(({i,j},w)=>i===k?[[w,'<=']]:j===k?[[w,'>=']]:[]))
  function query(point){
    const d=calculus(),x=d.vec(point,n)
    const Side=walls.map(({i,j,normal,bound})=>[i,j,d.cmp(d.dot(normal.map(d.scalar),x),d.scalar(bound))])
    return locate({Site:sites.map((_,i)=>[i]),Side,...d.solve().tests})
  }
  return {walls,cells,query}
}

// Une pose donne la hauteur du centre et un vecteur directeur non nul.
// La coordonnée le long de la bande est libre.
export function strip({length,width,from,to,directed=true}){
  const c=calculus(),L=c.positive(c.scalar(length)),W=c.positive(c.scalar(width))
  const short=c.cmp(L,W),orientations=[],poses=[]
  const square=x=>c.mul(x,x)
  for(const {height,direction} of [from,to]){
    const h=c.scalar(height),v=c.vec(direction),norm=c.positive(c.dot(v,v))
    const rise=square(c.mul(L,v[1]))
    orientations.push(c.cmp(v[0],c.zero))
    poses.push([h,c.sub(W,h)].flatMap(t=>[c.cmp(t,c.zero),
      c.cmp(c.mul(norm,square(c.add(t,t))),rise)]))
  }
  const L2=square(L),W2=square(W),r=c.solve()
  const legal=poses.map(qs=>qs.every(q=>r.order.get(q)!=='Less'))
  const fullTurn=r.order.get(short)!=='More'
  const same=r.order.get(orientations[0])===r.order.get(orientations[1])
  return {legal,fullTurn,connected:legal.every(Boolean)&&(!directed||fullTurn||same),
    lengthsSquared:[r.value(L2),r.value(W2)]}
}
