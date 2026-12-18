import assert from 'node:assert/strict'
import {covering,principal} from './deformations-ga02.mjs'
import {ratio} from './juge-ga01.mjs'

const read=x=>Array.isArray(x)?parseInt(x[0],2)/parseInt(x[1],2):
  x.sqrt?Math.sqrt(read(x.sqrt)):(read(x.base)+x.sign*Math.sqrt(read(x.radicand)))/read(x.den)
const close=(a,b)=>assert(Math.abs(a-b)<1e-9)
for(const degree of [1,2,3])for(const conjugate of [true,false]){
  const r=covering({inner:1,outer:2,degree,conjugate,scale:[2,1],offset:[1,-1]})
  assert.equal(r.injective,degree===1);assert.equal(r.orientation,conjugate?-1:1)
  ratio(r.determinant.factor,(conjugate?-1:1)*5*degree**2,1)
  if(r.collision){
    const angles=r.collision.turns.map(v=>2*Math.PI*read(v))
    assert(angles[1]>angles[0]&&angles[1]<2*Math.PI)
    for(const t of angles){
      const x=Math.cos(degree*t),y=(conjugate?-1:1)*Math.sin(degree*t)
      close(2*x-y+1,read(r.collision.image[0]))
      close(x+2*y-1,read(r.collision.image[1]))
    }
  }
}
assert.throws(()=>covering({inner:0,outer:1,degree:2}),/domaine/)
const r=principal([[0,['-1','10']],[2,0]])
ratio(r.modes[0].square,4,1);ratio(r.modes[1].square,1,4)
ratio(r.modes[0].factor,2,1);ratio(r.modes[1].factor,1,2)
for(const f of [[[0,-1],[1,0]],[[0,0],[0,0]]]){
  const m=principal(f)
  assert(m.isotropic&&m.directions==='all')
  ratio(m.factor,f[1][0],1)
}
for(const f of [[[1,1],[0,1]],[[1,1],[0,0]],[[1,0],[0,2]],[[1,0],[1,1]]]){
  const m=principal(f)
  assert(!m.isotropic)
  const [a,b]=m.modes.map(mode=>{
    const dir=mode.direction.map(read),sq=read(mode.square)
    const image=f.map(row=>row[0]*dir[0]+row[1]*dir[1])
    dir.forEach((v,k)=>close(sq*v,f[0][k]*image[0]+f[1][k]*image[1]))
    close(read(mode.factor)**2,sq)
    assert(Math.hypot(...dir)>0)
    return dir
  })
  close(a[0]*b[0]+a[1]*b[1],0)
}
console.log(JSON.stringify({coverings:6,tensors:7}))
