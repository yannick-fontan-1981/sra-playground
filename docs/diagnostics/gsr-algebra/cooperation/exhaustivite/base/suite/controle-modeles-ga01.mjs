import assert from 'node:assert/strict'
import {seq,event,history,rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'
import {compress,decode} from './compression-ga01.mjs'
import {invent} from './memoire-ga01.mjs'

let packets=0
function check(g,series,lengths){
  const view=history(series.map((row,i)=>event('e'+i,{Datum:[row]},{source:'s'+(i%2)})))
  const r=compress(view,g)
  r.costs.sort(([a],[b])=>a==='literal'?-1:b==='literal'?1:r.packets.get(a).code.length-r.packets.get(b).code.length)
  const expected=series.map((row,i)=>({id:'e'+i,source:'s'+(i%2),origin:['v','a',0],args:row.slice(0,-1),value:row.at(-1)}))
  assert.equal(r.costs.length,lengths.length)
  const costs=r.costs.map(([id,v],i)=>{
    const packet=r.packets.get(id)
    assert.deepEqual(decode(packet,g).data,expected)
    ratio(v,lengths[i],1)
    packets++
    return [id,lengths[i]]
  })
  rows(r.proof,'Optimal',costs.filter(([,n])=>n===Math.min(...lengths)).map(([h])=>[h]))
}
const g={arity:0,horizon:1,operations:[{id:'one',arity:0,table:[[1]]}]}
check(g,seq(101).map(i=>[+(i!==47)]),[102,5])
check(g,[[1],[1]],[3,3])
check(g,[],[1,3])
const neg={arity:1,horizon:2,operations:[{id:'flip',arity:1,table:[[0,1],[1,0]]}]}
check(neg,seq(8).map(i=>[i%2,1-i%2]),[9,19,4])
check(neg,[[2,2],[3,3]],[3,3,8])
assert.equal(compress(history([]),neg,1).status,'interrupted')

const episode=(id,xs,held)=>({id,trace:xs.map(v=>['a',v]),held})
const series=(train,test,maximum=3,budget)=>invent({actions:['a'],maximum,
  episodes:[episode('train',train,false),episode('test',test,true)]},budget)
const train=[0,1,0],pred=seq(4).map(i=>['test',i+1,i%2])
for(const mask of seq(16)){
  const test=seq(4).map(i=>mask>>i&1),r=series(train,test)
  assert.equal(r.states,2)
  rows(r.proof,'Forecast',pred)
  rows(r.audit,'Gain',pred.filter(([,j,b])=>b&&test[j-1]).map(x=>x.slice(0,2)))
  rows(r.audit,'Loss',pred.filter(([,j,b])=>b&&!test[j-1]).map(x=>x.slice(0,2)))
}
const r=series([0,0,1,0,0,1],[null,null,null,null])
assert.equal(r.states,3)
rows(r.proof,'Forecast',seq(4).map(i=>['test',i+1,+(i===2)]))
rows(r.audit,'Verified',[])
rows(series([null],[1]).proof,'Forecast',[])
assert.equal(series(train,[],1).status,'outside')
assert.equal(series(train,[],3,1).status,'interrupted')
console.log(JSON.stringify({packets,reservedAssignments:16,periods:[2,3]}))
