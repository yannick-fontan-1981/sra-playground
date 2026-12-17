// Tests de retrait. À codage constant, un prédicat de sortie se rétracte
// alors que les faits d'entrée ne font que croître.
import assert from 'node:assert/strict'
import {contexts} from './fenetres-archive.mjs'
import {pairs} from './paires-archive.mjs'
import {distributed} from './clotures.mjs'

const base = {ticks:[0,1,2],versions:[{id:'v',parents:[]}],head:'v',scope:'s',asOf:2}
const record = (id,data) => ({id,version:'v',scope:'s',revision:2,...data})
const archive = ['Next','Cut','Parent','Record','Head','Scope']
const retractions = []
function retract(id,solve,spec,extension,inputs,relation,tuple) {
  const before = solve(spec), after = solve({...spec,...extension})
  const has = (p,k,row) => p(k).some(r => JSON.stringify(r)===JSON.stringify(row))
  let extra = 0
  for (const name of [...archive,...inputs]) {
    for (const row of before(name)) assert(has(after,name,row),id+' lost '+name)
    extra += after(name).length - before(name).length
  }
  assert(extra>0)
  assert(has(before,relation,tuple) && !has(after,relation,tuple))
  retractions.push({id,relation,tuple,extra})
}
retract('I02',contexts,{...base,signals:['p'],events:[]},
  {events:[record('i',{signal:'p',at:1,value:false})]},
  ['Signal','Origin','Negative','Positive','Unreadable'],'Unknown',['p',0,1])
const left = record('a',{command:'x',role:'r',before:{p:0}})
const right = record('b',{command:'x',role:'r',before:{}})
retract('D03',pairs,{...base,factors:['p'],events:[left,right]},
  {events:[left,{...right,before:{p:1}}]},
  ['Cell','Result','Origin','Step','Last'],'Missing',['a','b','p'])
const marker = record('m',{kind:'marker',through:2,source:'s',last:1})
retract('E16-10',distributed,{...base,positions:[0,1],threshold:2,sources:['s'],events:[marker]},
  {events:[marker,record('e',{kind:'data',at:1,seq:1,source:'s',value:false})]},
  ['Source','Data','Marker','Positive','Negative','Seq','Zero','Threshold','Root','Start','Channel','Last'],
  'Unknown',[])
console.log(JSON.stringify({retractions}))
