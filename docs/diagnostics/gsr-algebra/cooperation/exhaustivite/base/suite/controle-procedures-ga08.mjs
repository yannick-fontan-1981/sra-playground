import assert from 'node:assert/strict'
import {rows,seq} from './juge-gi03.mjs'
import {perform,replay,retain} from './procedures-ga08.mjs'

const spec={mode:'normal',steps:['move','press','move'],bindings:[['move','east'],['press','use']],
  memory:[['s','east','blue','t'],['t','use','red','u'],['u','east','green','win']],
  actions:[['east','r'],['use','p']],signals:[['blue','b'],['red','r'],['green','g']],goal:'win',limit:3}
function world(session,palette='brg',alter=x=>x){
  let i=0
  const actions=[]
  return {mode:'normal',start:'s',session,actions,send({session,action,index}){
    assert.equal(index,i+1)
    actions.push(action)
    const reading=palette[i++]
    return alter({session,index,executed:action,reading})
  }}
}
const live=world('train')
const original=perform(live,spec)
assert.deepEqual(live.actions,['r','p','r'])
rows(original.receipt,'Confirmed',[[]])
rows(retain(original),'Retained',[[]])
const options={actions:[['east','go'],['use','fire']],signals:[['blue','1'],['red','2'],['green','3']],limit:3}
const other=world('new','123')
const again=replay(other,original,options)
rows(again.receipt,'Confirmed',[[]])
assert.deepEqual(other.actions,['go','fire','go'])
assert(Object.isFrozen(original.template.plan[0]))
assert.equal(retain(original,again)('Support').length,2)
let ok=0,fail=0,pending=0
for(const m of seq(8))for(const limit of seq(4)){
  const palette=seq(3).map(i=>m>>i&1?'x':'123'[i]).join('')
  const run=replay(world('independent',palette),original,{...options,limit})
  const first=seq(limit).find(i=>m>>i&1)
  assert.equal(run.log.length,first===undefined?limit:first+1)
  const verdict=retain(original,run)
  if(first!==undefined){
    rows(run.receipt,'Disproved',[[first+1]])
    rows(verdict,'Withdraw',[[]]);rows(verdict,'Stored',[]);fail++
  }else if(limit===3){rows(run.receipt,'Confirmed',[[]]);ok++}
  else {assert.equal(run.status,'budget');rows(run.receipt,'Confirmed',[]);pending++}
}
for(const variant of [{mode:'debug'},{start:'wrong'},{session:'train'}]){
  const env=Object.assign(world('new'),variant)
  rows(replay(env,original,options).translation,'Invalid',[[]])
  assert.equal(env.actions.length,0)
}
const malformed=perform(world('m'),{...spec,bindings:[]})
rows(malformed.prediction,'Unknown',[[]]);rows(retain(malformed),'Pending',[[]])
assert.equal(malformed.log.length,0)
for(const [status,edit] of [['unacknowledged',()=>null],['unmeasured',r=>({...r,reading:undefined})],
  ['stale',r=>({...r,index:0})],['different-action',r=>({...r,executed:'p'})]]){
  const t=perform(world('refusal','brg',edit),spec)
  assert.equal(t.status,status);assert.equal(t.log.length,1)
  rows(retain(t),'Pending',[[]]);rows(t.receipt,'Confirmed',[])
  assert.equal(t.trace.tables('Actual').Actual.length,0)
}
assert.throws(()=>retain(original,perform(world('foreign'),spec)),/différent/)
console.log(JSON.stringify({replays:32,ok,fail,pending,protocolStops:4}))
