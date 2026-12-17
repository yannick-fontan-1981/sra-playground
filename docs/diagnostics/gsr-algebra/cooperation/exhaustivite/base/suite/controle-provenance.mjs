import assert from 'node:assert/strict'
import {truth,range} from './reductions.mjs'
import {diagnose} from './interfaces.mjs'
import {identify} from './information.mjs'
import {investigate,lattice} from './provenance.mjs'

// B50. Une observation de référence identique, puis toutes les
// interventions disponibles. Le champ caché reste chez le juge.
const copy={answer:1,data:{passif:'11',gauche:'11',droite:'00'}}
const two={answer:2,data:{passif:'11',gauche:'10',droite:'01'}}
const alias={answer:2,data:{...copy.data}}
assert(identify([copy,two],['passif']).conflict)
assert.deepEqual(identify([copy,two],Object.keys(copy.data)).sets,[['gauche'],['droite']])
assert(identify([copy,alias],Object.keys(copy.data)).conflict)

// B51. Les 20 tables monotones de B6. L'apprenant ne voit que les retours.
const grid=lattice(3),ids=['x','y']
const bit=(t,q)=>Boolean(t&(1<<q))
let pairs=0,probes=0,saved=0,partial=0
for(const x of truth)for(const y of truth){
  const probe=q=>ids.filter((_,i)=>bit([x,y][i],q))
  const r=investigate(grid,ids,probe,{monotone:true})
  assert.equal(r.status,'certifié')
  assert.equal(r.facts('Same').length,x===y?4:2)
  assert.equal(r.facts('Different').length,x===y?0:2)
  const budget=r.queries.length-1
  const p=investigate(grid,ids,probe,{budget,monotone:true})
  assert.equal(p.status,'ambigu')
  // Contre-calcul indépendant par énumération des complétions.
  const possible=[x,y].map(t=>truth.filter(z=>p.queries.every(({q})=>bit(z,q)===bit(t,q))))
  assert(possible[0].some(z=>possible[1].includes(z)))
  assert(possible[0].some(z=>possible[1].some(w=>z!==w)))
  pairs++
  probes+=r.queries.length
  if(r.facts('Open').length)partial++
  saved+=8-r.queries.length
}
const tests=range(8).map(q=>truth.map((x,i)=>[bit(x,q),i]))
const exact=diagnose(range(truth.length),truth,tests)
let cost=0,minimum=0,worst=0
for(const x of truth){
  const f=q=>bit(x,q)
  const r=investigate(grid,['x'],q=>f(q)?['x']:[],{monotone:true,goal:'model'})
  const boundary=range(8).filter(q=>!range(8).some(p=>
    p!==q&&f(p)===f(q)&&(f(q)?(p&q)===p:(p&q)===q)))
  const actual=[...r.facts('Minimal'),...r.facts('Maximal')].map(([,q])=>q).sort()
  assert.deepEqual(actual,boundary)
  assert(boundary.every(q=>r.queries.some(t=>t.q===q)))
  for(const q of range(8))assert.equal(r.facts('On').some(([,u])=>q===u),f(q))
  const influential=range(3).filter(i=>range(8).some(q=>f(q)!==f(q^(1<<i))))
  assert.deepEqual(r.facts('Influence').map(([,i])=>i).sort(),influential)
  worst=Math.max(worst,r.queries.length)
  cost+=r.queries.length
  minimum+=boundary.length
}
assert.equal(investigate(grid,['x'],q=>q===0?['x']:[],{monotone:true,goal:'audit'}).status,'contradiction')
assert.throws(()=>investigate(grid,ids,()=>['z']),/inconnue/)
console.log({pairs,probes,saved,partial,cost,minimum,worst,optimum:exact.cost})
