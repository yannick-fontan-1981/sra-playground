// B35–36. Témoins indépendants des identifiants des membres.
import {tips} from './pointes.mjs'
import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {atMost} from './comparateur.mjs'
import {program} from './strates.mjs'

let pairs=0,profiles=0,positions=0
for(const n of range(7)){
  const masks=range(1<<n),xs=range(n)
  const contexts=[],A=[],B=[],expected=[],empty=[]
  for(const a of masks)for(const b of masks){
    const u=xs.filter(i=>a&(1<<i)),v=xs.filter(i=>b&(1<<i))
    contexts.push([a,b])
    for(const i of u)A.push([a,b,i],[a,b,i])
    for(const i of v)B.push([a,b,i])
    if(u.length<=v.length)expected.push([a,b])
    if(!(a&b))empty.push([a,b])
  }
  const intersect=program([['W a b i,A a b i,B a b i']])({A,B})
  assert.deepEqual(atMost(contexts,A,B),expected)
  assert.deepEqual(atMost(contexts,intersect('W'),[]),empty)
  pairs+=contexts.length
}

// Égalité seule de deux fibres unaires. Les paramètres nommés
// ne changent leur différence d'effectifs que de 2k au plus.
for(let k=1;k<=32;k++){
  const n=2*k+1
  for(const a of [-1,0,1])for(const b of [-1,0,1])for(let c=-2*k;c<=2*k;c++){
    assert.equal(a*n+b*2*n+c===0,a*2*n+b*n+c===0)
    profiles++
  }
}

// Un cycle de longueur 2L contre deux cycles de longueur L.
// Chaque sommet ajouté doit avoir un correspondant, par une même bijection.
const reach=program([['R x,Start x','R y,R x,Edge x y']])
for(const depth of range(4)){
  const L=2**(depth+1)+1,U=range(2*L)
  const move=(x,d,size)=>x-x%size+(x%size+d+size)%size
  for(const size of [L,2*L]){
    const facts=reach({Start:[[0]],Edge:U.map(x=>[x,move(x,1,size)])})
    assert.equal(facts('R').some(([x])=>x===L),size===2*L)
  }
  function verify(left,right,d){
    positions++
    const radius=2**d
    for(const [i,x] of left.entries())for(const [j,y] of left.entries()){
      const a=(y-x+2*L)%(2*L)
      const b=Math.floor(right[i]/L)===Math.floor(right[j]/L)?(right[j]-right[i]+L)%L:Infinity
      const offset=(v,size)=>v<=radius?v:v<size&&v>=size-radius?v-size:null
      assert.equal(offset(a,2*L),offset(b,L))
    }
    if(!d)return
    const map=new Map()
    for(const [i,x] of left.entries())for(let t=-radius/2;t<=radius/2;t++){
      const p=move(x,t,2*L),q=move(right[i],t,L)
      if(map.has(p))assert.equal(map.get(p),q)
      map.set(p,q)
    }
    const used=new Set(map.values())
    assert.equal(used.size,map.size)
    const free=U.filter(y=>!used.has(y))
    for(const x of U)verify([...left,x],[...right,map.get(x)??free.pop()],d-1)
    assert.equal(free.length,0)
  }
  verify([0,L],[0,L],depth)
}
// Toutes les tables binaires 3 × 3, boucles permises. Les groupes
// se recouvrent sur les mêmes trois identifiants. Étoiles plus grandes.
const V=[],Arc=[],Pair=[],counts=[]
function add(vertices,edges){
  const g='g'+counts.length
  for(const p of vertices)V.push([g,p])
  for(const [p,q] of edges)Arc.push([g,p,q],[g,p,q])
  counts.push(vertices.filter(p=>edges.filter(([x])=>p===x).length===1).length)
}
for(const m of range(512))add(range(3),range(9).filter(i=>m&(1<<i)).map(i=>[Math.floor(i/3),i%3]))
for(const n of [1,2,5,13,34])add(range(n),range(n).slice(1).flatMap(i=>[[0,i],[i,0]]))
add([],[])
const expected={LE:[],GE:[],Equal:[]}
for(const [i,a] of counts.entries())for(const j of [0,1,9,73,511,512,513,514,515,516,517]){
  const p=['g'+i,'g'+j],b=counts[j]
  Pair.push(p)
  if(a<=b)expected.LE.push(p)
  if(a>=b)expected.GE.push(p)
  if(a===b)expected.Equal.push(p)
}
const actual=tips({V,Arc,Pair})
for(const k of Object.keys(expected))assert.deepEqual(actual[k].sort(),expected[k].sort())
console.log({pairs,profiles,positions,graphs:counts.length,comparisons:Pair.length})
