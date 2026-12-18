// B228. E19-01 et E19-02. Les angles et l'aire sont exprimés en multiples de pi.
import {calculus} from './calcul-ga02.mjs'
import {ratios} from './reperes-ga01.mjs'
import {compact} from './regions-ga02.mjs'

export function triangle({angles,curvature}){
  if(angles.length!==3)throw Error('triangle')
  const c=calculus(),a=angles.map(x=>c.requireSign(c.positive(c.scalar(x)),['Less'],c.one))
  const k=c.scalar(curvature),e=c.sub(c.sum(a),c.one)
  const type=c.cmp(e,c.zero),model=c.cmp(k,c.zero)
  // Inégalités triangulaires strictes sur les côtés du triangle polaire.
  const polar=a.map(x=>c.cmp(e,c.add(x,x)))
  const r=c.solve(),sign=r.order.get(type)
  const possible=sign!=='More'||polar.every(q=>r.order.get(q)==='Less')
  const compatible=possible&&r.order.get(model)===sign
  const excess=r.value(e),area=compatible&&sign!=='Equal'?ratios([[excess,r.value(k)]])[0]:null
  return {excess,possible,compatible,area}
}

// Carte de Klein en coordonnées homogènes. On évite de multiplier les
// dénominateurs à chaque nouvelle comparaison d'une même coordonnée.
function klein(point){
  const t=calculus(),v=t.vec(point),raw=t.solve()
  const [[x,d],[y,e]]=v.map(raw.value)
  const c=calculus(),u=c.scalar([x,'1']),w=c.scalar([y,'1'])
  const D=c.scalar([d,'1']),E=c.scalar([e,'1'])
  const [a,b,z]=d===e?[u,w,D]:[c.mul(u,E),c.mul(w,D),c.mul(D,E)]
  const norm=c.dot([a,b],[a,b]),square=c.mul(z,z)
  c.requireSign(norm,['Less'],square)
  const gates=[a,b].map(g=>c.mul(c.add(g,g),z)).concat([c.add(square,norm)])
  const r=c.solve()
  return gates.map(r.value)
}
// P,Q dans le disque de Klein. La droite est A*x+B*y=h.
export function geodesic(a,b){
  const p=klein(a),q=klein(b),c=calculus()
  const [x,y,z]=p.map(c.scalar),[X,Y,Z]=q.map(c.scalar)
  const A=c.det([y,z],[Y,Z]),B=c.det([z,x],[Z,X]),h=c.det([y,x],[Y,X])
  const normal=[A,B],same=c.cmp(c.dot(normal,normal),c.zero),diameter=c.cmp(h,c.zero)
  const circle=c.sub(c.dot(normal,normal),c.mul(h,h)),squared=c.mul(h,h)
  const r=c.solve(),line=[A,B,h].map(r.value)
  function contains(point){
    const t=klein(point),d=calculus(),[i,j,k]=t.map(d.scalar)
    const [u,v,w]=line.map(d.scalar)
    const side=d.cmp(d.dot([u,v],[i,j]),d.mul(w,k))
    const bounds=[i,j].map((coord,l)=>[p,q].map(end=>
      d.cmp(d.mul(coord,d.scalar(end[2])),d.mul(k,d.scalar(end[l])))))
    const {order}=d.solve()
    return order.get(side)==='Equal'&&bounds.every(([a,b])=>
      order.get(a)==='Equal'||order.get(b)==='Equal'||order.get(a)!==order.get(b))
  }
  if(r.order.get(same)==='Equal')return {kind:'point',a,contains}
  if(r.order.get(diameter)==='Equal')return {kind:'diameter',normal:normal.map(r.value),contains}
  const [cx,cy,radiusSquared]=ratios([[A,h],[B,h],[circle,squared]]
    .map(row=>row.map(r.value))).map(compact)
  return {kind:'arc',center:[cx,cy],radiusSquared,contains}
}
