// B228. E19-07 et E19-08.
import {calculus} from './calcul-ga02.mjs'
import {natural} from './echelle-ga06.mjs'
import {completeRoot} from './completion-ga02.mjs'
import {compact} from './regions-ga02.mjs'
import {one,zero} from './rationnels-ga02.mjs'

// F(z) = a*z^n+b ou a*conj(z)^n+b. L'anneau fermé exclut l'origine.
export function covering({inner,outer,degree,scale=[1,0],offset=[0,0],conjugate=false}){
  if(!natural(degree)||typeof conjugate!=='boolean')throw Error('puissance')
  const c=calculus(),a=c.vec(scale),b=c.vec(offset),r=c.positive(c.scalar(inner))
  c.requireSign(c.scalar(outer),['More'],r)
  const amplitude=c.positive(c.dot(a,a)),n=c.scalar(degree)
  const coefficient=c.mul(amplitude,c.mul(n,n)),single=c.cmp(n,c.one)
  const common=c.plus(b,c.scale(a,c.power(r,degree)))
  const signed=conjugate?c.neg(coefficient):coefficient,t=c.solve()
  const injective=t.order.get(single)==='Equal'
  const collision=injective?null:{radius:t.value(r),turns:[zero,[one[0],t.value(n)[0]]],
    image:common.map(t.value)}
  return {injective,sheets:degree,orientation:conjugate?-1:1,collision,
    determinant:{factor:t.value(signed),squaredRadiusPower:degree-1}}
}

// Une expression affine d'une racine est représentée par (base + sign*sqrt(radical))/den.
function radical(base,sign,radicand,den,root){
  if(!root.rational)return {base,sign,radicand,den}
  const c=calculus(),x=c.scalar(root.value)
  const v=c.mul(c.add(c.scalar(base),sign===1?x:c.neg(x)),c.input(den,true))
  return compact(c.solve().value(v))
}
function stretch(square){
  if(!Array.isArray(square))return {sqrt:square}
  const r=completeRoot(square,0)
  return r.rational?compact(r.value):{sqrt:square}
}
export function principal(matrix){
  if(matrix.length!==2)throw Error('matrice')
  const c=calculus(),[[x,y],[z,w]]=matrix.map(row=>c.vec(row))
  const u=[x,z],v=[y,w],a=c.dot(u,u),b=c.dot(u,v),d=c.dot(v,v)
  const trace=c.add(a,d),diff=c.sub(d,a),twice=c.add(b,b)
  const discriminant=c.add(c.mul(diff,diff),c.mul(twice,twice))
  const equal=c.cmp(discriminant,c.zero),axis=c.cmp(b,c.zero),order=c.cmp(a,d)
  const out=c.solve(),val=g=>compact(out.value(g)),tensor=[[val(a),val(b)],[val(b),val(d)]]
  if(out.order.get(equal)==='Equal'){
    return {tensor,isotropic:true,square:val(a),factor:stretch(val(a)),directions:'all'}
  }
  const delta=val(discriminant),root=completeRoot(delta,0)
  const axes=[[one,zero],[zero,one]]
  if(out.order.get(order)==='Less')axes.reverse()
  const modes=[1,-1].map((s,i)=>{
    const square=radical(val(trace),s,delta,['10','1'],root)
    const direction=out.order.get(axis)==='Equal'?axes[i]:
      [val(twice),radical(val(diff),s,delta,one,root)]
    return {square,factor:stretch(square),direction}
  })
  return {tensor,isotropic:false,modes}
}
