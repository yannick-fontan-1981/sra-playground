import assert from 'node:assert/strict'
import {rational,evaluate} from './fractions-ga03.mjs'
import {ratio} from './juge-ga01.mjs'
const c={a:1,b:2,z:0},x='x',m=['-',x,'a'],square=['*',x,x]
const quotient=['/',['-',square,'a'],m],reciprocal=['/','a',x]
const cases=[quotient,['/',x,x],['/','a',reciprocal],['*','z',reciprocal],
  ['-',quotient,quotient],['/',square,['-','a',x]],['/',x,['-',x,x]],
  ['/',m,['*','b',m]],['/',['*',m,['+',x,'b']],['*',m,['-',x,'b']]]]
function direct(t,x){
  if(typeof t==='string')return [t==='x'?x:c[t],1]
  const [op,l,r]=t,L=direct(l,x),R=direct(r,x)
  if(!L||!R)return null
  const [a,b]=L,[u,v]=R
  if(op==='/')return u===0?null:[a*v,b*u]
  if(op==='*')return [a*u,b*v]
  return [a*v+(op==='+'?1:-1)*b*u,b*v]
}
let points=0,excluded=0
for(const t of cases){
  const f=rational(t,c)
  for(let i=-3;i<=3;i++){
    const ref=direct(t,i),z=evaluate(f,i)
    if(!ref){assert.equal(z.status,'excluded');excluded++}
    else {assert.equal(z.status,'defined');ratio(z.value,...ref)}
    points++
  }
}
const form=rational(quotient,c)
assert.deepEqual(form.numerator,[['1','1'],['1','1']])
assert.deepEqual(form.denominator,[['1','1']])
assert.equal(rational(cases[6],c).status,'empty')
assert.deepEqual(rational(cases[8],c).denominator,[['-10','1'],['1','1']])
ratio(evaluate(rational(['/',x,'h'],{h:['1','11']}),['1','10']).value,3,2)
assert.throws(()=>rational(['^',x,x]))
console.log(JSON.stringify({expressions:cases.length,points,excluded}))
