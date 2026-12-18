// B222. Certificats sur des familles de suites. La troncature ne décide pas la limite.
import {calculus} from './calcul-ga02.mjs'
import {ratios} from './reperes-ga01.mjs'
import {natural} from './echelle-ga06.mjs'

// T entier positif, P(T>=n)=((s+1)/(s+n))^p pour n>=1.
export function tail({shift,exponent,terms}){
  if(!natural(exponent)||!natural(terms))throw Error('taille')
  const c=calculus(),s=c.natural(c.scalar(shift)),p=c.scalar(exponent)
  const base=c.power(c.add(s,c.one),exponent),partial=[]
  for(let i=1;i<=terms;i++)partial.push([base,c.power(c.add(s,c.scalar(i)),exponent)])
  const test=c.cmp(p,c.one),r=c.solve(),infinite=r.order.get(test)==='Equal'
  const masses=ratios(partial.map(row=>row.map(r.value)))
  const d=calculus(),sum=d.sum(masses.map(d.scalar))
  if(infinite)return {almostSure:true,mean:'infinite',masses,partial:d.solve().value(sum)}
  const b=calculus(),z=b.natural(b.scalar(shift)),scale=b.scalar(r.value(base))
  const bounds=[1,0].map(j=>[scale,b.mul(b.sub(b.scalar(exponent),b.one),
    b.power(b.add(z,b.scalar(terms+j)),exponent-1))])
  const t=b.solve(),rest=ratios(bounds.map(row=>row.map(t.value)))
  const gates=rest.map(x=>d.add(sum,d.scalar(x))),out=d.solve()
  return {almostSure:true,mean:'finite',masses,partial:out.value(sum),bounds:gates.map(out.value)}
}

// Somme de a*x^(k*n+b). Convention x^0=1, y compris à l'origine.
export function modes({terms,radius,point,n}){
  natural(n)
  const c=calculus(),R=c.requireSign(c.positive(c.scalar(radius)),['Less','Equal'],c.one)
  const x=c.requireSign(c.natural(c.scalar(point)),['Less','Equal'],R)
  const boundary=c.cmp(R,c.one),endpoint=c.cmp(x,c.one)
  const moving=[],fixed=[],peak=[],integrals=[],current=[]
  for(const [a,k,b] of terms){
    natural(k);natural(b)
    const w=c.natural(c.scalar(a)),m=natural(k*n+b)
    const y=c.mul(w,c.power(x,m))
    current.push(y)
    if(!k){fixed.push(y);continue}
    moving.push(w)
    peak.push(c.mul(w,c.power(R,m)))
    integrals.push([c.mul(w,c.power(R,m+1)),c.scalar(m+1)])
  }
  const mass=c.sum(moving),atZero=c.cmp(mass,c.zero)
  const top=c.sum(peak),base=c.sum(fixed),full=c.add(base,mass),sample=c.sum(current)
  const r=c.solve(),sum=ratios(integrals.map(row=>row.map(r.value)))
  const d=calculus(),area=d.sum(sum.map(d.scalar))
  return {pointwise:true,limit:r.value(r.order.get(endpoint)==='Equal'?full:base),
    uniform:r.order.get(boundary)==='Less'||r.order.get(atZero)==='Equal',
    l1:true,value:r.value(sample),supError:r.value(top),integralError:d.solve().value(area)}
}

// Premier succès. Profit tronqué g, sauf sur les n échecs où il vaut g-c*b^n.
export function stopping({failure,base,cost,gain,n}){
  natural(n)
  const c=calculus(),r=c.requireSign(c.natural(c.scalar(failure)),['Less'],c.one)
  const b=c.requireSign(c.scalar(base),['More','Equal'],c.one),k=c.positive(c.scalar(cost)),g=c.scalar(gain)
  const q=c.mul(r,b),test=c.cmp(q,c.one),prob=c.power(r,n)
  const loss=c.sub(g,c.mul(k,c.power(b,n))),gap=c.mul(k,c.power(q,n))
  const rare=c.mul(prob,loss),mean=c.sub(g,gap),critical=c.sub(g,k)
  const t=c.solve(),order=t.order.get(test)
  return {almostSureLimit:t.value(g),exchange:order==='Less',ratio:t.value(q),
    expectedLimit:order==='More'?'-infinity':t.value(order==='Equal'?critical:g),
    probability:t.value(prob),onFailure:t.value(loss),rare:t.value(rare),l1Error:t.value(gap),mean:t.value(mean)}
}
