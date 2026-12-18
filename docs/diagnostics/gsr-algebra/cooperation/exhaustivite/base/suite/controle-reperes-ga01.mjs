import assert from 'node:assert/strict'
import {rows,seq} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'
import {change,orient,crossRatio,parallel} from './reperes-ga01.mjs'

const check=(v,expected)=>v.forEach((q,i)=>ratio(q,expected[i],1))
const axes=[[1,0],[0,1],[-1,0],[0,-1]]
const allowed=seq(8).map(i=>[String(i),axes[i%4],i>=4])
// Images des deux vecteurs de base par rotation et réflexion du carré.
for(const [i,[id,u]] of allowed.entries()){
  const v=axes[(i+(i>=4?3:1))%4]
  const r=orient({allowed,pairs:[[[1,0],u],[[0,1],v]],direction:[2,3]})
  rows(r.proof,'Allowed',[[id]])
  check(r.images[0][1],u.map((x,k)=>2*x+3*v[k]))
}
const two=orient({allowed,pairs:[[[1,0],[1,0]]],direction:[0,1]})
rows(two.proof,'Allowed',[['0'],['4']])
rows(orient({allowed:[['bad',[2,0],false]],pairs:[],direction:[1,1]}).proof,'Allowed',[])
const mirror=orient({allowed:[['r',[['11','101'],['100','101']],true]],pairs:[],direction:[0,1]})
ratio(mirror.images[0][1][0],4,5);ratio(mirror.images[0][1][1],-3,5)
const front={origin:[1,2],axes:[[0,1],[-1,0]]},world={origin:[0,0],axes:[[1,0],[0,1]]}
check(change({from:front,to:world,coordinates:[2,1]}).coordinates,[0,4])
check(change({from:front,to:world,coordinates:[2,1],vector:true}).coordinates,[-1,2])
const skew={origin:[-1,1],axes:[[2,0],[1,2]]}
const out=change({from:front,to:skew,coordinates:[2,1]})
ratio(out.coordinates[0],-1,4);ratio(out.coordinates[1],3,2)
check(change({from:skew,to:front,coordinates:out.coordinates}).coordinates,[2,1])
const flat={...world,axes:[[1,2],[2,4]]}
for(const [from,to] of [[world,flat],[flat,world]])assert.equal(change({from,to,coordinates:[1,0]}).status,'singular')
const base=seq(4).map(x=>[x,1])
for(const image of [seq(4).map(x=>[x,x+1]),seq(4).map(x=>[1,x]),seq(4).map(x=>[3-x,1])]){
  const r=crossRatio(base,image)
  assert.equal(r.status,'same')
  for(const v of r.values)ratio(v,4,3)
}
assert.equal(crossRatio(base,[[0,1],[1,1],[2,1],[4,1]]).status,'different')
assert.equal(crossRatio(base,[[0,1],[1,1],[1,1],[3,1]]).status,'undefined')
const x=[1,0,0],y=[0,1,0],z=[0,0,1]
for(const s of [-1,1]){
  const r=parallel({path:[z,x,[0,s,0],z],tangent:x})
  rows(r.proof,'Holonomy',[[]]);check(r.transport.at(-1),[0,s,0])
}
const back=parallel({path:[z,x,z],tangent:y})
rows(back.proof,'Returned',[[]])
const oblique=parallel({path:[z,[['11','101'],0,['100','101']]],tangent:x})
ratio(oblique.transport[1][0],4,5);ratio(oblique.transport[1][2],-3,5)
const anti=parallel({path:[z,[0,0,-1]],tangent:x})
rows(anti.proof,'Ambiguous',[[1]]);assert.deepEqual(anti.transport,[])
rows(parallel({path:[z,x],tangent:z}).proof,'Invalid',[[]])
console.log(JSON.stringify({orientations:9,frames:6,quadruples:5,paths:6}))
