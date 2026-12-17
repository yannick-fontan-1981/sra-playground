import assert from 'node:assert/strict'
import {clocks,learnStream} from './trajectoire.mjs'
import {universe} from './univers.mjs'
import {camera} from './camera.mjs'
import {corpus} from './delais.mjs'
import {letters} from './apprentissage.mjs'

function session([family,p,shape,width,variant],swap,bound=36){
  const w=universe(family,p,shape,swap,variant,width)
  const {render}=camera(w,p,shape,swap)
  const colors=new Map()
  function image(s,t){
    const raw=JSON.stringify(render(w.obs(s),t))
    if(!colors.has(raw))colors.set(raw,'image'+colors.size)
    return colors.get(raw)
  }
  const button=a=>swap?(a==='x'?'y':'x'):a
  let current=0,tick=0
  function step(a){
    assert(letters.includes(a))
    current=w.step(current,button(a))
    return image(current,++tick)
  }
  const result=learnStream(image(current,tick),step,clocks(bound),100000)
  const {status,trace,model,survivors}=result
  assert.equal(trace.length,tick)
  // Juge externe. La caméra oscille même quand le monde ne bouge pas.
  function check(start,phase,node){
    const queue=[[start,phase,node]],seen=new Set()
    for(const [s,t,i] of queue){
      const key=[s,t,i].join('/')
      if(seen.has(key))continue
      seen.add(key)
      assert.equal(model.observations[i],image(s,t))
      for(const a of letters){
        const j=model.transitions[i][a]
        assert.notEqual(j,undefined)
        queue.push([w.step(s,button(a)),1-t,j])
      }
    }
    return seen.size
  }
  if(!model)return {status}
  const pairs=check(current,tick%2,model.current)
  if(status==='départ et avenir')check(0,0,0)
  return {family,shape,width,variant,swap,status,tick,pairs,model:model.name,remaining:survivors.length}
}
const results=corpus.flatMap(row=>[0,1].map(s=>session(row,s)))
assert.equal(results.length,18)
assert(results.every(r=>r.status==='départ et avenir'))
assert.equal(session(corpus[5],0,16).status,'hors famille')
assert.equal(results.reduce((n,r)=>n+r.tick,0),22062)
console.table(results)
console.log({runs:results.length,both:results.filter(r=>r.status==='départ et avenir').length,
  steps:results.reduce((n,r)=>n+r.tick,0)})
