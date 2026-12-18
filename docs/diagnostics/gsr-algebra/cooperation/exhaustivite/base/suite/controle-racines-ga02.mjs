import assert from 'node:assert/strict'
import {isolate} from './sturm-ga02.mjs'
import {completeRoot,modulus} from './completion-ga02.mjs'
import {ratio,bin} from './juge-ga01.mjs'

const read=([n,d])=>parseInt(n,2)/parseInt(d,2)
function check(poly,left,right,roots){
  const r=isolate({poly,left,right})
  assert.equal(r.status,'complete')
  const intervals=r.roots.map(z=>z.point?[read(z.point),read(z.point)]:z.open.map(read)).sort((a,b)=>a[0]-b[0]||a[1]-b[1])
  assert.equal(intervals.length,roots.length)
  assert.equal(r.count,bin(roots.length))
  intervals.forEach(([a,b],i)=>{
    assert(a>=left&&b<=right)
    if(i)assert(intervals[i-1][1]<=a)
    assert(a===b?roots[i]===a:a<roots[i]&&roots[i]<b)
  })
}
let pairs=0
for(let a=-2;a<=2;a++)for(let b=a;b<=2;b++){
  check([a*b,-a-b,1],-1,2,[...new Set([a,b])].filter(x=>x>=-1))
  pairs++
}
check([-2,5,-4,1],0,3,[1,2])
check([2,-5,4,-1],0,2,[1,2])
check([0,0,-1,0,1],-2,2,[-1,0,1])
check([-2,0,1],-2,2,[-Math.SQRT2,Math.SQRT2])
check([1,0,1],-1,1,[])
check([1],0,1,[])
assert.equal(isolate({poly:[0],left:2,right:2}).count,'1')
assert.equal(isolate({poly:[0],left:1,right:2}).count,'infinite')
check([0,0,1],0,0,[0])
check([['-1','10'],1],0,1,[0.5])
assert.equal(isolate({poly:[0,0],left:0,right:1}).status,'all')
assert.equal(isolate({poly:[-2,5,-4,1],left:0,right:3},1).status,'interrupted')
assert.throws(()=>isolate({poly:[1],left:1,right:0}),/segment/)

for(const [a,b,digits,exact] of [[0,1,1,true],[2,1,3,false],[2,8,2,true],[1,9,2,true],[7,3,1,false],[16,1,0,true]]){
  const r=completeRoot([bin(a),bin(b)],digits)
  assert.equal(r.rational,exact)
  if(exact)assert(Math.abs(read(r.value)-Math.sqrt(a/b))<1e-12)
  let previous
  for(const [i,{lower,upper,exact:done}] of r.trace.entries()){
    const [l,d]=lower.map(x=>parseInt(x,2)),[u,e]=upper.map(x=>parseInt(x,2))
    assert.equal(d,10**i);assert.equal(d,e);assert.equal(u,l+1)
    assert(l*l*b<=a*d*d&&a*d*d<u*u*b)
    assert.equal(done,l*l*b===a*d*d)
    if(i)assert.equal(Math.floor(l/10),previous)
    previous=l
  }
}
assert.throws(()=>completeRoot(-1,1),/domaine/)
for(const [order,factor] of [[1,2],[2,1],[3,-2],[2,0]]){
  const r=modulus({order,factor,epsilon:['1','10']})
  ratio(r.delta,1,factor?(2*Math.abs(factor))**order:1)
  assert.equal(r.lipschitz===null,order>1&&factor!==0)
}
console.log(JSON.stringify({quadraticPairs:pairs,extraSegments:8,roots:6,moduli:4}))
