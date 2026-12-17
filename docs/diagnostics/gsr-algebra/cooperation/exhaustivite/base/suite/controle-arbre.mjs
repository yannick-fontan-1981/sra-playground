import assert from 'node:assert/strict'
import {tree} from './arbre.mjs'
import {words} from '../../passe-3/invention.mjs'
import {range} from './reductions.mjs'

let cases=0,empty=0
function check(parent,k,unary,edge){
  const r=tree(parent,k,unary,edge),support=new Set(r.support.map(String)),arcs=new Set(r.arcs.map(String))
  const valid=t=>t.every((v,i)=>unary(i,v)&&(!i||edge(parent[i],t[parent[i]],i,v)))
  const solutions=words(range(k),parent.length).filter(t=>{
    const retained=t.every((v,i)=>support.has(String([i,v]))&&(!i||arcs.has(String([parent[i],t[parent[i]],i,v]))))
    assert.equal(retained,valid(t))
    return retained
  })
  assert.equal(r.count,BigInt(solutions.length))
  assert.equal(r.impossible,!solutions.length)
  if(!solutions.length){empty++;assert.equal(r.witness.size+r.support.length+r.arcs.length,0)}
  else{
    assert.equal(r.witness.size,parent.length)
    assert(valid(parent.map((_,i)=>r.witness.get(i))))
    for(const [i,x] of r.support)assert(solutions.some(t=>t[i]===x))
    for(const [i,x,j,y] of r.arcs)assert(solutions.some(t=>t[i]===x&&t[j]===y))
  }
  cases++
}
// Toute contrainte unaire et binaire sur une arête, puis deux topologies
// à trois sommets avec toutes les matrices des deux arêtes.
for(let mask=0;mask<256;mask++){
  const bit=i=>!!(mask&(1<<i))
  check([-1,0],2,(i,x)=>bit(2*i+x),(_,x,j,y)=>bit(4+2*x+y))
  for(const p of [0,1])check([-1,0,p],2,()=>true,(_,x,j,y)=>bit(4*(j-1)+2*x+y))
}
check([-1],3,(_,v)=>v>0,()=>true)
check([-1,0,0,1,1],3,(i,v)=>i!==3||v!==1,(_,x,j,y)=>x!==y)
assert.throws(()=>tree([-1,2,1],2,()=>true,()=>true),/arbre/)
// Trois inégalités sur un triangle binaire n'ont aucune solution.
// Omettre l'arête de fermeture change la réponse.
assert.equal(tree([-1,0,1],2,()=>true,(_,x,j,y)=>x!==y).count,2n)
assert(!words([0,1],3).some(([a,b,c])=>a!==b&&b!==c&&c!==a))
const long=tree(range(80).map(i=>i-1),2,()=>true,()=>true)
assert.equal(long.count,1n<<80n)
assert.equal(long.support.length,160)
assert.equal(long.arcs.length,316)
console.log({cases,empty,count:long.count})
