import assert from 'node:assert/strict'
import {coordinates} from './coordonnees.mjs'
import {family} from './hypotheses.mjs'
import {range} from './reductions.mjs'

for(const n of [1,2,3,4,5,6]){
  const size=2**n
  assert.equal(coordinates(n,size-2).status,'interrompu')
  const s=coordinates(n,size-1)
  assert.equal(s.rows.length,size)
  assert.deepEqual(s.order.End,[[size-1]])
  for(const q of range(size)){
    assert.deepEqual(s.rows[q],range(n).map(i=>(q>>i)&1))
    assert.equal(s.degrees.get(q),s.rows[q].filter(Boolean).length)
  }
  assert.equal(s.value.length,size**2)
  for(const [t,q,v] of s.value)assert.equal(v,Number((q&t)===t))
}

// Juge indépendant. Chaque loi est une table, le degré se lit par les
// différences sur les faces issues de zéro, sans consulter la famille.
const space=coordinates(3,7),qs=range(8)
const val=(m,q)=>(m>>q)&1
function degree(m){
  const terms=qs.filter(t=>qs.reduce((v,i)=>v^((i&t)===i?val(m,i):0),0))
  return Math.max(0,...terms.map(t=>t.toString(2).split('1').length-1))
}
const access={Legal:qs.map(i=>[i]),Blocked:[],First:[[0]],Next:space.order.Link}
const encode=table=>qs.reduce((m,i)=>m+(table.get(i)<<i),0)
let nodes=0,leaves=0
// Parcourir toutes les branches de réponses du chercheur.
function visit(d,models,past){
  nodes++
  const f=family(space,d)
  for(const [q,y] of past)assert(f.read(q,y))
  const {ask,base,other,open}=f.propose(access)
  const ambiguous=qs.filter(i=>models.some(m=>val(m,i)!==val(models[0],i)))
  assert.deepEqual(open.sort(),ambiguous)
  assert.equal(ask,ambiguous[0])
  assert(models.includes(encode(base)))
  if(ask===undefined){
    assert.equal(models.length,1)
    assert.equal(past.length,[1,4,7,8][d])
    assert(!f.read(0,1-base.get(0)))
    leaves++
    return
  }
  assert(models.includes(encode(other)))
  assert.notEqual(base.get(ask),other.get(ask))
  for(const y of [0,1])visit(d,models.filter(m=>val(m,ask)===y),[...past,[ask,y]])
}
for(const d of range(4))visit(d,range(256).filter(m=>degree(m)<=d),[])
assert.equal(leaves,402)
console.log({nodes,leaves})
