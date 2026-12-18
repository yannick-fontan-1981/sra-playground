import assert from 'node:assert/strict'
import {topology} from './cellules-ga03.mjs'
import {field} from './corps-ga02.mjs'
import {seq} from './juge-gi03.mjs'
const bit=i=>1n<<BigInt(i)
const word=xs=>xs.reduce((w,i)=>w^bit(i),0n)
// Juge indépendant par pivot de poids faible sur des entiers, avec contrôle des incidences.
function verify(d,cubes,expected){
  const {proof,cells,betti}=topology(d,cubes)
  assert.deepEqual(betti.map(s=>parseInt(s,2)),expected)
  const inDim=k=>cells.flatMap((cell,i)=>cell.axes.length===k?[i]:[])
  const boundary=i=>word(cells[i].boundary)
  const face=(A,B)=>B.axes.every(i=>A.axes.includes(i))&&A.point.every((x,i)=>
    B.point[i]===x||A.axes.includes(i)&&!B.axes.includes(i)&&B.point[i]===x+1)
  for(const [i,c] of cells.entries()){
    const faces=inDim(c.axes.length-1).filter(j=>face(c,cells[j]))
    assert.equal(faces.length,2*c.axes.length)
    assert.equal(word(faces),boundary(i))
    assert.equal(faces.reduce((v,j)=>v^boundary(j),0n),0n)
  }
  for(const k of seq(d+1)){
    const basis=new Map()
    function insert(x){
      while(x){
        const lead=x&-x
        if(!basis.has(lead)){basis.set(lead,x);return true}
        x^=basis.get(lead)
      }
      return false
    }
    for(const i of inDim(k+1))insert(boundary(i))
    const dim=basis.size
    for(const [degree,id] of proof('Generator'))if(degree===k){
      const cycle=proof('Representative').filter(([,i])=>i===id).map(([,,j])=>j)
      assert(cycle.every(j=>cells[j].axes.length===k))
      assert.equal(cycle.reduce((v,i)=>v^boundary(i),0n),0n)
      assert(insert(word(cycle)))
    }
    assert.equal(basis.size,dim+expected[k])
    basis.clear()
    for(const i of inDim(k))insert(boundary(i))
    assert.equal(inDim(k).length-basis.size-dim,expected[k])
  }
  return {cells,proof,inDim}
}
const grid=seq(3).flatMap(i=>seq(3).map(j=>[i,j]))
const ring=grid.filter(([x,y])=>x!==1||y!==1)
const solid=grid.flatMap(([x,y])=>seq(3).map(z=>[x,y,z]))
const shell=solid.filter(p=>p.some(x=>x!==1))
const torus=solid.filter(([x,y])=>x!==1||y!==1)
verify(2,[],[0,0,0])
verify(2,grid,[1,0,0])
verify(2,[[0,0],[1,1],[1,1]],[1,0,0])
verify(2,[[0,0],[-2,0]],[2,0,0])
verify(3,solid,[1,0,0,0])
verify(3,shell,[1,0,1,0])
verify(3,torus,[1,1,0,0])
verify(3,[...shell,...torus.map(([x,y,z])=>[x+5,y,z])],[2,1,1,0])
const {cells,proof,inDim}=verify(2,ring,[1,1,0])
const F=field({elements:['0','1'],zero:'0',one:'1',add:[['0','1'],['1','0']],mul:[['0','0'],['0','1']]})
const matrix=k=>inDim(k-1).map(i=>inDim(k).map(j=>cells[j].boundary.includes(i)?'1':'0'))
const cycle=proof('Representative').filter(([k])=>k===1).map(([,,i])=>i)
const z=F.quotient(matrix(1),matrix(2),inDim(2).length,inDim(1).map(i=>[cycle.includes(i)?'1':'0']),1)
assert(!z.noncycles.length&&z.proof('Nonzero').length===1)
assert.throws(()=>topology(2,[[1,1,1]]))
console.log(JSON.stringify({complexes:9,ring:cycle.length,denseCrossCheck:true}))
