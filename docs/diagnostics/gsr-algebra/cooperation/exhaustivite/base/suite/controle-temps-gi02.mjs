import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {temporal} from './temps-gi02.mjs'
const stats={graphs:0,answers:0,partitions:0}
const bit=(m,i)=>!!(m&(1<<i))
const base={initial:[0],actions:['a'],atoms:['p','q']}
function run(edges,facts,queries,agents=[],ticks=[0]){
  const size=edges.length,responses=edges.map((ys,x)=>[x,'a',ys])
  const r=temporal({...base,size,responses,facts,queries,agents,ticks})
  const rows=r.proof('Answer')
  assert.equal(rows.length,size*queries.length)
  return (i,x)=>{
    const found=rows.filter(([j,y])=>i===j&&x===y)
    assert.equal(found.length,1)
    stats.answers++
    return Boolean(found[0][2])
  }
}
const ops=['EX','AX','EF','AF','EG','AG','EU','AU','holdA','holdE']
const goals=ops.map(op=>op.endsWith('U')?[op,'q','p']:[op,'p'])
for(const m of range(16))for(const a of range(4)){
  const edges=range(2).map(i=>range(2).filter(j=>bit(m,i*2+j)))
  const p=x=>bit(a,x),q=x=>x===0
  const fact=range(2).filter(p).map(i=>['p',i])
  const queries=[...goals,...goals.map(f=>['not',f]),['and','p','q'],['or','p','q']]
  const val=run(edges,[...fact,['q',0]],queries,[],[0,1,2])
  for(const s of [0,1]){
    // Deux arcs suffisent à garantir une répétition sur deux états.
    let paths=[[s]]
    for(let j=0;j<2;j++)paths=paths.flatMap(path=>{
      const x=path.at(-1)
      return (edges[x].length?edges[x]:[x]).map(y=>[...path,y])
    })
    ops.forEach((op,i)=>{
      const predicate=path=>op.endsWith('X')?p(path[1]):op.endsWith('F')?path.some(p):
        op.endsWith('U')?path.some((x,k)=>p(x)&&path.slice(0,k).every(q)):path.every(p)
      const expected=(op[0]==='A'||op==='holdA')?paths.every(predicate):paths.some(predicate)
      assert.equal(val(i,s),expected,op)
      assert.equal(val(i+ops.length,s),!expected)
    })
    assert.equal(val(20,s),p(s)&&q(s))
    assert.equal(val(21,s),p(s)||q(s))
  }
  stats.graphs++
}
const branch=run([[0,1],[1]],[['p',1]],[['AG',['EF','p']],['AF','p']])
assert(branch(0,0)&&!branch(1,0))
const door=run([[1],[2],[]],[['q',0],['q',1],['p',2]],
  [['AU','q','p'],['holdA','q'],['holdA',['not','p']]],[],[0,1])
assert(door(0,0)&&door(1,0)&&!door(1,1)&&door(2,0))
// Clôture indépendante par parcours des signaux de deux agents.
const signals=['aaa','aab','aba','abb','abc'].map(s=>[...s])
for(const a of signals)for(const b of signals){
  const p=x=>x!==2
  const val=run([[],[],[]],[['p',0],['p',1]],[['K','A','p'],['everyone','p'],['common','p'],
    ['everyone',['everyone','p']]], [['A',a],['B',b]])
  const linked=x=>range(3).filter(y=>a[x]===a[y]||b[x]===b[y])
  for(const x of range(3)){
    const visited=new Set([x])
    for(const y of visited)for(const z of linked(y))visited.add(z)
    assert.equal(val(0,x),range(3).filter(y=>a[x]===a[y]).every(p))
    assert.equal(val(1,x),linked(x).every(p))
    assert.equal(val(2,x),[...visited].every(p))
    assert.equal(val(3,x),linked(x).every(y=>linked(y).every(p)))
    if(a.join('')==='aab'&&b.join('')==='abb'&&x===0)
      assert(val(1,x)&&!val(2,x)&&!val(3,x))
  }
  stats.partitions++
}
const publicSignal=run([[],[],[]],[['p',0],['p',1]],[['common','p']],
  [['A',[...'aab']],['B',[...'aab']]])
assert(publicSignal(0,0)&&publicSignal(0,1)&&!publicSignal(0,2))
const histories=run([[1],[2],[3],[],[5],[6],[7],[]],[['p',1],['p',6]],
  [['K','me',['AF','p']],['AF',['K','me','p']],['holdE',['K','me','p']]],
  [['me',[...'01230123']]],[0,1])
for(const x of [0,4])assert(histories(0,x)&&!histories(1,x)&&!histories(2,x))
assert.equal(temporal({...base,size:1,responses:[],facts:[],queries:goals}).status,'unknown')
assert.throws(()=>run([[]],[],[['K','absent','p']]),/agent/)
assert.throws(()=>run([[]],[],['p'],[['a',[]]]),/incomplet/)
assert.throws(()=>run([[]],[],[['wrong','p']]),/formule/)
console.log(JSON.stringify(stats))
