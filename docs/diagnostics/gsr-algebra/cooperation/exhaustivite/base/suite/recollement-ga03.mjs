// B240. E19-09 et E21-04. Coefficients rationnels et tests exacts de B222.
import {calculus} from './calcul-ga02.mjs'
import {ratios} from './reperes-ga01.mjs'
import {compact} from './regions-ga02.mjs'
import {program} from './strates.mjs'
import {natural} from './echelle-ga06.mjs'

// Une ligne [i,j,a] désigne a*x^i*y^j. Les doublons s'additionnent.
export function potential(P,Q){
  const c=calculus(),residual=new Map(),terms=[]
  function add(i,j,x){
    const id=i+','+j
    if(!residual.has(id))residual.set(id,{i,j,values:[]})
    residual.get(id).values.push(x)
  }
  const successor=i=>natural(i+1)
  for(const [i,j,z] of P){
    natural(i);natural(j)
    const a=c.scalar(z)
    if(j)add(i,j-1,c.mul(c.scalar(j),a))
    terms.push([successor(i),j,a,c.scalar(successor(i))])
  }
  for(const [i,j,z] of Q){
    natural(i);natural(j)
    const a=c.scalar(z)
    if(i)add(i-1,j,c.neg(c.mul(c.scalar(i),a)))
    else terms.push([0,successor(j),a,c.scalar(successor(j))])
  }
  const rows=[...residual.values()].map(({i,j,values})=>{
    const v=c.sum(values)
    return [i,j,v,c.cmp(v,c.zero)]
  })
  const r=c.solve()
  const defect=rows.filter(([,,,t])=>r.order.get(t)!=='Equal').map(([i,j,v])=>[i,j,r.value(v)])
  if(defect.length)return {compatible:false,defect}
  const coeff=ratios(terms.map(([,,x,d])=>[r.value(x),r.value(d)]))
  return {compatible:true,terms:terms.map(([i,j],k)=>[i,j,compact(coeff[k])])}
}

const glue=program([[
  'Covered t,Test t j l h,Less l,Less h',
  'Overlap i j,Compare i j l h,Less l,Less h',
  'Break i k,Cut i k q,!Equal q',
  'Conflict i j k,Overlap i j,Difference i j k q,!Equal q'
],[
  'Hole t,Endpoint t,!Covered t',
  'Gap,Hole t','Gap,Ready,!LeftRay','Gap,Ready,!RightRay',
  'Invalid,Break i k','Invalid,Conflict i j k'
],[
  'Cover,Ready,!Gap','Unique,Ready,!Gap,!Invalid'
]])
// Bornes nulles pour les infinis. Un polynôme par morceau entre les coupures.
export function gluing(charts){
  const c=calculus(),pieces=[],Cut=[],Test=[],Compare=[],Difference=[],ends=[]
  const LeftRay=[],RightRay=[],open=c.cmp(c.zero,c.one)
  const less=(x,y)=>x===null||y===null?open:c.cmp(x,y)
  const at=(p,x)=>p.reduceRight((g,a)=>c.add(a,c.mul(x,g)),c.zero)
  const intervals=charts.map(({left,right,cuts=[],polys},i)=>{
    if(polys.length!==cuts.length+1)throw Error('morceaux')
    const l=left===null?null:c.scalar(left),u=right===null?null:c.scalar(right)
    if(l===null)LeftRay.push([])
    else ends.push(l)
    if(u===null)RightRay.push([])
    else ends.push(u)
    const points=[l,...cuts.map(c.scalar),u]
    const fs=polys.map(p=>p.map(c.scalar))
    fs.forEach((p,k)=>{
      const a=points[k],b=points[k+1]
      if(a!==null&&b!==null)c.requireSign(a,['Less'],b)
      if(k)Cut.push([i,k,c.cmp(at(fs[k-1],a),at(p,a))])
      pieces.push({i,k,a,b,p})
    })
    return [l,u]
  })
  ends.forEach((x,t)=>intervals.forEach(([l,u],j)=>Test.push([t,j,less(l,x),less(x,u)])))
  for(const [i,x] of pieces.entries())for(let j=0;j<i;j++){
    const y=pieces[j]
    if(x.i===y.i)continue
    Compare.push([i,j,less(x.a,y.b),less(y.a,x.b)])
    for(let k=0;k<Math.max(x.p.length,y.p.length);k++){
      Difference.push([i,j,k,c.cmp(x.p[k]??c.zero,y.p[k]??c.zero)])
    }
  }
  const r=c.solve()
  const proof=glue({Cut,Test,Compare,Difference,LeftRay,RightRay,Endpoint:ends.map((_,i)=>[i]),
    Ready:[[]],Less:r.tests.Less,Equal:r.tests.Equal})
  return {proof,endpoints:ends.map(r.value),pieces:pieces.map(({i,k})=>[i,k]),
    global:proof('Unique').length?charts:null}
}
