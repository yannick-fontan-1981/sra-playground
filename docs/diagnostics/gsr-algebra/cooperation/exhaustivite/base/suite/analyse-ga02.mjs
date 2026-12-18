// E12-07, E12-08, E12-15.
import {program} from './strates.mjs'
import {calculus} from './calcul-ga02.mjs'
import {evaluate,derivative} from './sturm-ga02.mjs'
import {dimensions} from './equations-ga01.mjs'
import {minimize} from './contraintes-ga01.mjs'
import {ratios} from './reperes-ga01.mjs'

const germ=program([[
  'Prior s i,Term s j q,Before j i,!Equal q',
  'Jump s,Term s z q,Zero z,!Equal q','Broken,Jump s'
],[
  'Down s,Term s i q,Less q,!Prior s i',
  'Up s,Term s i q,More q,!Prior s i',
  'Decrease,Down s','Increase,Up s',
  'Continuous,Ready,!Broken',
  'Differentiable,Continuous,Slopes q,Equal q'
],[
  'Minimum,Ready,!Decrease','Maximum,Ready,!Increase',
  'StrictMin,Up s,Up t,Sides s t','StrictMax,Down s,Down t,Sides s t'
]])
// Les deux polynômes sont écrits en h=x-x0, même du côté gauche.
export function local({left,right,value}){
  const c=calculus(),Term=[],Before=[],point=c.scalar(value)
  const slopes=[left,right].map((v,s)=>{
    if(!v.length)throw Error('germe')
    v.forEach((a,i)=>{
      const g=c.scalar(a)
      const delta=!i?c.sub(g,point):!s&&i%2?c.neg(g):g
      Term.push([s,i,c.cmp(delta,c.zero)])
    })
    return c.scalar(v[1]??0)
  })
  for(let i=0;i<Math.max(left.length,right.length);i++)for(let j=0;j<i;j++)Before.push([j,i])
  const Slopes=[[c.cmp(...slopes)]],r=c.solve()
  const proof=germ({Term,Before,Slopes,Zero:[[0]],Sides:[[0,1]],Ready:[[]],...r.tests})
  const jump=new Set(proof('Jump').flat())
  return {proof,slopes:slopes.map((x,i)=>jump.has(i)?null:r.value(x)),
    derivative:proof('Differentiable').length?r.value(slopes[0]):null}
}

export function quadrature({poly,nodes}){
  if(nodes.length<2)throw Error('partition')
  const c=calculus(),x=nodes.map(c.scalar),start=x[0],end=x.at(-1)
  const h=x.slice(1).map((t,i)=>c.positive(c.sub(t,x[i])))
  const y=x.map(t=>evaluate(c,poly,t)),half=c.input(['1','10'])
  const approx=c.mul(half,c.sum(h.map((g,i)=>c.mul(g,c.add(y[i],y[i+1])))))
  const primitive=t=>c.sum(poly.map((a,i)=>c.mul(c.mul(c.scalar(a),c.power(t,i+1)),
    c.input([(i+1).toString(2),'1'],true))))
  const exact=c.sub(primitive(end),primitive(start)),error=c.sub(approx,exact)
  const radius=c.cmp(c.neg(start),end),r=c.solve()
  const R=r.value(r.order.get(radius)==='More'?c.neg(start):end)
  const second=derivative(derivative(poly)),d=calculus()
  const coefficients=second.map(d.scalar),tests=coefficients.map(x=>d.cmp(x,d.zero))
  const signs=d.solve().order
  const M=coefficients.reduceRight((a,x,i)=>d.add(d.mul(a,d.scalar(R)),signs.get(tests[i])==='Less'?d.neg(x):x),d.zero)
  const cubes=d.sum(h.map(g=>d.power(d.scalar(r.value(g)),3)))
  const bound=d.mul(d.input(['1','1100']),d.mul(M,cubes)),out=d.solve()
  return {trapezoids:r.value(approx),exact:r.value(exact),error:r.value(error),
    curvature:out.value(M),bound:out.value(bound)}
}

function magnitudes(row){
  const c=calculus(),gates=row.map(c.scalar),tests=gates.map(g=>c.cmp(g,c.zero)),r=c.solve()
  return gates.map((g,i)=>r.value(r.order.get(tests[i])==='Less'?c.neg(g):g))
}
function maximum(row){
  const c=calculus(),p=minimize(c,row.map((x,i)=>[i,c.neg(c.scalar(x))])).proof
  return row[p('Optimal')[0][0]]
}
function norm(matrix){
  const c=calculus(),sums=matrix.map(row=>c.sum(magnitudes(row).map(c.scalar))),r=c.solve()
  return maximum(sums.map(r.value))
}
export function sensitivity({matrix,rhs,delta}){
  const n=matrix.length
  if(!n||rhs.length!==n||delta.length!==n||matrix.some(v=>v.length!==n))throw Error('dimension')
  const inputs=matrix.map((_,i)=>[String(i),matrix.map(row=>row[i])])
  const columns=[]
  for(let j=0;j<n;j++){
    const fit=dimensions({inputs,target:matrix.map((_,i)=>i===j?1:0)})
    if(fit.status!=='unique')return {status:'singular',certificate:fit}
    columns.push(fit.particular)
  }
  const inverse=matrix.map((_,j)=>columns.map(v=>v[j]))
  const c=calculus(),A=norm(matrix),gain=norm(inverse)
  const condition=c.mul(c.scalar(A),c.scalar(gain))
  const solve=v=>inverse.map(row=>c.dot(row.map(c.scalar),v.map(c.scalar)))
  const baseline=solve(rhs),shift=solve(delta),r=c.solve()
  const size=maximum(magnitudes(delta)),gap=maximum(magnitudes(shift.map(r.value)))
  const d=calculus(),q=d.cmp(d.scalar(size),d.zero)
  const observed=d.solve().order.get(q)==='Equal'?null:ratios([[gap,size]])[0]
  return {status:'unique',inverse,gain,condition:r.value(condition),observed,
    baseline:baseline.map(r.value),shift:shift.map(r.value)}
}
