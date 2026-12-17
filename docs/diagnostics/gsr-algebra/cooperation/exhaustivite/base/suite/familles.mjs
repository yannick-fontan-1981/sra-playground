// B23. Trois familles de programmes fixes, indépendants des tailles d'entrée.
import assert from 'node:assert/strict'
import {program} from './strates.mjs'
import {range} from './reductions.mjs'
import {trees,localCases} from './synthese.mjs'
import {words} from '../../passe-3/invention.mjs'

// Chaque obligation i doit avoir au moins un témoin j dans sa propre ligne.
// La logique locale est compilée en strates à partir des arbres minimaux B21.
function lift(tree){
  const layers=[],names=new Map()
  function visit(t){
    if(names.has(t.code))return names.get(t.code)
    if(!t.l)return t.code
    const l=visit(t.l),r=visit(t.r),name='g'+layers.length
    layers.push([name+' i j,Pair i j,!'+l+' i j',name+' i j,Pair i j,!'+r+' i j'])
    names.set(t.code,name)
    return name
  }
  const root=visit(tree)
  return program([...layers,['Solved i,'+root+' i j'],['Missing i,U i,!Solved i']])
}
const unary=n=>range(n).map(i=>[i])
const verdicts=new Map()
for(const mask of new Set([...localCases.values()].map(r=>r.mask))){
  const run=lift(trees.get(mask)),results=[]
  function compare(n,m,make){
    const U=unary(n),Pair=range(n).flatMap(i=>range(m).map(j=>[i,j]))
    const [a,b]=[0,1].map(k=>Pair.filter(([i,j])=>make(i,j)[k]))
    const missing=run({U,Pair,a,b})('Missing').flat().sort((x,y)=>x-y)
    results.push({n,m,make,missing})
  }
  for(const [n,m] of [[0,1],[1,0],[1,1],[2,2]])for(const digits of words([0,1,2,3],n*m)){
    compare(n,m,(i,j)=>[digits[m*i+j]>>1,digits[m*i+j]&1])
  }
  for(const [n,m] of [[3,5],[5,3],[11,7],[17,13],[29,11]])
    for(let s=0;s<8;s++)compare(n,m,(i,j)=>[(i*j+s+i)%2,Number((i+3*j+s)%7<3)])
  verdicts.set(mask,results)
}
let comparisons=0
for(const [id,{mask,run}] of localCases){
  for(const {n,m,make,missing} of verdicts.get(mask)){
    const ref=range(n).filter(i=>!range(m).some(j=>run(...make(i,j))))
    assert.deepEqual(missing,ref,id)
    comparisons++
  }
}

// Atteindre un but en au plus t pas. Un geste optimal doit rendre le
// successeur accessible au rang précédent, et t doit être minimal.
export const plan=program([
  ['By x t,Goal x,Time t','By x t,By y u,Edge x a y,Succ u t'],
  ['Best x a,By x t,Succ u t,!By x u,Edge x a y,By y u',
   'Dead x,Vertex x,End t,!By x t']
])
export function choose(n,Edge,goal){
  return plan({Vertex:unary(n),Edge,Goal:goal.map(i=>[i]),Time:unary(n),
    End:[[n-1]],Succ:range(n-1).map(i=>[i,i+1])})
}
// Les automates sont déterministes et complets sur un alphabet commun.
export const separate=program([
  ['Same x x,U x'],
  ['Diff x y,Obs x c,Obs y d,!Same c d',
   'Diff x y,Diff u v,Edge x a u,Edge y a v'],
  ['Equiv x y,State x,State y,!Diff x y']
])
let models=0,pairs=0
function inspect(n,trans,label){
  const v=range(n),Edge=v.flatMap(i=>trans[i].map((j,a)=>[i,a,j]))
  const result=separate({U:unary(Math.max(2,n)),State:unary(n),Obs:v.map(i=>[i,label[i]]),Edge})
  const equiv=new Set(result('Equiv').map(String))
  // Raffinement global par signatures, indépendant de la preuve de différence.
  let partition=label
  for(let r=0;r<n;r++){
    const ids=new Map()
    partition=v.map(i=>{
      const sig=JSON.stringify([partition[i],...trans[i].map(j=>partition[j])])
      if(!ids.has(sig))ids.set(sig,ids.size)
      return ids.get(sig)
    })
  }
  const goal=v.filter(i=>label[i]),planning=choose(n,Edge,goal)
  const best=new Set(planning('Best').map(String)),dead=new Set(planning('Dead').flat())
  const dist=v.map(i=>goal.includes(i)?0:Infinity)
  for(let r=0;r<n;r++)for(const [i,,j] of Edge)dist[i]=Math.min(dist[i],1+dist[j])
  for(const i of v){
    for(const j of v){
      assert.equal(equiv.has(String([i,j])),partition[i]===partition[j])
      pairs++
    }
    assert.equal(dead.has(i),!isFinite(dist[i]))
    trans[i].forEach((j,a)=>assert.equal(best.has(String([i,a])),isFinite(dist[i])&&dist[i]===1+dist[j]))
  }
  models++
}
for(const n of [1,2,3])for(const transitions of words(range(n),2*n))for(const labels of words([0,1],n))
  inspect(n,range(n).map(i=>transitions.slice(2*i,2*i+2)),labels)
for(const n of [4,5,7,11,17,23,31]){
  inspect(n,range(n).map(i=>[Math.min(n-1,i+1),0]),range(n).map(i=>Number(i===n-1)))
  inspect(n,range(n).map(i=>[(i+2)%n,(n+i-1)%n]),range(n).map(i=>Number(i%5===0)))
}
export const families={models,pairs,programs:verdicts.size,instances:[...verdicts.values()].flat().length,comparisons}
console.log(families)
