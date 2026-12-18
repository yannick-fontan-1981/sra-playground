// B225. E16-07 et E20-10.
import {modes} from './limites-ga02.mjs'
import {calculus} from './calcul-ga02.mjs'
import {natural} from './echelle-ga06.mjs'
import {zero,one} from './rationnels-ga02.mjs'
import {ratios} from './reperes-ga01.mjs'

// Sur [0,1], partie de B222 plus une pointe a*n^p sur ]0,n^(-q)].
export function exchange({terms=[],amplitude,p,q,n}){
  if(!natural(q)||!natural(n)||!Number.isSafeInteger(p))throw Error('indices')
  const regular=modes({terms,radius:1,point:0,n})
  const c=calculus(),a=c.natural(c.scalar(amplitude)),index=c.scalar(n)
  const sign=c.cmp(a,c.zero),height=c.cmp(c.scalar(p),c.zero),gap=c.cmp(c.scalar(p),c.scalar(q))
  const width=c.power(index,q),factor=c.power(index,Math.abs(p))
  const numerator=p<0?a:c.mul(a,factor),denominator=p<0?factor:c.one
  const areaDen=c.mul(denominator,width),r=c.solve()
  const [peak,mass]=ratios([[numerator,denominator],[numerator,areaDen]].map(pair=>pair.map(r.value)))
  const off=r.order.get(sign)==='Equal'
  const uniform=regular.uniform&&(off||r.order.get(height)==='Less')
  const d=calculus(),bound=d.add(d.scalar(peak),d.scalar(regular.supError))
  const error=d.add(d.scalar(mass),d.scalar(regular.integralError)),out=d.solve()
  const limitGap=off||r.order.get(gap)==='Less'?zero:r.order.get(gap)==='Equal'?r.value(a):'infinite'
  return {uniform,exchange:off||r.order.get(gap)==='Less',limitGap,
    mass,error:out.value(error),uniformBound:out.value(bound)}
}

// Points de quadrature (1-theta)X_i + theta X_{i+1}.
// Le correctif s'ajoute à X_T²-X_0² pour obtenir deux fois l'intégrale.
export function variation({times,variance,slope,theta,tolerance,sample}){
  if(times.length<2||sample&&sample.length!==times.length)throw Error('partition')
  const c=calculus(),t=times.map(c.scalar),v=c.natural(c.scalar(variance)),M=c.natural(c.scalar(slope))
  const u=c.requireSign(c.natural(c.scalar(theta)),['Less','Equal'],c.one)
  const e=c.positive(c.scalar(tolerance)),epsilon2=c.mul(e,e)
  const h=t.slice(1).map((x,i)=>c.positive(c.sub(x,t[i])))
  const squares=xs=>c.sum(xs.map(x=>c.mul(x,x)))
  const length=c.sub(t.at(-1),t[0]),S=squares(h),two=c.scalar(2)
  const expected=c.mul(v,length),dispersion=c.mul(two,c.mul(c.mul(v,v),S))
  const smoothBound=c.mul(c.mul(M,M),S),coefficient=c.sub(c.mul(two,u),c.one)
  const correction=c.mul(coefficient,expected)
  const gates={expected,dispersion,smoothBound,correction}
  if(sample){
    const x=sample.map(c.scalar),dx=x.slice(1).map((a,i)=>c.sub(a,x[i]))
    gates.observed=squares(dx)
    gates.twiceSum=c.mul(two,c.sum(dx.map((g,i)=>c.mul(c.add(x[i],c.mul(u,g)),g))))
    gates.endpoints=c.sub(c.mul(x.at(-1),x.at(-1)),c.mul(x[0],x[0]))
  }
  const q=c.cmp(dispersion,epsilon2),r=c.solve()
  const probabilityBound=r.order.get(q)==='More'?one:ratios([[r.value(dispersion),r.value(epsilon2)]])[0]
  return {...Object.fromEntries(Object.entries(gates).map(([k,g])=>[k,r.value(g)])),
    brownianLimit:r.value(expected),smoothLimit:zero,probabilityBound}
}
