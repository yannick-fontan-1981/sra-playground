import assert from 'node:assert/strict'
import {rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'
import {subdivide,visibility} from './segments-ga01.mjs'

const a=[0,0],b=[1,0],c=[1,1],d=[0,1]
const segments=pairs=>pairs.map(([u,v,layer='floor'],i)=>[String(i),layer,u,v])
function check(pairs,v,e,f){
  const r=subdivide(segments(pairs))
  assert.equal(r.vertices.length,v)
  assert.equal(r.graph('Edge').length,e)
  for(const [l,count] of Object.entries(f))ratio(r.faces.find(([k])=>l===k)[1],count,1)
  return r
}
const rim=[[a,b],[b,c],[c,d],[d,a]]
const square=check([...rim,[a,c],[b,d]],5,8,{floor:4})
const center=square.vertices.find(([,v])=>square.graph('Edge').filter(([,x,y])=>v===x||v===y).length===4)
for(const q of center[2])ratio(q,1,2)
check([...rim,[a,c],[b,d,'bridge']],6,6,{floor:2,bridge:0})
check([[[0,0],[4,0]],[[3,0],[1,0]],[[1,0],[3,0]]],4,3,{floor:0})
check([[[0,0],[2,0]],[[1,0],[1,1]],[[1,0],[1,0]]],4,3,{floor:0})
check([[[-1,0],[1,0]],[[0,-1],[0,1]],[[-1,-1],[1,1]]],7,6,{floor:0})
check([...rim,[[2,0],[3,0]]],6,5,{floor:1})
const off=check([[[0,0],[3,3]],[[0,2],[3,0]]],5,4,{floor:0})
for(const q of off.vertices.find(([,id])=>id>=4)[2])ratio(q,6,5)
const spec={from:a,to:[3,4],radius:5,layer:'floor',obstacles:[]}
rows(visibility(spec).proof,'Visible',[[]])
rows(visibility({...spec,radius:4}).proof,'Outside',[[]])
rows(visibility({...spec,obstacles:segments([[a,c,'bridge']])}).proof,'Visible',[[]])
rows(visibility({...spec,obstacles:segments([[a,a]])}).proof,'Block',[['0']])
// Le rayon est le segment horizontal [0,2]. Le juge coupe l'obstacle par y=0.
let cases=0,blocked=0
const points=[[-1,-1],[0,0],[0,1],[1,-1],[2,0],[3,0],[3,1]]
for(const p of points)for(const q of points){
  const [x,y]=p,[u,v]=q
  const crossing=(x*v-u*y)/(v-y)
  const hit=y===v?y===0&&Math.min(x,u)<=2&&Math.max(x,u)>=0:y*v<=0&&0<=crossing&&crossing<=2
  const r=visibility({...spec,to:[2,0],obstacles:segments([[p,q]])})
  rows(r.proof,'Visible',hit?[]:[[]]);rows(r.proof,'Block',hit?[['0']]:[])
  cases++;blocked+=+hit
}
console.log(JSON.stringify({subdivisions:7,cases,blocked,faces:4}))
