import assert from 'node:assert/strict'
import {identifyGrid} from './contextes-grille.mjs'
import {range} from './reductions.mjs'

let runs=0,tests=0,multiple=0,active=0,uniquePitch=0
// Le juge travaille sur les cellules logiques avant l'agrandissement.
function check(cells,cols,pitch,ox,oy,neighbors){
  const w=ox+cols*pitch+1,h=oy+cells.length/cols*pitch+1
  const image=range(h).map(()=>Array(w).fill(0))
  const lookup=new Map(),pixels=cells.map(()=>[])
  for(const [i,c] of cells.entries())if(c)for(const u of range(pitch))for(const v of range(pitch)){
    const x=ox+i%cols*pitch+u,y=oy+Math.floor(i/cols)*pitch+v
    image[y][x]=c
    lookup.set(y*w+x,i)
    pixels[i].push(y*w+x)
  }
  function part(p){
    const reached=new Set([lookup.get(p)])
    for(const i of reached)if(neighbors)for(const [j,c] of cells.entries()){
      const dx=Math.abs(i%cols-j%cols),dy=Math.abs(Math.floor(i/cols)-Math.floor(j/cols))
      if(c===cells[i]&&(neighbors===4?dx+dy===1:Math.max(dx,dy)===1))reached.add(j)
    }
    return [...reached].flatMap(i=>pixels[i]).sort((a,b)=>a-b)
  }
  const left=new Set(lookup.keys())
  const r=identifyGrid(image,p=>{
    assert(left.has(p))
    const block=part(p)
    for(const q of block)assert(left.delete(q))
    return block
  })
  assert.equal(r.status,'identifié')
  for(const p of lookup.keys())assert.equal(r.answer.get(p),part(p).join(','))
  assert(r.alternatives.some(a=>a.pitch===pitch&&a.neighbors===neighbors&&a.ox===ox%pitch&&a.oy===oy%pitch))
  assert(r.trace.length<r.initial)
  if(r.alternatives.length>1)multiple++
  if(new Set(r.alternatives.map(a=>a.pitch)).size===1)uniquePitch++
  if(r.trace.length)active++
  tests+=r.trace.length
  runs++
  return r
}
for(let mask=1;mask<64;mask++)for(const p of [1,2,3])for(const k of [0,4,8])
  check(range(6).map(i=>(mask>>i)&1),3,p,mask%p,(mask>>1)%p,k)
assert.deepEqual([runs,tests,active,multiple,uniquePitch],[567,537,537,404,279])
console.log({runs,tests,active,multiple,uniquePitch})
for(const k of [0,4]){
  const r=check([1,1,1],3,1,0,0,k)
  assert.equal(r.trace.length,1)
  assert.equal(new Set(r.answer.values()).size,k?1:3)
}
check([1,2,2,1],2,2,1,1,8)
assert.equal(identifyGrid([[1,1,1]],()=>[]).status,'hors famille')
