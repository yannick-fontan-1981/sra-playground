import assert from 'node:assert/strict'
import {local,quadrature,sensitivity} from './analyse-ga02.mjs'
import {seq} from './juge-gi03.mjs'
import {ratio,bin} from './juge-ga01.mjs'

const read=([n,d])=>parseInt(n,2)/parseInt(d,2)
const examples=[
  [[0,-1],[0,1],null,true,false,true],
  [[0,0,1],[0,0,1],0,true,false,true],
  [[0,0,0,1],[0,0,0,1],0,false,false,true],
  [[0,0,-1],[0,0,-2],0,false,true,true],
  [[0,1],[0,1],1,false,false,true],
  [[1],[1],null,true,false,false],
  [[0],[0],0,true,true,true],
  [[0,0,0,1],[0,0,0,-1],0,false,true,true]
]
for(const [left,right,slope,min,max,continuous] of examples){
  const {proof,derivative}=local({left,right,value:0})
  assert.equal(derivative&&read(derivative),slope)
  for(const [k,b] of [['Minimum',min],['Maximum',max],['Continuous',continuous]])
    assert.equal(!!proof(k).length,b)
}
const half=['1','10'],r=quadrature({poly:[0,0,1],nodes:[0,half,1]})
ratio(r.trapezoids,3,8);ratio(r.exact,1,3);ratio(r.bound,1,24);ratio(r.error,1,24)
for(const k of seq(5)){
  const poly=seq(k).map(()=>0).concat(1)
  const s=quadrature({poly,nodes:[-1,0,2]})
  ratio(s.exact,2**(k+1)-(-1)**(k+1),k+1)
  ratio(s.trapezoids,(-1)**k+3*(0**k)+2*2**k,2)
  assert(Math.abs(read(s.error))<=read(s.bound)+1e-12)
}
assert.throws(()=>quadrature({poly:[1],nodes:[0,0,1]}),/domaine/)
for(const d of [1,2,4,10]){
  const matrix=[[1,1],[1,[bin(d+1),bin(d)]]]
  const s=sensitivity({matrix,rhs:[2,[bin(2*d+1),bin(d)]],delta:[0,half]})
  for(const v of s.baseline)ratio(v,1,1)
  ratio(s.shift[0],-d,2);ratio(s.shift[1],d,2)
  ratio(s.observed,d,1);ratio(s.gain,2*d+1,1);ratio(s.condition,(2*d+1)**2,d)
}
assert.equal(sensitivity({matrix:[[1,1],[1,1]],rhs:[0,0],delta:[0,1]}).status,'singular')
assert.equal(sensitivity({matrix:[[2]],rhs:[2],delta:[0]}).observed,null)
console.log(JSON.stringify({germs:examples.length,quadratures:6,systems:6}))
