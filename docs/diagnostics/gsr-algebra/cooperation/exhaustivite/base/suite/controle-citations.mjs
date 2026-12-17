import assert from 'node:assert/strict'
import {atom,and,or,not,implies,model} from '../noyau.mjs'
import {words} from '../../passe-3/invention.mjs'
import {quote,forget} from './citations.mjs'
const v=variable=>({variable}),a=v('a'),b=v('b'),c=v('c')
const ops={and,or,not,imp:implies}
function decode(p){
  const [[root]]=p('Either')
  function branch(k){
    const nodes=new Map()
    for(const [s,i,v] of p('Name'))if(s===k)nodes.set(i,atom(v))
    for(const [s,i,x] of p('Value'))if(s===k)nodes.set(i,atom(String(x)))
    for(const [s,i,f] of p('Op').sort((a,b)=>b[1]-a[1]))if(s===k){
      const [op,n]=JSON.parse(f)
      const args=p('Child').filter(([t,j])=>t===k&&j===i).sort((a,b)=>a[2]-b[2]).map(r=>nodes.get(r[3]))
      nodes.set(i,n?ops[op](...args):atom(op))
    }
    return nodes.get(root)
  }
  return or(branch(0),branch(1))
}
const formula=['and',['imp',a,b],['imp',b,c]]
const terms=[a,b,c,'0','1',formula,['not',b]]
let checked=0
for(const op of ['and','or','imp'])for(const [l,r] of words(terms,2)){
  const result=decode(forget([op,l,r],'b'))
  for(const [x,z] of words([false,true],2)){
    const yes=flag=>({arity:0,rows:flag?[[]]:[]})
    const run=model([0],{a:yes(x),c:yes(z),'0':yes(false),'1':yes(true)})
    const val=(t,y)=>t===a?x:t===b?y:t===c?z:t==='1'?true:t==='0'?false:
      t===formula?(!x||y)&&(!y||z):!y
    const expected=[false,true].some(y=>{
      const u=val(l,y),v=val(r,y)
      return op==='and'?u&&v:op==='or'?u||v:!u||v
    })
    assert.equal(run(result),expected)
    if(l===formula)assert.equal(run(decode(forget(l,'b'))),!x||z)
    checked++
  }
}
assert.throws(()=>forget(['unknown',a],'a'),/formule/)
const rules=[['rule',['P',a,b],['Q',a,b]],['rule',['G',a,a],['H',a,a]]]
const facts=[['P',1,2],['P',3,4],['G',1,2],['G',3,3]]
const original=structuredClone(rules)
const idle=quote(rules,facts)
assert.equal(idle('Version').length,4)
assert.deepEqual(idle('Result'),[])
for(const k of [0,1]){
  const actual=quote(rules,facts,[k])('Result').map(([t,r,q,x,y])=>[t,JSON.parse(q)[0],x,y]).sort()
  const expected=[[k,'Q',1,2],[k,'Q',3,4],[k,'H',3,3]]
  if(k)for(const row of expected)[row[2],row[3]]=[row[3],row[2]]
  assert.deepEqual(actual,expected.sort())
}
assert.deepEqual(rules,original)
assert.throws(()=>quote([['rule',['P',a,b],['Q',c,a]]],facts),/règle/)
console.log({checked})
