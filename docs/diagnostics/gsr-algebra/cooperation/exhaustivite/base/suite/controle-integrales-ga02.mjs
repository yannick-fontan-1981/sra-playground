import assert from 'node:assert/strict'
import {exchange,variation} from './integrales-ga02.mjs'
import {ratio,bin} from './juge-ga01.mjs'
import {seq} from './juge-gi03.mjs'

let pulses=0
for(const p of [-1,0,1,2])for(const q of [1,2])for(const n of [1,3]){
  const r=exchange({amplitude:1,p,q,n})
  ratio(r.mass,n**Math.max(p,0),n**(q+Math.max(-p,0)))
  assert.equal(r.exchange,p<q);assert.equal(r.uniform,p<0)
  if(p>q)assert.equal(r.limitGap,'infinite')
  else ratio(r.limitGap,+(p===q),1)
  pulses++
}
const power=exchange({terms:[[1,1,0]],amplitude:0,p:1,q:1,n:3})
assert(power.exchange&&!power.uniform);ratio(power.error,1,4)
const mixed=exchange({terms:[[1,1,0]],amplitude:1,p:1,q:1,n:2})
ratio(mixed.error,4,3);assert(!mixed.exchange)
const half=['1','10']
let paths=0
for(const t of [0,1,2])for(const i of seq(4)){
  const sample=[0,i&1,(i>>1)-1]
  const r=variation({times:[0,half,1],variance:1,slope:2,theta:[bin(t),'10'],tolerance:2,sample})
  const [x,y,z]=sample,Q=(y-x)**2+(z-y)**2
  ratio(r.twiceSum,z*z-x*x+(t-1)*Q,1)
  ratio(r.correction,t-1,1);ratio(r.dispersion,1,1);ratio(r.observed,Q,1)
  ratio(r.probabilityBound,1,4);ratio(r.smoothBound,2,1);ratio(r.brownianLimit,1,1)
  paths++
}
const uneven=variation({times:[0,1,3],variance:2,slope:1,theta:0,tolerance:1})
ratio(uneven.dispersion,40,1);ratio(uneven.correction,-6,1);ratio(uneven.probabilityBound,1,1)
assert.throws(()=>variation({times:[0,1,0],variance:1,slope:1,theta:0,tolerance:1}),/domaine/)
console.log(JSON.stringify({pulses,paths}))
