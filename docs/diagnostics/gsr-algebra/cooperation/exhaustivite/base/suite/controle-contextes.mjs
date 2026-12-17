import assert from 'node:assert/strict'
import {range,truth} from './reductions.mjs'
import {investigate,lattice} from './provenance.mjs'
import {contexts,positiveContexts} from './contextes.mjs'
import {structural} from './influences.mjs'

const grid=lattice(3),masks=range(8)
const bit=(t,p)=>(t>>p)&1
let oldWrong=0,oldConflict=0,primes=0,reversals=0,queries=0
for(const t of range(256)){
  const probe=p=>bit(t,p)?['e']:[]
  const old=investigate(grid,['e'],probe,{monotone:true,goal:'model'})
  if(old.status==='contradiction')oldConflict++
  else if(masks.some(p=>Number(old.facts('On').some(([,q])=>q===p))!==bit(t,p))){
    assert(!truth.includes(t))
    oldWrong++
  }
  const full=investigate(grid,['e'],probe,{goal:'model'})
  assert.equal(full.queries.length,8)
  assert.equal(full.status,'certifié')
  for(const p of masks)assert.equal(full.facts('On').some(([,q])=>p===q),!!bit(t,p))
  const expected=[]
  for(const x of range(3)){
    const b=1<<x,base=masks.filter(q=>!(q&b))
    const sign=q=>bit(t,q|b)-bit(t,q)
    const mixed=base.some(q=>sign(q)>0)&&base.some(q=>sign(q)<0)
    assert.equal(full.facts('Reversal').some(([,i])=>i===x),mixed)
    if(mixed)reversals++
    // Juge indépendant. Essayer chaque ensemble de commandes fixées.
    for(const fixed of base)for(const p of base){
      if((p&fixed)!==p||!sign(p))continue
      const valid=k=>base.every(q=>((p^q)&k)!==0||sign(q)===sign(p))
      if(valid(fixed)&&!base.some(k=>k!==fixed&&(k&fixed)===k&&valid(k)))
        expected.push(['e',x,sign(p)>0?'+':'-',p,7^(fixed|b)])
    }
  }
  const actual=contexts(grid,full)
  assert.deepEqual(actual.sort(),expected.sort())
  assert.deepEqual(positiveContexts(grid,full).sort(),expected)
  primes+=actual.length
  const pair=p=>bit(t,p)?['a']:[]
  const report=investigate(grid,['a','b'],pair)
  const first=masks.findIndex(p=>bit(t,p))
  assert.equal(report.queries.length,first<0?8:first+1)
  assert.equal(report.facts('Same').length,t===0?4:2)
  queries+=report.queries.length
}
const partial=investigate(grid,['x','y'],()=>[],{budget:7})
assert.equal(partial.status,'ambigu')
assert.equal(structural(grid,partial,['x','y'],{product:true,fullSupport:true}).status,'inconnu')
// Un seul contraste observé ne libère aucun des deux autres bits.
const local=investigate(grid,['x'],q=>q&1?['x']:[],{budget:2,goal:'model'})
assert.throws(()=>positiveContexts(grid,local),/complète/)
const extended=investigate(grid,['x'],q=>q&1?['x']:[],{goal:'model'})
assert.deepEqual(positiveContexts(grid,extended),[['x',0,'+',0,6]])
assert.deepEqual(contexts(grid,local),[['x',0,'+',0,0]])
assert.equal(investigate(lattice(0),['e'],()=>[],{goal:'model'}).queries.length,1)
console.log({oldWrong,oldConflict,primes,reversals,queries})
