import assert from 'node:assert/strict'
import {hull,voronoi,strip} from './regions-ga02.mjs'
import {ratio} from './juge-ga01.mjs'
import {rows} from './juge-gi03.mjs'
const read=([n,d])=>parseInt(n,2)/parseInt(d,2)
const points=[[0,0],[2,0],[0,2]]
function verify(set,target,inside){
  const r=hull({points:set,target})
  assert.equal(r.status,inside?'inside':'outside')
  const w=r.weights.map(read)
  assert(w.every(t=>t>=0)&&Math.abs(w.reduce((s,x)=>s+x,0)-1)<1e-9)
  const p=target.map((_,i)=>w.reduce((s,t,k)=>s+t*set[r.support[k]][i],0))
  if(inside)assert.deepEqual(p,target)
  else{
    const test=x=>x.reduce((s,t,i)=>s+t*read(r.normal[i]),-read(r.bound))
    assert(set.every(x=>test(x)<1e-9)&&test(target)>0)
    assert(Math.abs(test(p))<1e-9)
  }
  return r
}
verify(points,[1,1],true)
const r=verify(points,[2,2],false)
for(const x of r.normal)ratio(x,1,1)
ratio(r.bound,2,1)
verify([[0],[0],[2]],[1],true)
verify([[0,0,0],[1,0,0]],[0,0,1],false)
verify([[0,0],[4,0],[0,4]],[1,1],true)
assert.equal(hull({points,target:[0,0]},1).status,'interrupted')
const map=voronoi([...points,[2,0]])
assert.equal(map.walls.length,6)
for(const cell of map.cells)assert.equal(cell.length,3)
for(const x of [-1,0,1,2])for(const y of [-1,0,1,2]){
  const d=[...points,[2,0]].map(([u,v])=>(x-u)**2+(y-v)**2)
  const near=d.flatMap((v,i)=>v===Math.min(...d)?[i]:[])
  const p=map.query([x,y])
  rows(p,'Nearest',near.map(i=>[i]))
  rows(p,'Tie',near.flatMap((i,k)=>near.slice(k+1).map(j=>[i,j])))
}
const east={height:1,direction:[1,0]},west={height:1,direction:[-1,0]}
const turn=(to,length=3,directed=true)=>strip({length,width:2,from:east,to,directed})
assert(turn(east).connected)
assert.deepEqual(turn({height:1,direction:[0,1]}).legal,[true,false])
assert(!turn(west).connected&&turn(west,3,false).connected)
assert(turn(west,2).fullTurn)
assert(turn({height:1,direction:[4,3]}).connected)
assert(!turn({height:0,direction:[4,3]}).connected)
assert.throws(()=>turn({height:1,direction:[0,0]}),/domaine/)
console.log(JSON.stringify({hulls:5,queries:16,poses:7}))
