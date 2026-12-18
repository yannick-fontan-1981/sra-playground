import assert from 'node:assert/strict'
import {tail,modes,stopping} from './limites-ga02.mjs'
import {extinction} from './extinction-ga02.mjs'
import {ratio,bin} from './juge-ga01.mjs'
import {seq} from './juge-gi03.mjs'

const read=([n,d])=>parseInt(n,2)/parseInt(d,2)
for(const shift of [0,1])for(const exponent of [1,2,3]){
  const r=tail({shift,exponent,terms:3})
  assert(r.almostSure)
  const expected=seq(3).reduce((s,i)=>s+((shift+1)/(i+shift+1))**exponent,0)
  assert(Math.abs(read(r.partial)-expected)<1e-12)
  if(exponent===1)assert.equal(r.mean,'infinite')
  else{
    // Encadrement indépendant par 200 termes et queue majorée en blocs dyadiques.
    const partial=seq(200).reduce((s,i)=>s+((shift+1)/(i+shift+1))**exponent,0)
    const rest=(shift+1)**exponent*200**(1-exponent)/(1-2**(1-exponent))
    assert(read(r.bounds[0])<partial&&partial+rest<read(r.bounds[1]))
  }
}
for(const n of seq(5)){
  for(const point of [0,['1','10'],1]){
    const r=modes({terms:[[1,1,0]],radius:1,point,n})
    assert(r.pointwise&&r.l1&&!r.uniform)
    ratio(r.limit,+(point===1),1);ratio(r.integralError,1,n+1);ratio(r.supError,1,1)
  }
  const s=modes({terms:[[1,0,0],[2,2,1]],radius:['1','10'],point:0,n})
  assert(s.uniform);ratio(s.limit,1,1);ratio(s.supError,1,4**n)
  ratio(s.integralError,1,4**(n+1)*(n+1))
}
for(const base of [1,2,3])for(const n of seq(6)){
  const r=stopping({failure:['1','10'],base,cost:1,gain:1,n})
  const paths=seq(2**n).map(i=>i===0?1-base**n:1)
  ratio(r.mean,paths.reduce((x,y)=>x+y,0),paths.length)
  ratio(r.rare,paths[0],paths.length);ratio(r.l1Error,base**n,paths.length)
  assert.equal(r.exchange,base<2)
  if(base===3)assert.equal(r.expectedLimit,'-infinity')
  else ratio(r.expectedLimit,2-base,1)
}
assert.throws(()=>stopping({failure:1,base:2,cost:1,gain:1,n:5}),/domaine/)
let branching=0
for(const a of seq(3))for(const b of seq(3))for(const d of seq(4)){
  if(!a&&!b&&!d)continue
  const r=extinction([a,b,d].map(bin))
  if(!a)ratio(r.exact,0,1)
  else if(d>a)ratio(r.exact,a,d)
  else ratio(r.exact,1,1)
  branching++
}
const cubic=extinction(['1','0','0','1'],5),root=(Math.sqrt(5)-1)/2
const [lo,hi]=cubic.interval.map(read)
assert(lo<root&&hi>root&&hi-lo===1/32)
for(const [n,d,sign] of cubic.trace){
  const x=read([n,d])
  assert.equal(sign,1+x**3>2*x?'More':'Less')
}
// 3 + 4x³ − 7x = (x−1)(2x−1)(2x+3).
ratio(extinction(['11','0','0','100'],3).exact,1,2)
ratio(extinction(['11','0','0','100'],0).interval[0],0,1)
ratio(extinction(['11','0','0','1000'],1).interval[0],0,1)
assert.throws(()=>extinction(['0','0']))
console.log(JSON.stringify({tails:6,modes:20,stops:18,branching,cubicBits:5}))
