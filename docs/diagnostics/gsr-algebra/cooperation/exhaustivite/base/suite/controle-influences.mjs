import assert from 'node:assert/strict'
import {truth,range} from './reductions.mjs'
import {investigate,lattice} from './provenance.mjs'
import {independence} from './independance.mjs'
import {structural} from './influences.mjs'

const grid=lattice(3),events=['x','y'],contract={product:true,fullSupport:true}
const bit=(t,q)=>(t>>q)&1
const tests=range(8)
const status=(rows)=>independence({contexts:[0],fields:[0,1],
  rows:rows.map((x,i)=>[0,i,x])}).status.get(0)
function weighted(rows){
  // Les trois commandes indépendantes ont des chances 2/3, 3/4 et 5/6.
  let n=0n,a=0n,b=0n,ab=0n
  for(const [q,[x,y]] of rows.entries()){
    const w=[2n,3n,5n].reduce((p,m,i)=>bit(q,i)?p*m:p,1n)
    n+=w
    if(x)a+=w
    if(y)b+=w
    if(x&&y)ab+=w
  }
  return n*ab===a*b?'factorisée':'dépendante'
}
let early=0,independent=0,pairs=0
for(const x of truth)for(const y of truth){
  const rows=tests.map(q=>[bit(x,q),bit(y,q)])
  const probe=q=>events.filter((_,i)=>rows[q][i])
  const full=investigate(grid,events,probe,{monotone:true,goal:'model'})
  const expected=status(rows)
  assert.equal(structural(grid,full,events).status,'inconnu')
  assert.equal(structural(grid,full,events,contract).status,expected)
  assert.equal(weighted(rows),expected)
  const part=investigate(grid,events,probe,{monotone:true,budget:3,goal:'model'})
  const answer=structural(grid,part,events,contract)
  if(answer.status!=='inconnu'){
    assert.equal(answer.status,expected)
    early++
  }
  if(expected==='factorisée')independent++
  pairs++
}
// Deux commandes corrélées rendent leurs copies dépendantes.
// Le XOR non monotone partage une entrée sans induire de dépendance.
// Une commande bloquée produit deux copies constantes.
assert.equal(status([[0,0],[1,1]]),'dépendante')
assert.equal(status(tests.map(q=>[bit(q,0),bit(q,0)^bit(q,1)])),'factorisée')
assert.equal(status([[1,1],[1,1]]),'factorisée')
// Famille entière, avec puis sans partage d'influence.
for(const shared of [false,true]){
  const names=['a','b','c']
  const rows=tests.map(q=>[bit(q,0),bit(q,1),shared?bit(q,0)&bit(q,2):bit(q,2)])
  const r=investigate(grid,names,q=>names.filter((_,i)=>rows[q][i]),{monotone:true,goal:'model'})
  const expected=independence({contexts:[0],fields:[0,1,2],rows:rows.map((x,i)=>[0,i,x])})
  assert.equal(structural(grid,r,names,contract).status,expected.status.get(0))
}
assert.deepEqual([pairs,independent,early],[400,94,159])
console.log({pairs,independent,early})
