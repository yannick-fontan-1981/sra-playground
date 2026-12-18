import assert from 'node:assert/strict'
import {exactSequence,departure,unfold} from './lois-ga03.mjs'
import {ratio} from './juge-ga01.mjs'
let sequences=0,powers=0,metrics=0
for(let k=-8;k<=8;k++)for(let m=1;m<=6;m++){
  const r=exactSequence(k,m)
  assert.equal(r.complex,k%m===0)
  assert.equal(r.ontoKernel,k!==0&&m%k===0)
  assert.equal(r.exact,Math.abs(k)===m)
  if(!r.complex)ratio(r.outsideKernel,k,1)
  if(!r.ontoKernel)ratio(r.outsideImage,m,1)
  sequences++
}
assert.throws(()=>exactSequence(1,0))
for(const coefficient of [-1,0,1,2])for(let p=1;p<=4;p++)for(let q=1;q<=4;q++){
  const z=departure({coefficient,p,q,wait:3})
  assert.equal(z.unique,coefficient<=0||p>=q)
  if(!z.unique){
    const {scale,exponent,wait}=z.branch
    ratio(wait,3,1);ratio(exponent,q,q-p);ratio(scale,coefficient*(q-p),q)
    // Identité après dérivation pour tout t>3.
    const [u,v]=exponent.map(s=>BigInt('0b'+s)),[a,b]=scale.map(s=>BigInt('0b'+s))
    assert.equal((u-v)*BigInt(q),u*BigInt(p))
    assert.equal(u*a,BigInt(coefficient)*v*b)
  }
  powers++
}
const z=departure({coefficient:2,p:1,q:2})
ratio(z.branch.exponent,2,1);ratio(z.branch.scale,1,1)
assert.throws(()=>departure({coefficient:1,p:1,q:0}))
assert.throws(()=>departure({coefficient:1,p:1,q:2,wait:-1}))
for(const a of [-1,0,2])for(const b of [1,3])for(const k of [0,1,-1]){
  const chart=unfold({polynomial:[b,a,0,k]})
  if(k){assert.equal(chart.chart,null);ratio(chart.second[1],6*k,1)}
  else if(a){
    assert.equal(chart.chart.kind,'polar')
    ratio(chart.chart.shift,b,a);ratio(chart.chart.angleScale,a,1)
  }else ratio(chart.chart.scale,b,1)
  const h=unfold({harmonic:[b,a,k]})
  ratio(h.curvature,k*k,1);assert.equal(h.chart===null,k!==0)
  metrics+=2
}
ratio(unfold({harmonic:[2,0,['1','10']]}).curvature,1,4)
assert.throws(()=>unfold({polynomial:[0,1]}))
console.log(JSON.stringify({sequences,powers,metrics}))
