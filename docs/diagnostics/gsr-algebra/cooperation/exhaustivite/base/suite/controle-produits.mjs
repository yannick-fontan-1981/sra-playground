import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {words} from '../../passe-3/invention.mjs'
import {observations,lattice} from './provenance.mjs'
import {productDiagnostic} from './independance-libre.mjs'
import {structural} from './influences.mjs'

const yes=(t,q)=>!!(t&(1<<q))
const read=(tables,qs)=>qs.map(q=>[q,tables.filter(t=>yes(t,q))])
// Juge indépendant par interpolation. Pour chaque bit, probabilités
// 1/4, 1/2, 3/4. Masses entières sur un dénominateur commun.
function oracle(n){
  const qs=range(2**n)
  const laws=words([1,2,3],n).map(ps=>{
    const masses=qs.map(q=>ps.reduce((w,p,i)=>w*((q>>i)&1?p:4-p),1))
    const total=range(2**qs.length).map(t=>masses.reduce((v,w,q)=>yes(t,q)?v+w:v,0))
    return (a,b)=>total[a&b]*4**n===total[a]*total[b]
  })
  return (a,b)=>laws.every(f=>f(a,b))
}
const bit2=oracle(2),grid=lattice(2),tables=range(16)
let partial=0
for(const mask of tables){
  const qs=range(4).filter(q=>yes(mask,q))
  const events=range(32)
  const report=observations(grid,events,qs.map(q=>[q,events.filter(e=>yes(e%16,q))]))
  const verdict=productDiagnostic(grid,report)
  for(const a of tables)for(const b of tables){
    const complete=t=>tables.filter(x=>(x&mask)===(t&mask))
    const possible=new Set(complete(a).flatMap(x=>complete(b).map(y=>bit2(x,y))))
    const result=possible.size===2?'ambigu':possible.has(true)?'universelle':'non universelle'
    assert.equal(verdict(a,b+16).status,result)
    partial++
  }
}
assert.throws(()=>observations(grid,[0],[[0,[0]],[0,[]]]),/contradictoire/)
const bit3=oracle(3),three=lattice(3),ids=range(256)
const count=t=>range(8).filter(q=>yes(t,q)).length
const uniform=(a,b)=>8*count(a&b)===count(a)*count(b)
let universal=0,accidental=0,pairs=0
// Lots de sorties pour borner les tables intermédiaires de B51.
for(let lo=0;lo<256;lo+=32)for(let hi=lo;hi<256;hi+=32){
  const x=ids.slice(lo,lo+32),y=ids.slice(hi,hi+32)
  const events=[...x,...y.map(b=>256+b)]
  const history=range(8).map(q=>[q,events.filter(e=>yes(e%256,q))])
  const classify=productDiagnostic(three,observations(three,events,history))
  for(const a of x)for(const b of y)if(a<=b){
    const ok=bit3(a,b)
    assert.equal(classify(a,b+256).status,ok?'universelle':'non universelle')
    if(ok)universal++
    else if(uniform(a,b))accidental++
    pairs++
  }
}
const xor=0b0110,x=0b1010
const example=observations(grid,[x,xor],read([x,xor],range(4)))
assert.equal(productDiagnostic(grid,example)(x,xor).status,'non universelle')
assert.equal(structural(grid,example,[x,xor],{product:true,fullSupport:true}).status,'inconnu')
const two=0b1100
const separate=observations(grid,[x,two],read([x,two],range(4)))
assert.equal(structural(grid,separate,[x,two],{product:true,fullSupport:true}).status,'factorisée')
console.log({partial,pairs,universal,accidental})
