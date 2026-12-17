import assert from 'node:assert/strict'
import {matching} from './couplage.mjs'
import {range} from './reductions.mjs'

let ambiguous=0,cases=0,injections=0,rerouted=0
function check(n,m,edge,expected){
  const X=range(n),Y=range(m)
  const r=matching(X,Y,edge)
  const pairs=r('Pair')
  const left=new Set(pairs.map(p=>p[0])),right=new Set(pairs.map(p=>p[1]))
  assert.equal(left.size,pairs.length)
  assert.equal(right.size,pairs.length)
  for(const [x,y] of pairs)assert(edge(x,y)&&X.includes(x)&&Y.includes(y))
  // Certificat dual. Une couverture de même taille borne tout couplage.
  const A=new Set(r('Deficit').flat()),B=new Set(r('Neighbor').flat())
  for(const y of Y)assert.equal(B.has(y),X.some(x=>A.has(x)&&edge(x,y)))
  assert.equal(n-A.size+B.size,pairs.length)
  if(expected!==undefined)assert.equal(pairs.length,expected)
  for(const [key,v] of Object.entries({Injection:n===pairs.length,Impossible:n!==pairs.length,
    Bijection:n===pairs.length&&n===m,NotBijective:n!==pairs.length||n!==m}))
    assert.equal(r(key).length,Number(v))
  if(r('Start').some(([,d])=>d>0))rerouted++
  if(n===pairs.length)injections++
  cases++
  return r
}
// Juge par parcours des affectations partielles sur les petits graphes.
for(const n of [1,2,3])for(const m of [1,2,3])for(let mask=0;mask<2**(n*m);mask++){
  const edge=(x,y)=>!!(mask&(1<<(x*m+y)))
  const support=new Set(),path=[]
  let complete=0
  function best(x,taken,assigned=0){
    if(x===n){
      if(assigned===n){complete++;for(const arc of path)support.add(arc)}
      return 0
    }
    let size=best(x+1,taken,assigned)
    for(let y=0;y<m;y++)if(!(taken&(1<<y))&&edge(x,y)){
      path.push(x*m+y)
      size=Math.max(size,1+best(x+1,taken|(1<<y),assigned+1))
      path.pop()
    }
    return size
  }
  const r=check(n,m,edge,best(0,0))
  assert.deepEqual(new Set(r('Support').map(([x,y])=>x*m+y)),support)
  assert.equal(r('Ambiguous').length,Number(complete>1))
  if(complete>1){
    ambiguous++
    const [x]=r('Change')[0]
    const y=new Map(r('Pair')).get(x)
    const other=matching(range(n),range(m),(a,b)=>edge(a,b)&&(a!==x||b!==y))
    assert.equal(other('Injection').length,1)
    assert.notEqual(new Map(other('Pair')).get(x),y)
  }
}
assert.deepEqual([cases,injections,rerouted,ambiguous],[682,311,112,131])
console.log({cases,injections,rerouted,ambiguous})
// Dernier acteur limité à la cible 0. Toute la chaîne doit se décaler.
const chain=check(8,8,(x,y)=>x===7?y===0:y===x||y===x+1,8)
assert(chain('Start').some(([q,d])=>q===7&&d===7))
const gap=check(4,4,(x,y)=>x===3||y<2,3)
assert.equal(gap('Deficit').length,3)
assert.equal(gap('Neighbor').length,2)
assert.throws(()=>matching([0],[1],()=>null),/inconnue/)
