import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {words} from '../../passe-3/invention.mjs'
import {independence} from './independance.mjs'

// Juge indépendant par produit de toutes les marges, cases absentes incluses.
function oracle(xs,k){
  if(!xs.length)return 'vide'
  const n=BigInt(xs.length)
  const freq=f=>BigInt(xs.filter(f).length)
  for(const cell of words([0,1],k)){
    const joint=freq(x=>x.every((v,j)=>v===cell[j]))
    const product=cell.reduce((p,v,j)=>p*freq(x=>x[j]===v),1n)
    if(joint*n**BigInt(k-1)!==product)return 'dépendante'
  }
  return 'factorisée'
}
function check(samples,k){
  const contexts=samples.map((_,i)=>'g'+i)
  const rows=samples.flatMap((xs,i)=>xs.map((x,j)=>[contexts[i],'e'+(xs.length-j),x]))
  for(const fields of [range(k),range(k).reverse()]){
    const {status}=independence({fields,contexts,rows:[...rows,...rows].reverse()})
    for(const [i,xs] of samples.entries())assert.equal(status.get(contexts[i]),oracle(xs,k))
  }
}
const binary=words([0,1],2),triples=words([0,1],3)
const samples=words(range(4),4).map(ns=>ns.flatMap((n,i)=>Array(n).fill(binary[i])))
const supports=range(256).map(m=>triples.filter((_,i)=>m&(1<<i)))
check(samples,2)
check(supports,3)
const test=(xs,fields)=>independence({contexts:[0],fields,rows:xs.map((x,i)=>[0,i,x])}).status.get(0)
const xor=binary.map(([a,b])=>[a,b,a^b])
for(const pair of [[0,1],[0,2],[1,2]])assert.equal(test(xor,pair),'factorisée')
assert.equal(test(xor,[0,1,2]),'dépendante')
function conditioned(xs){
  const {status}=independence({contexts:[0,1,2],fields:[0,1],rows:xs.map((x,i)=>[x[2],i,x])})
  assert.equal(status.get(2),'vide')
  return [status.get(0),status.get(1)]
}
assert.deepEqual(conditioned(xor),['dépendante','dépendante'])
const mix=[[0,0,0],[1,1,1]]
assert.equal(test(mix,[0,1]),'dépendante')
assert.deepEqual(conditioned(mix),['factorisée','factorisée'])
assert.throws(()=>independence({contexts:[0],fields:[0,1],rows:[[0,0,[1]]]}),/manquante/)
assert.throws(()=>independence({contexts:[0],fields:[0,1],rows:[[0,0,[1,0]],[0,0,[1,1]]]}),/contradictoire/)
// B54. Bornes des profils unaires avec quatre types disjoints.
let profiles=0
for(let k=1;k<=24;k++){
  const n=2*k+2
  for(const [a,b,c,d] of words([-1,0,1],4))for(let t=-2*k;t<=2*k;t++){
    const diff=(a+2*b+4*c+8*d)*n+t
    assert.equal(diff<=0,diff+d<=0)
    profiles++
  }
}
check([[1,2,4,8],[1,2,4,9]].map(ns=>ns.flatMap((n,i)=>Array(n).fill(binary[i]))),2)
console.log({tables:samples.length+supports.length+2,profiles})
