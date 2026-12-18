import assert from 'node:assert/strict'
import {basins,fold,section} from './phases-ga02.mjs'
import {seq,rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'

let fields=0,folds=0,returns=0
for(const factor of [-1,1])for(const mask of seq(8)){
  const roots=[-1,0,1].map((x,i)=>[x,1+(mask>>i&1)])
  const f=x=>roots.reduce((a,[u,p])=>a*(x-u)**p,factor)
  const {proof}=basins({factor,roots,interval:[-2,2]})
  const signs=[-2,-0.5,0.5,2].map(x=>Math.sign(f(x)))
  const flows=signs.map((s,i)=>s>0?i===3?'+infinity':i:i===0?'-infinity':i-1)
  rows(proof,'Flows',flows.map((a,i)=>[i,a]))
  for(const [label,diff] of [['Attractor',2],['Stable',2],['Repeller',-2],['Semi',0]]){
    rows(proof,label,seq(3).filter(i=>signs[i]-signs[i+1]===diff).map(i=>[i]))
  }
  fields++
}
const cubic={factor:-1,roots:[[-1,1],[0,1],[1,1]]}
for(const l of [-2,-1,0,1,2])for(let u=l;u<=2;u++){
  const {proof}=basins({...cubic,interval:[l,u]})
  const expected=[l<0?[0]:null,l<=0&&u>=0?[1]:null,u>0?[2]:null].filter(Boolean)
  rows(proof,'Outcome',expected);rows(proof,'Multiple',expected.length>1?[[]]:[])
}
const fixed=basins({factor:0,roots:[],interval:[0,1]})
assert(fixed.stable&&!fixed.attracting)
rows(basins({factor:-1,roots:[[0,1]],interval:[0,1]}).proof,'Attractor',[[0]])
assert.throws(()=>basins({factor:1,roots:[[0,1],[0,1]],interval:[0,1]}))
for(const a of [-1,1])for(const d of [-1,1])for(const h of [0,2])for(const k of [-1,0,1,4]){
  // a*((x-h)^2-k), seuil à mu=0
  const z=fold({a,b:-2*h*a,c:a*h*h,d,mu:-a*d*k})
  ratio(z.threshold,0,1);ratio(z.center,h,1)
  assert.equal(z.twoWhen,a*d>0?'below':'above')
  assert.equal(z.branches.length,k<0?0:k===0?1:2)
  if(!k)assert.equal(z.branches[0].attractingSide,a>0?'left':'right')
  if(k>0)for(const [j,t] of z.branches.entries()){
    const root=h+(j?1:-1)*a*Math.sqrt(k)
    ratio(t.point,root,1)
    assert.equal(t.stability,2*a*(root-h)<0?'attracting':'repelling')
  }
  folds++
}
const irr=fold({a:-1,b:0,c:-1,d:1,mu:3})
ratio(irr.threshold,1,1);ratio(irr.branches[0].point.radicand,8,1)
assert.throws(()=>fold({a:0,b:0,c:0,d:1,mu:1}))
for(const growth of [0,1,2])for(const damping of [0,1])for(const omega of [-2,1])for(const radius of [1,2,3]){
  const z=section({growth,damping,omega,radius})
  ratio(z.periodPi,2,Math.abs(omega))
  const delta=growth*radius-damping*radius**2
  assert.equal(z.move,delta>0?'More':delta<0?'Less':'Equal')
  if(!growth&&!damping){
    assert.equal(z.kind,'neutral');ratio(z.returns,radius,1)
  }else if(!growth){
    assert.equal(z.kind,'collapse');ratio(z.inverseReturn.plusPi,2*damping,Math.abs(omega))
  }else{
    assert.equal(z.kind,damping?'attracting':'escape')
    if(damping)ratio(z.limit,growth,damping)
    ratio(z.inverseReturn.base,damping,growth)
    ratio(z.inverseReturn.amplitude,growth-radius*damping,radius*growth)
    ratio(z.inverseReturn.exponentPi,-2*growth,Math.abs(omega))
  }
  returns++
}
assert.throws(()=>section({growth:1,damping:1,omega:0,radius:1}))
console.log(JSON.stringify({fields,intervals:15,folds,returns}))
