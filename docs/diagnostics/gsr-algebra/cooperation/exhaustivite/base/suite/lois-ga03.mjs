// B240. E21-05, E12-09 et E19-05. Les signes et les quotients utilisent B147.
import {calculus} from './calcul-ga02.mjs'
import {outward} from './rationnels-ga02.mjs'
import {ratios} from './reperes-ga01.mjs'
import {compact} from './regions-ga02.mjs'
import {natural} from './echelle-ga06.mjs'

const divide=(n,d)=>compact(ratios([[n,d]])[0])
function integral(q){
  const [down,up]=outward(q,'1'),c=calculus()
  const test=c.cmp(c.scalar(down),c.scalar(up))
  return c.solve().order.get(test)==='Equal'
}
// kZ est inclus dans mZ ssi k/m est entier. Tester aussi l'inclusion inverse.
export function exactSequence(k,m){
  if(!Number.isSafeInteger(k)||!natural(m))throw Error('entiers')
  const c=calculus(),a=c.scalar(k),b=c.scalar(m),sign=c.cmp(a,c.zero),r=c.solve()
  const image=r.value(a),kernel=r.value(b),forward=divide(image,kernel)
  const backward=r.order.get(sign)==='Equal'?null:divide(kernel,image)
  const complex=integral(forward),ontoKernel=backward!==null&&integral(backward)
  return {image,kernel,forward,backward,complex,ontoKernel,exact:complex&&ontoKernel,
    outsideKernel:complex?null:image,outsideImage:ontoKernel?null:kernel}
}

// x'=c x^(p/q), sur la demi-droite positive, avec x(0)=0.
export function departure({coefficient,p,q,wait=0}){
  if(!natural(p)||!natural(q))throw Error('exposant')
  const c=calculus(),a=c.scalar(coefficient),P=c.scalar(p),Q=c.scalar(q),t=c.natural(c.scalar(wait))
  const delta=c.sub(Q,P),s=c.cmp(a,c.zero),d=c.cmp(delta,c.zero),rate=c.mul(a,delta)
  const r=c.solve(),sign=r.order.get(s),order=r.order.get(d)
  if(sign!=='More'||order!=='More')return {unique:true,zero:true,reason:sign!=='More'?'nonincreasing':'lipschitz'}
  return {unique:false,zero:true,branch:{wait:r.value(t),scale:divide(r.value(rate),r.value(Q)),
    exponent:divide(r.value(Q),r.value(delta))}}
}

// Métrique du²+r(u)²dv² au voisinage de u=0.
// Pour un profil harmonique r=A cos(wu)+B sin(wu), A>0.
export function unfold({polynomial,harmonic}){
  if((polynomial===undefined)===(harmonic===undefined))throw Error('profil')
  const c=calculus()
  if(harmonic!==undefined){
    const [a,b,w]=c.vec(harmonic,3)
    c.positive(a)
    const K=c.mul(w,w),test=c.cmp(K,c.zero),r=c.solve()
    return {curvature:r.value(K),profile:[a,b,w].map(r.value),
      chart:r.order.get(test)==='Equal'?{kind:'linear',scale:r.value(a)}:null}
  }
  if(!polynomial.length)throw Error('profil vide')
  const v=polynomial.map(c.scalar),b=v[0],a=v[1]??c.zero
  c.positive(b)
  const second=v.slice(2).map((g,i)=>c.mul(g,c.mul(c.scalar(i+2),c.scalar(i+1))))
  const coeff=second.map(g=>c.cmp(g,c.zero)),s=c.cmp(a,c.zero),r=c.solve()
  const obstruction=coeff.findIndex(t=>r.order.get(t)!=='Equal')
  if(obstruction!==-1)return {chart:null,obstruction,second:second.map(r.value),profile:v.map(r.value)}
  if(r.order.get(s)==='Equal')return {chart:{kind:'linear',scale:r.value(b)}}
  return {chart:{kind:'polar',shift:divide(r.value(b),r.value(a)),angleScale:r.value(a)}}
}
