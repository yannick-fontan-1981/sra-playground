import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {interpolate} from './interactions.mjs'

const tables=range(256),probe=q=>tables.filter(t=>t&(1<<q))
const classes=[]
for(const degree of range(4)){
  const report=interpolate(3,tables,probe,{degree})
  const {queries,predicted,influences}=report
  assert.equal(queries.length,[1,4,7,8][degree])
  const exact=tables.filter(t=>range(8).every(q=>predicted.get(t).get(q)===String((t>>q)&1)))
  classes.push(exact.length)
  assert.equal(report.status,degree===3?'exact':'conditionnel')
  for(const t of exact)for(const x of range(3)){
    const essential=range(8).some(q=>((t>>q)^(t>>(q^(1<<x))))&1)
    assert.equal(influences.some(([e,i])=>e===t&&i===x),essential)
  }
}
assert.deepEqual(classes,[2,16,128,256])
const worlds=['parité','inversion','mixte','piège']
function observe(q){
  const b=i=>(q>>i)&1
  const out=[range(8).reduce((v,i)=>v^b(i),0),b(0)^(b(1)&b(2)),(b(0)&b(5))^(b(3)&b(6))^b(7),q===255]
  return worlds.filter((_,i)=>out[i])
}
const model=interpolate(8,worlds,observe,{degree:2})
assert.equal(model.queries.length,37)
for(const q of range(256))for(const e of worlds.slice(0,3))
  assert.equal(model.predicted.get(e).get(q)==='1',observe(q).includes(e))
assert.equal(model.predicted.get('piège').get(255),'0')
const checked=interpolate(8,worlds,observe,{degree:2,audit:true})
assert.deepEqual(checked.errors,[['piège',255,'1']])
assert.equal(new Set(checked.queries).size,256)
assert.equal(checked.queries.length,256)
assert.equal(checked.predicted.get('piège').get(255),'1')
assert.equal(interpolate(0,[0],()=>[0]).predicted.get(0).get(0),'1')
console.log({classes,queries:model.queries.length,unseen:3*(256-model.queries.length),errors:checked.errors})
