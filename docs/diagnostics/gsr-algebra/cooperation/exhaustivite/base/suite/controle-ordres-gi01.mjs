import assert from 'node:assert/strict'
import {partial,linearize} from './ordres-gi01.mjs'

function permutations(xs){
  return xs.length?xs.flatMap(x=>permutations(xs.filter(y=>y!==x)).map(rest=>[x,...rest])):[[]]
}
const events=['p','t','c'],arcs=events.flatMap(x=>events.filter(y=>y!==x).map(y=>[x,y]))
let orders=0,protectedOrders=0
for(let m=0;m<64;m++){
  const rel=arcs.filter((_,i)=>m>>i&1)
  const extensions=permutations(events).filter(a=>rel.every(([x,y])=>a.indexOf(x)<a.indexOf(y)))
  if(!extensions.length||arcs.some(([x,y])=>extensions.every(a=>a.indexOf(x)<a.indexOf(y))&&!rel.some(([s,t])=>x===s&&y===t)))continue
  const r=partial({events,initial:[['f',0]],needs:[['c','f',1]],effects:[['p','f',1],['t','f',0]],goal:[],
    require:rel,forbid:arcs.filter(e=>!rel.includes(e))}).proof
  const safe=extensions.every(a=>{
    let v=0
    for(const x of a)if(x==='p')v=1;else if(x==='t')v=0;else if(!v)return false
    return true
  })
  assert.equal(!!r('Plan').length,safe)
  for(const [h] of r('Plan')){
    assert.deepEqual(r('Precedes').filter(([q])=>q===h).map(a=>a.slice(1)).sort(),rel.slice().sort())
    assert.deepEqual(r('Certificate').filter(([q])=>q===h),[[h,'p','f',1,'c']])
  }
  orders++;protectedOrders+=+safe
}
const empty={events:[],initial:[['f',0]],needs:[],effects:[],goal:[['f',0]]}
assert.equal(partial(empty).proof('Plan').length,1)
assert.equal(partial({...empty,goal:[['f',1]]}).proof('Plan').length,0)
assert.equal(partial({...empty,events},12).status,'interrupted')
const spec=[[0,'w','ok',1],[1,'w','ok',1],[0,'r',0,0],[1,'r',1,1]]
let histories=0,valid=0
for(const seq of permutations(['W','w','R','r'])){
  const s=seq.join('')
  if(s.indexOf('w')<s.indexOf('W')||s.indexOf('r')<s.indexOf('R'))continue
  for(const read of [0,1])for(let mask=0;mask<4;mask++){
    const k=s.replace(mask&1?'w':'!','').replace(mask&2?'r':'!','')
    const log={W:['call','w','w'],R:['call','r','r'],w:['return','w','ok'],r:['return','r',read]}
    const p=linearize({spec,start:0,history:[...k].map(a=>log[a])}).proof
    const want=['','r','w','rw','wr'].filter(w=>{
      if([...k].some(a=>a===a.toLowerCase()&&!w.includes(a)))return false
      if(w==='rw'&&k.includes('w')&&k.indexOf('w')<k.indexOf('R'))return false
      if(w==='wr'&&k.includes('r')&&k.indexOf('r')<k.indexOf('W'))return false
      return !k.includes('r')||read===Number(w==='wr')
    })
    const got=p('Valid').map(([h])=>{
      const trace=p('Replay').filter(([q])=>q===h).sort()
      const w=trace.map(row=>row[2]).join('')
      assert.equal(p('Drop').filter(([q])=>q===h).length,2-w.length)
      for(const [,j,x,u,v,y] of trace)if(x==='r'){
        assert.equal(v,Number(w==='wr'));assert.equal(u,y)
      }
      return w
    })
    assert.deepEqual(got.sort(),want.sort())
    histories++;valid+=got.length
  }
}
assert.equal(linearize({spec,start:0,history:[]}).proof('Valid').length,1)
const pending=[['call','a','w'],['call','b','r'],['return','b',1]]
assert.equal(linearize({spec,start:0,history:pending},3).status,'interrupted')
console.log(JSON.stringify({orders,protectedOrders,histories,valid}))
