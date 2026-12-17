import assert from 'node:assert/strict'
import {sensor} from './capteurs-actifs.mjs'

const frames=[[[0,0,0]],[[0,0,1]],[[1,1,0]],[[1,1,1]]]
const s=sensor([...frames,frames[0]])
assert.equal(s.sites,2)
assert.equal(s.cost,2)
for(const f of frames){
  const r=s.observe((x,y)=>f[y][x])
  assert.deepEqual(r.frame,f)
  assert.equal(r.reads,2)
}
assert.equal(s.observe(()=>9).status,'hors modèle')
// Un pixel non consulté peut invalider le choix dans un monde hors famille.
const u=sensor([frames[0],frames[1]])
const outside=[[1,0,1]]
assert.notDeepEqual(u.observe((x,y)=>outside[y][x]).frame,outside)
assert.equal(sensor([frames[0]]).observe(()=>assert.fail()).reads,0)
