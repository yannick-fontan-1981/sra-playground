import assert from 'node:assert/strict'
import {realize,rigidity,extend} from './structures-ga02.mjs'
import {ratio} from './juge-ga01.mjs'
import {seq} from './juge-gi03.mjs'
const read=([n,d])=>parseInt(n,2)/parseInt(d,2)
const dist=(p,q)=>p.reduce((s,x,i)=>s+(x-q[i])**2,0)
const distances=v=>v.map(p=>v.map(q=>dist(p,q)))
function check(squared,dimension,minimum){
  const r=realize({squared,dimension})
  assert.equal(r.status,minimum>dimension?'dimension':'realized')
  assert.equal(r.minimum,minimum)
  for(const [i,row] of squared.entries())for(const [j,d] of row.entries()){
    const actual=r.columns.reduce((s,{numerators:v,radicand:w})=>
      s+(read(v[i])-read(v[j]))**2/read(w),0)
    assert(Math.abs(actual-d)<1e-9)
  }
}
const square=[[0,0],[1,0],[1,1],[0,1]],bars=[[0,1],[1,2],[2,3],[3,0]]
const tetra=seq(4).map(i=>seq(4).map(j=>+(i!==j)))
check(tetra,2,3);check(tetra,3,3);check(distances(square),2,2)
check(distances([[0],[0],[2],[-2]]),1,1);check([[0]],0,0)
for(const squared of [[[0,1],[2,0]],[[0,1,9],[1,0,1],[9,1,0]],[[0,0,1],[0,0,4],[1,4,0]]])
  assert.equal(realize({squared,dimension:3}).status,'impossible')
const checkBars=(points,edges,free,convex)=>{
  const r=rigidity({points,bars:edges})
  assert.equal(r.degrees,free)
  assert.equal(!!r.finite,convex)
  if(convex)assert.equal(r.finite.unique,free===0)
  for(const motion of r.fit.kernel){
    for(const [i,j] of edges){
      const sum=[0,1].reduce((s,k)=>s+(points[i][k]-points[j][k])*
        (read(motion[2*i+k])-read(motion[2*j+k])),0)
      assert(Math.abs(sum)<1e-9)
    }
  }
}
checkBars(square,bars,1,true)
checkBars(square,[...bars,[2,0]],0,true)
checkBars(square,[...bars,[0,2],[3,1]],0,false)
checkBars([[0,0],[5,0],[8,4],[3,4]],bars,1,true)
checkBars([[0,0],[1,0],[2,0]],[[0,1],[1,2],[2,0]],1,false)
checkBars([[0,0],[0,0]],[[0,1]],2,false)
const edges=[[0,1,1],[1,2,1]]
const line=extend({size:3,edges,anchors:[[0,[0]],[2,[2]]]})
assert(line.unique);ratio(line.values[1][0],1,1);ratio(line.energy,2,1)
const loose=extend({size:3,edges,anchors:[]})
assert(!loose.unique);assert.equal(loose.kernel.length,1)
for(const x of loose.kernel[0])ratio(x,1,1)
const two=extend({size:5,width:2,edges:[[0,1,2],[1,2,1],[2,3,0],[3,4,1]],anchors:[[0,[0,3]],[2,[3,0]]]})
assert.equal(two.kernel.length,1)
ratio(two.values[1][0],1,1);ratio(two.values[1][1],2,1);ratio(two.energy,12,1)
assert.throws(()=>extend({size:2,anchors:[],edges:[[0,1,-1]]}),/domaine/)
console.log(JSON.stringify({embeddings:5,obstructions:3,frameworks:6,energies:3}))
