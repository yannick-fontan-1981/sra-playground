import assert from 'node:assert/strict'
import {potential,gluing} from './recollement-ga03.mjs'
import {ratio} from './juge-ga01.mjs'
import {rows} from './juge-gi03.mjs'
let gradients=0,covers=0
for(let i=0;i<=3;i++)for(let j=0;j<=3;j++)for(const a of [-2,1]){
  const P=i?[[i-1,j,i*a]]:[],Q=j?[[i,j-1,j*a]]:[]
  const r=potential(P,Q)
  assert(r.compatible)
  if(i||j){
    assert.deepEqual(r.terms.map(([x,y])=>[x,y]),[[i,j]])
    ratio(r.terms[0][2],a,1)
  }
  assert(!potential([...P,[0,1,1]],Q).compatible)
  gradients++
}
assert(!potential([[0,1,1]],[]).compatible)
assert(potential([[0,1,1]],[[1,0,1]]).compatible)
assert(potential([[0,1,2],[0,1,-1]],[[1,0,1]]).compatible)
const chart=(left,right,p)=>({left,right,polys:[p]})
for(const a of [-1,0,1])for(const b of [-1,0,1])for(const x of [0,1])for(const y of [0,1]){
  const r=gluing([chart(null,a,[x]),chart(b,null,[y,0])])
  rows(r.proof,'Cover',a>b?[[]]:[])
  rows(r.proof,'Unique',a>b&&x===y?[[]]:[])
  assert.equal(!!r.global,a>b&&x===y)
  covers++
}
const abs={left:null,right:1,cuts:[0],polys:[[0,-1],[0,1]]}
rows(gluing([abs,chart(0,null,[0,1])]).proof,'Unique',[[]])
rows(gluing([abs,chart(-1,null,[0,1])]).proof,'Unique',[])
rows(gluing([{...abs,right:null,polys:[[1],[2]]}]).proof,'Break',[[0,1]])
rows(gluing([chart(null,0,[1]),chart(-1,1,[1]),chart(0,null,[1])]).proof,'Unique',[[]])
rows(gluing([]).proof,'Cover',[])
assert.throws(()=>gluing([chart(1,0,[1])]))
console.log(JSON.stringify({gradients,covers,piecewise:3}))
