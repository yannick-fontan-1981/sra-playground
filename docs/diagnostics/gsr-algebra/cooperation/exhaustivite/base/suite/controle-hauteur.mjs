// B267. Comparaison directe avec B23, sans substitution de module.
import assert from 'node:assert/strict'
import {program as original} from './strates.mjs'
import {program as translated,height} from './hauteur.mjs'
import {build} from './requetes.mjs'
import {compile} from './compilateur-b23.mjs'
import {words} from '../../passe-3/invention.mjs'
import {machine,valid,triple,branch} from './piles.mjs'
import {machineLayers,prepareVM} from './machine-b25.mjs'

const stats={fibers:0,gt01:0,prefixes:0,cutPrefixes:0,relations:0}
for(let mask=0;mask<256;mask++){
  const set=Array.from({length:8},(_,i)=>i).filter(i=>(mask>>i)&1)
  const h=height([...set,...set.reverse()])
  assert(set.every(t=>t<h))
  for(let k=0;k<h;k++)assert(set.some(t=>t>=k))
  stats.fibers++
}
assert.throws(()=>height([-1]))
assert.throws(()=>height(['0']))
const rows=table=>table.map(row=>JSON.stringify(row)).sort()
function compare(layers,inputs,options={}){
  const a=original(layers,options),b=translated(layers,options)
  const heads=new Set(layers.flat().map(line=>line.trim().split(/[\s,]/)[0]))
  for(const [input,budget] of inputs){
    const left=a(input,budget),right=b(input,budget)
    assert.equal(right.interrupted,left.interrupted)
    if(layers===machineLayers&&right.interrupted)stats.cutPrefixes++
    for(const head of heads){
      assert.deepEqual(rows(right(head)),rows(left(head)),head)
      stats.relations++
    }
  }
}

// Quatre remplissages par fiche sur des données non polarisées.
// Les deux objets distincts 0 et '0' évitent une confusion par conversion.
const domain=[0,'0']
for(const formulas of Object.values(build())){
  const p=compile(formulas)
  const inputs=[0,1,2,3].map(mode=>{
    const input={Domain:domain.map(x=>[x])}
    let i=0
    for(const [name,k] of p.arities)
      input['r'+name]=[...words(domain,k)].filter(()=>Boolean(mode&(1<<(i++%2))))
    stats.gt01++
    return [input]
  })
  compare(p.layers,inputs)
}
assert.equal(stats.gt01,188)

const loop=machine('a',['q'],'q',q=>[q,'','a',''])
const prefixes=[]
for(const [run,word] of [[valid,'Pab'],[valid,'P'],[triple,'abc'],[branch,'a'],[loop,'a']]){
  const input=prepareVM(run)(word)
  for(const budget of [0,1,2,4,8,24])prefixes.push([input,budget])
}
stats.prefixes=prefixes.length
compare(machineLayers,prefixes,{successor:true})
assert(stats.cutPrefixes>0&&stats.cutPrefixes<prefixes.length)
compare([['Step +x +x +y,T x y']],[[{T:[[0,2],[2,0],[1,1]]},2],
  [{T:[[Number.MAX_SAFE_INTEGER,1]]},Number.MAX_SAFE_INTEGER]],{successor:true})

// Une absence sur prédicat récursif n'est licite qu'après clôture.
const layers=[['R x y,A x y','R x z,R x y,A y z'],
  ['Only x,U x,!R x x,!Stop','Quiet,!Stop']]
compare(layers,[[{A:[[0,1],[1,0]],U:[[0],[0],[2]],Stop:[]}],[{A:[],U:[[1]],Stop:[[]]}]])
assert.throws(()=>translated([['R x,A x,!R x']]),/stratifiée/)
assert.throws(()=>translated([['R x,A x,!B y']]),/non liée/)
assert.throws(()=>translated([['R +x,A x,!B x']],{successor:true}),/négation/)
assert.throws(()=>translated([['R x,A x,!B x']])({A:[]}),/manquante/)
console.log(JSON.stringify(stats))
