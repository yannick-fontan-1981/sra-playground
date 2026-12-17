import assert from 'node:assert/strict'
import {unifyTerms} from './termes.mjs'
import {unfold} from './depliage.mjs'
import {range} from './reductions.mjs'
const variable=v=>({variable:v})
let largest
for(const n of range(10)){
  // Xi = f(Yi+1,Yi+1), Xn = a, puis Xi = Yi pour i > 0.
  const xs=range(n+1).map(i=>variable('x'+i)),ys=range(n).map(i=>variable('y'+(i+1)))
  const left=['T',...xs,...xs.slice(1)]
  const right=['T',...ys.map(y=>['f',y,y]),'a',...ys]
  const s=unifyTerms(left,right)
  assert(s.matched)
  const count=2**(n+1)-1
  const result=unfold(s,0,'x0',count)
  assert.equal(result.status,'complet')
  const nodes=new Map(result.occurrences)
  assert.equal(nodes.size,count)
  assert.equal(new Set(nodes.values()).size,n+1)
  assert.equal(result.edges.length,count-1)
  const links=new Map(result.edges.map(([i,j,k])=>[[i,j].join(),k]))
  const labels=new Map(s.labels)
  let next=0
  function inspect(t,depth){
    assert.equal(t,next++)
    assert.deepEqual(JSON.parse(labels.get(nodes.get(t))),depth?['f',2]:['a',0])
    if(depth)for(const i of [0,1])inspect(links.get([t,i].join()),depth-1)
  }
  inspect(0,n)
  if(count>1)assert.deepEqual(unfold(s,0,'x0',count-1),{status:'interrompu'})
  largest={n,shared:n+1,expanded:count}
}
const y=variable('y')
const free=unifyTerms(variable('x'),['R',y,'a',y])
const tree=unfold(free,0,'x',4)
assert.equal(tree.occurrences.length,4)
assert.equal(new Map(tree.occurrences).get(1),new Map(tree.occurrences).get(3))
assert.throws(()=>unfold(unifyTerms('a','b'),0,'x',1),/refusée/)
console.log(largest)
