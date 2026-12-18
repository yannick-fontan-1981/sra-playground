import assert from 'node:assert/strict'
import {triangle,geodesic} from './courbure-ga02.mjs'
import {ratio,bin} from './juge-ga01.mjs'

const f=(a,b)=>[bin(a),bin(b)],s=f(1,2),angles=[s,s,s]
const unit=triangle({angles,curvature:1})
ratio(unit.excess,1,2);ratio(unit.area,1,2)
assert(!triangle({angles,curvature:0}).compatible)
const third=f(1,3),flat=triangle({angles:[third,third,third],curvature:0})
assert(flat.compatible&&flat.area===null)
ratio(triangle({angles:[s,f(1,6),f(1,6)],curvature:-2}).area,1,12)
assert(!triangle({angles:[f(9,10),f(9,10),f(1,10)],curvature:1}).possible)
assert.throws(()=>triangle({angles:[1,s,s],curvature:1}),/domaine/)

const p=[s,0],q=[0,s],arc=geodesic(p,q)
assert.equal(arc.kind,'arc')
for(const x of arc.center)ratio(x,5,4)
ratio(arc.radiusSquared,17,8)
assert(arc.contains(p)&&arc.contains(q))
assert(!arc.contains([f(1,4),f(1,4)]))
const line=geodesic([0,0],p)
assert.equal(line.kind,'diameter')
assert(line.contains([f(1,4),0])&&!line.contains([f(3,4),0])&&!line.contains(q))
const point=geodesic(q,q)
assert(point.contains(q)&&!point.contains(p))
assert.throws(()=>geodesic([1,0],q),/domaine/)
// Cercle (x-5/4)^2+y^2=9/16. Seule une portion convient.
const a=[f(13,20),f(9,20)],b=[f(13,20),f(-9,20)]
assert(geodesic(a,b).contains(p))
assert(!geodesic(a,p).contains(b))
console.log(JSON.stringify({triangles:5,geodesics:5}))
