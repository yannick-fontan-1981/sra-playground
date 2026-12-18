import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {contrast,factorial} from './contrastes-ga08.mjs'

function reset(read){
  return {mode:'same',session:'lab',start:'base',send(q){
    assert(q.reset)
    return {...q,executed:q.action,reading:read(q)}
  }}
}
let waits=0
for(const m of seq(16)){
  const initial=m&1,passive=m>>1&1,wait=m>>2&1,act=m>>3&1
  const t=contrast(reset(q=>{
    assert.equal(q.payload.window,5)
    return {passive,wait,act}[q.action]
  }),{initial,action:'go',window:5})
  rows(t.effects,'Spontaneous',passive===initial?[]:[[initial,passive]])
  rows(t.effects,'WaitEffect',passive===wait?[]:[[passive,wait]])
  rows(t.effects,'ActionEffect',act===wait?[]:[[wait,act]])
  rows(t.effects,'AgainstPassive',act===passive?[]:[[passive,act]])
  waits+=t.effects('WaitEffect').length
}
const pop=x=>x?1+pop(x&(x-1)):0
let pairs=0,interactions=0
function check(ys,bound){
  const factors=['x','y','z'].slice(0,Math.log2(ys.length))
  const run=factorial(reset(q=>{
    const vector=new Map(q.payload)
    const n=factors.reduce((s,k,i)=>s+vector.get(k)*2**i,0)
    assert.equal(String(n),q.action)
    return ys[n]
  }),{factors,bound,limit:ys.length})
  rows(run.proof,'Complete',[[]])
  const effects=[],cross=[]
  for(const l of seq(ys.length))for(const h of seq(ys.length))if(l!==h&&(l&h)===l){
    const value=ys.reduce((sum,y,t)=>(l&t)===l&&(t&h)===t?sum+y*(-1)**pop(h^t):sum,0)
    if(pop(l^h)===1)effects.push([l,factors[Math.log2(l^h)],h,value])
    else cross.push([l,h,value])
  }
  rows(run.effects,'Effect',effects);rows(run.effects,'Interaction',cross)
  pairs+=effects.length;interactions+=cross.length
  return run
}
for(const m of seq(16)){
  const r=check(seq(4).map(i=>m>>i&1),1)
  assert.equal(r.roles('Joint').length,m===8?2:0)
  assert.equal(r.roles('Substitute').length,m===14?2:0)
}
for(const m of seq(8))check(seq(8).map(i=>(m*3+i*i)%5-2),2)
const spec={factors:['p','q'],limit:4}
const partial=factorial(reset(q=>1),{...spec,limit:3})
rows(partial.proof,'Complete',[]);rows(partial.effects,'Interaction',[])
assert.equal(partial.effects('Effect').length,2)
assert.equal(partial.status,'budget')
const wrong=reset(()=>0)
wrong.send=q=>({...q,executed:q.action,start:'changed',reading:0})
const drift=factorial(wrong,spec)
assert.equal(drift.status,'different-context');assert.equal(drift.log.length,1)
rows(drift.effects,'Result',[])
const out=factorial(reset(()=>2),spec)
rows(out.proof,'Invalid',[[]]);rows(out.effects,'Result',[])
assert.equal(factorial(reset(()=>0),spec,3).status,'interrupted')
console.log(JSON.stringify({waits,plans:24,pairs,interactions}))
