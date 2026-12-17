import assert from 'node:assert/strict'
import {projections,gate,evaluate} from './expressions.mjs'
import {words} from '../../passe-3/invention.mjs'
import {discover} from './interventions.mjs'

const rows=words([0,1],2),ops=[...projections(2),gate(7)]
function trial(mask,budget=2,limit=6){
  const reward=i=>(mask>>i)&1
  function episode([x,y]){
    let state=0,t=0
    function step(a){
      if(a!==null)state=2*state+a
      return ++t===5?reward(state):undefined
    }
    for(const action of [x,null,null,y])assert.equal(step(action),undefined)
    return step(null)
  }
  const played=[]
  const run=r=>{played.push(r.join(''));return episode(r)}
  const initial=[0,3].map(i=>[i,run(rows[i])])
  const a=discover(rows,ops,initial,run,budget,limit)
  assert.equal(played.length,new Set(played).size)
  assert.equal(played.length,2+a.queries.length)
  assert(a.queries.length<=budget)
  if(a.status!=='vérifié'){
    assert(!a.tree&&a.choice===undefined)
    return a
  }
  assert.equal(played.length,4)
  rows.forEach((r,i)=>assert.equal(evaluate(a.tree,r),reward(i)))
  if(mask)assert.equal(episode(rows[a.choice]),1)
  else assert.equal(a.choice,-1)
  for(const x of [0,1]){
    let dependent=false
    for(const i of x?[0,2]:[0,1]){
      const j=i+(x?1:2),delta=reward(j)-reward(i)
      const match=([k,l,h])=>k===x&&i===l&&j===h
      assert.equal(a.gain.some(match),delta===1)
      assert.equal(a.loss.some(match),delta===-1)
      if(delta)dependent=true
    }
    assert.equal(a.depends.includes(x),dependent)
  }
  return a
}
const runs=Array.from({length:16},(_,mask)=>trial(mask))
assert(runs.every(a=>a.status==='vérifié'))
assert.deepEqual(runs[10].queries[0].i,runs[12].queries[0].i)
assert.notEqual(runs[10].queries[0].y,runs[12].queries[0].y)
assert.equal(runs[8].queries[1].reason,'audit')
assert.equal(trial(8,2,0).status,'hors modèle')
assert.equal(trial(8,1).status,'incomplet')
assert.equal(trial(6,0).status,'incomplet')
assert.throws(()=>discover(rows,ops,[],()=>undefined,4,6),/observation/)
// Une intervention gagnante commune peut coexister avec des lois distinctes.
const shared=discover(rows,projections(2),
  [[0,0]],r=>r[0],3,0)
assert.equal(shared.queries[0].reason,'loi')
assert.equal(shared.status,'vérifié')
console.log({laws:runs.length,expanded:runs.filter(a=>a.depth>0).length,
  audits:runs.flatMap(a=>a.queries).filter(q=>q.reason==='audit').length,
  replays:runs.filter(a=>a.choice>=0).length})
