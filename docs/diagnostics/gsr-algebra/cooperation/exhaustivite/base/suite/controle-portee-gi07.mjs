import assert from 'node:assert/strict'
import {compareTerms,substitute,abstractions} from './portee-gi07.mjs'
import {positions} from './termes.mjs'

const v=variable=>({variable}),bind=(name,body)=>({bind:name,body}),x=v('x'),y=v('y')
const and=(a,b)=>['and',a,b],R=(a,b)=>['R',a,b],names=['x','y','z']
const terms=['c',x,y,R(x,x),...names.flatMap(i=>names.flatMap(j=>names.map(k=>bind(i,bind(j,R(v(k),x))))))]
// Indices de De Bruijn pour les lieurs. Les images sont normalisées à part.
function normal(t,subs=new Map(),stack=[],free=new Set()){
  if(typeof t==='string')return t
  if(Array.isArray(t))return [t[0],...t.slice(1).map(u=>normal(u,subs,stack,free))]
  if('bind' in t)return ['binder',normal(t.body,subs,[t.bind,...stack],free)]
  const k=stack.indexOf(t.variable)
  if(k>=0)return k
  free.add(t.variable)
  return subs.has(t.variable)?normal(subs.get(t.variable)):{name:t.variable}
}
function decode(p){
  const labels=new Map(p('Operator')),refs=new Map(p('Reference')),vars=new Map(p('External'))
  const fresh=new Map(p('Fresh'))
  const edges=p('Arc')
  function term(i,stack=[]){
    const child=k=>edges.find(([a,b])=>i===a&&k===b)[2]
    if(labels.has(i)){
      const [f,n]=JSON.parse(labels.get(i))
      return n?[f,...Array.from({length:n},(_,j)=>term(child(j),stack))]:f
    }
    if(fresh.has(i))return ['binder',term(child(0),[i,...stack])]
    if(vars.has(i))return {name:vars.get(i)}
    assert(stack.includes(refs.get(i)))
    return stack.indexOf(refs.get(i))
  }
  return term(p('Root')[0][0])
}
let pairs=0,substitutions=0
for(const a of terms)for(const b of terms){
  const l=new Set(),r=new Set()
  const left=normal(a,new Map(),[],l),right=normal(b,new Map(),[],r)
  const {p,proof}=compareTerms(a,b)
  const equal=JSON.stringify(left)===JSON.stringify(right)
  assert.equal(!!p('Alpha').length,equal)
  assert.equal(!!proof('Mismatch').length,!equal)
  const overlap=[...l].filter(n=>r.has(n))
  assert.deepEqual(p('Shared').flat().sort(),overlap.sort())
  assert.equal(!!proof('Common').length,overlap.length>0)
  assert.equal(!!proof('Disjoint').length,overlap.length===0)
  pairs++
}
for(const a of [...terms,bind('y',R(x,y)),R(x,x),R(x,y)])for(const entries of [
  [],[['x',y]],[['x',y],['y',x]],[['x',bind('x',R(x,y))],['y','c']],[['z',R(x,y)]]]){
  assert.deepEqual(decode(substitute(a,entries)),normal(a,new Map(entries)))
  substitutions++
}
assert.throws(()=>substitute(x,[['x',y],['x',x]]),/ambiguë/)
const examples=[x,y,'c',bind('x',x),bind('z',x),bind('y',R(x,y)),R(y,x),R(x,x)]
const bodies=examples.flatMap(a=>examples.map(b=>and(a,b)))
// Canoniser les paramètres selon leur première occurrence dans chaque corps.
const canon=t=>{
  const order=new Map()
  return JSON.stringify(normal(t),(k,value)=>{
    if(k!=='name')return value
    if(!order.has(value))order.set(value,order.size)
    return order.get(value)
  })
}
let comparisons=0
for(let n=0;n<bodies.length;n+=8){
  const laws=[...bodies.slice(n,n+8),...bodies.slice((n+8)%64,(n+8)%64+8)]
  const p=abstractions(laws)
  const roots=positions(['forest',...laws]).Edge.filter(([i])=>!i).map(([,,x])=>x)
  for(const [i,a] of laws.entries())for(const [j,b] of laws.entries()){
    assert.equal(p('Match').some(([u,v])=>u===roots[i]&&v===roots[j]),canon(a)===canon(b))
    comparisons++
  }
}
const outer=abstractions([bind('x',and(x,bind('x',x))),bind('y',and(y,bind('z',v('z'))))])
assert.equal(outer('Define').length,2)
assert.deepEqual(outer('Argument').map(([,v])=>v).sort(),['x','y'])
assert(outer('Pass').some(([, ,a,b])=>a==='x'&&b==='y'))
assert.equal(abstractions([and(x,x),and(x,y)])('Define').length,0)
assert.deepEqual(abstractions([])('Define'),[])
const nested=abstractions([and(and(x,y),x),bind('z',and(y,x))])
assert.equal(nested('Define').length,2)
assert(nested('Pass').some(([, ,a,b])=>a==='x'&&b==='y'))
assert.equal(compareTerms(x,['imp',y,y]).proof('Disjoint').length,1)
assert.equal(compareTerms(x,['and',x,y]).proof('Common').length,1)
console.log(JSON.stringify({pairs,substitutions,comparisons}))
