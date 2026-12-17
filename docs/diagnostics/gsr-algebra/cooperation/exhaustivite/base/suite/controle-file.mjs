import assert from 'node:assert/strict'
import {derive} from './file.mjs'
import {diagnose} from './interfaces.mjs'
import {table,ids,answers} from './banc-continu.mjs'

let nodes=0,edges=0,guaranteed=0
function check(start,labels,tests){
  const ref=diagnose(start,labels,tests)
  const {status,result,readings}=derive(start,labels,tests,256)
  assert.equal(status,Number.isFinite(ref.cost)?'garanti':'impossible')
  if(status==='garanti')guaranteed++
  const cells=new Map(),unique=new Set(),projection=new Map()
  for(const [b,i,s] of result('Cell')){
    if(!cells.has(b))cells.set(b,[])
    assert.equal(cells.get(b)[i],undefined)
    cells.get(b)[i]=s
  }
  const win=new Set(result('Win').flat())
  const lost=new Set(result('Lost').flat())
  const good=new Set(result('Good').map(row=>JSON.stringify(row)))
  const branches=new Map()
  for(const [b,a,e,j] of result('Branch')){
    const key=JSON.stringify([b,a,e%readings.size])
    assert(!branches.has(key))
    branches.set(key,j)
  }
  for(const [id,v] of cells){
    assert.equal(Object.keys(v).length,start.length)
    assert(!unique.has(String(v)))
    unique.add(String(v))
    const key=[...new Set(v.filter(i=>i!==-1))].sort((a,b)=>a-b).join(',')
    projection.set(id,key)
    assert.equal(win.has(id),!key||ref.policy.has(key))
    assert.equal(lost.has(id),!win.has(id))
  }
  assert.deepEqual(new Set([...projection.values()].filter(Boolean)),new Set(ref.nodes.keys()))
  assert.equal(projection.get(0),ref.root)
  assert.deepEqual(result('Closed'),[[cells.size-1]])
  for(const [id,b] of projection)if(b){
    for(const {name,edges:out} of ref.nodes.get(b).choices){
      const dest=new Map(out.map(([v,t])=>[readings.get(v),t]))
      const k=JSON.stringify([id,name])
      assert.equal(good.delete(k),out.every(([,t])=>ref.policy.has(t)))
      for(const o of readings.values()){
        const key=JSON.stringify([id,name,o])
        assert.equal(projection.get(branches.get(key)),dest.get(o)??'')
        assert(branches.delete(key))
        edges++
      }
    }
  }
  assert.equal(branches.size+good.size,0)
  nodes+=cells.size
  return cells.size
}

const limit=Number(process.argv[2]??4096)
for(let i=0;i<limit;i++)
  check(ids,answers,{x:table(i&7,(i>>3)&7),y:table((i>>6)&7,i>>9)})
console.log({limit,nodes,edges,guaranteed})
if(limit===4096)assert.deepEqual([nodes,edges,guaranteed],[31052,80372,3144])
assert.equal(derive(ids,answers,{x:table(1,0)},0).status,'interrompu')
assert.throws(()=>derive(ids,answers,{x:[]},100),/transition/)
// États qui fusionnent, plusieurs questions identiques, lecture tardive.
check([0,1,2],[0,0,1,0],{a:[[0,3],[0,3],[0,2],[1,3]]})
check([0],[1],{x:[[1,0]]})
// 2^n vecteurs, y compris la branche vide.
for(let n=2;n<=4;n++){
  const s=Array.from({length:n},(_,i)=>i)
  const cuts=Object.fromEntries(s.map(i=>['test'+i,s.map(j=>[Number(i===j),j])]))
  // Une lecture constante rend aussi la branche vide explicite.
  cuts.silent=s.map(i=>[0,i])
  assert.equal(check(s,s,cuts),2**n)
}
