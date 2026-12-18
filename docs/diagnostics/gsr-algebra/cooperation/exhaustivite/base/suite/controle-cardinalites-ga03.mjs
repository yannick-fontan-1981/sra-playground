import assert from 'node:assert/strict'
import {spectra,endomorphism,successorAt} from './cardinalites-ga03.mjs'
import {seq,rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'

let maps=0,interfaces=0
for(const n of [1,2,3,4]){
  const domain=seq(n).map(String)
  for(const code of seq(n**n)){
    const image=seq(n).map(i=>domain[Math.floor(code/n**i)%n]),p=endomorphism(domain,image)
    rows(p,'Injective',new Set(image).size===n?[[]]:[])
    rows(p,'Omitted',domain.filter(x=>!image.includes(x)).map(x=>[x]))
    rows(p,'Proper',[]);maps++
  }
}
assert.throws(()=>endomorphism(['a'],[]))
for(const i of seq(32))assert.equal(successorAt(i).image,i+1)
assert.equal(successorAt(Number.MAX_SAFE_INTEGER).status,'interrupted')
const spec=(conditions,last=null)=>spectra({sorts:['s'],modules:[{id:'a',conditions}],last}).joint
for(const a of [1,2,3,4])for(const b of [1,2,3,4])for(const shared of [false,true]){
  const {separate,joint}=spectra({sorts:['s','t'],modules:[
    {id:'a',conditions:[{sort:'s',kind:'exact',size:a}]},
    {id:'b',conditions:[{sort:shared?'s':'t',kind:'min',size:b}]}]})
  separate.forEach(x=>rows(x.proof,'Possible',[[]]))
  rows(joint.proof,'Possible',!shared||b<=a?[[]]:[])
  interfaces++
}
const infinite={kind:'escape',sort:'s'},all={kind:'family',first:1,step:1,sort:'s'}
for(const cond of [infinite,all]){
  rows(spec([cond]).proof,'Naturals',[['s']])
  for(const size of [1,2,10,1000000])rows(spec([cond,{sort:'s',kind:'max',size}]).proof,'Possible',[])
}
for(const last of [0,1,2,3,1000]){
  const f=spec([all],last)
  for(const [,j] of f.proof('Finite'))ratio(f.bounds[j],last+1,1)
  assert(f.proof('Finite').length)
  rows(spec([all,{kind:'max',size:3,sort:'s'}],last).proof,'Possible',last<3?[[]]:[])
}
rows(spec([{kind:'exact',size:0,sort:'s'}]).proof,'Possible',[])
assert.throws(()=>spec([{...all,step:0}]))
console.log(JSON.stringify({maps,interfaces,successors:32,prefixes:5}))
