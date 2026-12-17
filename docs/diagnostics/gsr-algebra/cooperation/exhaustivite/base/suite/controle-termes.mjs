// Node 24. Logos fournit le verdict de référence, sans intervenir dans la clôture.
import assert from 'node:assert/strict'
import {unify} from '../../../../../../../src/logos-engine/kernel.ts'
import {unifyTerms} from './termes.mjs'
import {generalize,pattern,matchClosed} from './generalise.mjs'

const x={variable:'x'},y={variable:'y'}
const f=a=>['f',a],pair=(a,b)=>['R',a,b]
function terms(xs){return [...xs,...xs.map(f),...xs.flatMap(a=>xs.map(b=>pair(a,b)))]}
const ground=t=>typeof t==='string'||(Array.isArray(t)&&t.slice(1).every(ground))
let cases=0,matched=0,cycles=0
const domain=[...terms(['a','b',x,y]),pair(x,f(x)),pair(f(y),y),['R',x],['R',x,y,x]]
for(const a of domain)for(const b of domain){
  const answer=unifyTerms(a,b)
  assert.equal(answer.matched,unify(a,b).matched)
  cases++
  if(ground(b))assert.equal(matchClosed(a,b).matched,answer.matched)
  if(answer.cycles.length)cycles++
  if(!answer.matched){
    assert(answer.cycles.length||answer.conflicts.length)
    assert(!answer.bindings.length&&!answer.labels.length&&!answer.edges.length)
    continue
  }
  matched++
  const labels=new Map(answer.labels)
  function expand(i){
    if(!labels.has(i))return {variable:i}
    const [s,n]=JSON.parse(labels.get(i))
    if(!n)return s
    return [s,...Array.from({length:n},(_,j)=>expand(answer.edges.find(([p,k])=>p===i&&k===j)[2]))]
  }
  function apply(t,side){
    if(Array.isArray(t))return t.map(v=>apply(v,side))
    if(typeof t==='string')return t
    return expand(answer.bindings.find(([s,v])=>s===side&&v===t.variable)[2])
  }
  assert.deepEqual(apply(a,0),apply(b,1))
}
assert(cycles>0)
assert(unifyTerms(x,f(x)).matched) // Les deux espaces de noms sont indépendants.
assert(!unifyTerms(pair(x,x),pair('a','b')).matched)
assert.throws(()=>unifyTerms({bind:'x',body:x},y),/lieur/)

const closed=terms(['a','b'])
let templates=0,replays=0
// Juge par descente simultanée. Chaque désaccord a pour clé les deux
// sous-arbres dans l'ordre, même avec deux copies physiques distinctes.
for(const a of closed)for(const b of closed){
  const template=pattern(generalize(a,b))
  templates++
  function instance(l,r,t,env){
    if(l===r&&typeof l==='string')return t===l
    if(Array.isArray(l)&&Array.isArray(r)&&l[0]===r[0]&&l.length===r.length)
      return Array.isArray(t)&&l.length===t.length&&l[0]===t[0]&&
        l.slice(1).every((v,i)=>instance(v,r[i+1],t[i+1],env))
    const k=JSON.stringify([l,r]),v=JSON.stringify(t)
    if(!env.has(k))env.set(k,v)
    return env.get(k)===v
  }
  for(const t of closed){
    const expected=instance(a,b,t,new Map())
    assert.equal(unifyTerms(template,t).matched,expected)
    assert.equal(matchClosed(template,t).matched,expected)
    replays++
  }
}
const role=pattern(generalize(pair(f('a'),f('a')),pair('b','b')))
assert(unifyTerms(role,pair('new','new')).matched)
assert(!unifyTerms(role,pair('new','other')).matched)
assert.throws(()=>matchClosed(x,f(y)),/close/)
assert(matchClosed(pair(x,x),pair(f('a'),f('a'))).matched)
assert(!matchClosed(pair(x,x),pair(f('a'),f('b'))).matched)
assert(unifyTerms(pattern(generalize(pair('a','b'),pair('b','a'))),pair('c','d')).matched)
assert.throws(()=>generalize(x,'a'),/clos/)
console.log({cases,matched,cycles,templates,replays})
