import assert from 'node:assert/strict'
import {learn} from './induction-gi08.mjs'

const seq=n=>Array.from({length:n},(_,i)=>i)
const x={var:'x'},y={var:'y'},z={var:'z'}
const E=(a,b)=>['edge',a,b],R=(a,b)=>['reach',a,b]
const grammar=[
  {head:R(x,y),body:[[E(x,y),E(y,x)]]},
  {head:R(x,y),body:[[E(x,z),E(z,x)],[R(z,y),R(y,z)]],optional:true}
]
function example(domain,mask){
  const pairs=domain.flatMap(a=>domain.map(b=>[a,b]))
  const arcs=pairs.filter((_,i)=>mask>>i&1)
  function path(a,b,seen=[]){
    return arcs.some(([u,v])=>u===a&&(v===b||!seen.includes(v)&&path(v,b,[...seen,v])))
  }
  return {domain,facts:arcs.map(([a,b])=>E(a,b)),positive:pairs.filter(([a,b])=>path(a,b)).map(([a,b])=>R(a,b)),
    negative:pairs.filter(([a,b])=>!path(a,b)).map(([a,b])=>R(a,b))}
}
const structures=seq(16).map(m=>example(['a','b'],m))
structures.push(example([...'abcd'],(1<<1)|(1<<6)|(1<<11)))

// Juge indépendant. Réaliser les quatre orientations directement sur les couples.
function predict({domain,facts},h){
  const known=new Set()
  const has=(a,b)=>known.has(a+b)
  for(const [,a,b] of facts)known.add(h&1?b+a:a+b)
  if(h&2)for(;;){
    const n=known.size
    for(const a of domain)for(const b of domain)for(const c of domain)
      if(facts.some(([,u,v])=>h&4?u===c&&v===a:u===a&&v===c)&&(h&8?has(b,c):has(c,b)))
        known.add(a+b)
    if(known.size===n)break
  }
  return has
}
const r=learn({grammar,structures})
const candidates=seq(16).filter(h=>h<2||h&2)
const eq=(p,k,rows)=>assert.deepEqual(p(k).map(JSON.stringify).sort(),rows.map(JSON.stringify).sort(),k)
eq(r.programs,'Case',candidates.map(h=>[h]))
eq(r.programs,'Recursive',candidates.filter(h=>h&2).map(h=>[h,'reach']))
let questions=0,certificates=0
for(const [i,s] of structures.entries()){
  const {check,proof,inputs}=r.tests[i]
  const missing=[],excess=[]
  for(const h of candidates){
    const holds=predict(s,h)
    const activated=[...s.positive,...s.negative]
    activated.forEach(([,a,b],q)=>{
      const expected=q<s.positive.length
      if(holds(a,b)!==expected)(expected?missing:excess).push([h,q])
      questions++
    })
  }
  eq(check,'FalsePositive',excess)
  eq(check,'FalseNegative',missing)
  const idx=JSON.stringify
  const ranks=new Map(proof('Rank').map(([h,e,t])=>[idx([h,e]),t]))
  const premises=new Set()
  for(const [h,e,j,y] of proof('Premise')){
    assert(ranks.get(idx([h,y]))<ranks.get(idx([h,e])))
    premises.add(idx([h,e,j]))
    certificates++
  }
  const lens=new Map(inputs('End'))
  for(const [h,e] of proof('Reached'))for(let j=1;j<=lens.get(e);j++)assert(premises.has(idx([h,e,j])))
  assert.equal(proof('Stable').length,candidates.length)
}
eq(r.verdict,'Accepted',[[2]])
eq(r.verdict,'Witness',[[2,0,1,1],[2,1,1,1],[2,1,2,3]])
const path=r.tests.at(-1)
assert(path.proof('Stable').some(([h,t])=>h===2&&t===4))
const empty={domain:['a'],facts:[],positive:[],negative:[]}
const loop=[{head:R(x,x),body:[[R(x,x)]]}]
const check=(grammar,s=empty,budget=50)=>learn({grammar,structures:[s]},budget)
eq(check(loop,{...empty,positive:[R('a','a')]}).verdict,'Exhausted',[[]])
eq(check(loop,{...empty,negative:[R('a','a')]}).verdict,'Accepted',[[0]])
eq(check([]).verdict,'Accepted',[[0]])
eq(check([],{...empty,facts:[['p']],positive:[['p']]}).verdict,'Accepted',[[0]])
eq(check([{head:['p'],body:[]}],{...empty,negative:[['p']]}).verdict,'Exhausted',[[]])
eq(check([{head:['p'],body:[[['q'],null,['p']]]}],{...empty,positive:[['p']]}).verdict,'Accepted',[[1]])
const mutual=[{head:['p',x],body:[[['q',x]]]},{head:['q',x],body:[[['p',x]]]}]
eq(check(mutual,{...empty,facts:[['q','a']],positive:[['p','a']]}).verdict,'Accepted',[[0]])
eq(check(mutual,{...empty,positive:[['p','a']]}).verdict,'Exhausted',[[]])
assert.throws(()=>check([{head:['p'],body:[],not:[['q']]}]),/positive/)
assert.throws(()=>check(loop,{...empty,positive:[R(x,x)]}),/clos/)
assert.deepEqual(check(grammar,empty,15),{status:'interrupted'})
assert.deepEqual(check(grammar,structures.at(-1),63),{status:'interrupted'})
console.log(JSON.stringify({structures:structures.length,programs:candidates.length,questions,certificates,
  accepted:r.verdict('Accepted'),witness:r.verdict('Witness')}))
