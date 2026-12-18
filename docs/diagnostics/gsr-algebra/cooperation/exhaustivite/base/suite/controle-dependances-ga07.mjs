import assert from 'node:assert/strict'
import {seq,event,history,rows} from './juge-gi03.mjs'
import {inventRelation} from './dependances-ga07.mjs'

const settings=seq(4).map(i=>({id:String(i),args:[i&1,i>>1]}))
const config={target:'y',settings,grammar:{arity:2,horizon:1,
  operations:[{arity:0,id:'zero',table:[[0]]},{arity:0,id:'one',table:[[1]]}]}}
const trial=(i,v)=>event('e'+i,{Intervention:[['y',String(i),v]]},{revision:i})
const laws=[10,12,0,15]
let survivors=0,tests=0,verified=0
for(const code of seq(81)){
  const data=seq(4).map(i=>Math.floor(code/3**i)%3)
  const view=history(data.flatMap((v,i)=>v?[trial(i,v-1)]:[]))
  const p=inventRelation(view,config).proof
  const valid=seq(4).filter(h=>data.every((v,i)=>!v||v-1===(laws[h]>>i&1)))
  rows(p,'Survivor',valid.map(h=>[h,1]))
  rows(p,'Outside',valid.length?[]:[[]])
  const expected=[],seen=[],offers=[]
  for(const x of [0,1])for(const i of seq(4))if(!(i>>x&1)){
    const j=i|1<<x,delta=h=>(laws[h]>>i&1)!==(laws[h]>>j&1)
    const changes=valid.filter(delta),key=[x,String(i),String(j)]
    if(changes.length&&changes.length<valid.length){
      expected.push(key)
      for(const k of [i,j])if(!data[k])offers.push([...key,String(k),Number(!data[i])+Number(!data[j])])
    }
    if(data[i]&&data[j])for(const h of changes)seen.push([h,...key])
  }
  rows(p,'Test',expected);rows(p,'Verified',seen)
  rows(p,'Offer',offers.filter(r=>r[4]===Math.min(...offers.map(o=>o[4]))).map(r=>r.slice(0,4)))
  survivors+=valid.length;tests+=expected.length;verified+=seen.length
}
const model={...config,grammar:{arity:2,horizon:3,operations:[...config.grammar.operations.slice(0,1),
  {id:'xor',arity:2,table:settings.map(({args:[a,b]})=>[a,b,a^b])}]}}
const records=[trial(0,0),trial(1,1),trial(2,1),trial(3,0)]
const first=inventRelation(history(records,{asOf:0}),model).proof
assert(first('Offer').length>0)
rows(first,'Verified',[])
const full=inventRelation(history(records),model).proof
rows(full,'Depends',[[0],[1]])
assert(full('Measured').some(([p,i,j,x,y])=>p===0&&x===0&&y===1))
assert(full('Measured').some(([p,i,j,x,y])=>p===0&&x===1&&y===0))
assert.equal(full('Survivor').length,2)
assert.equal(inventRelation(history(records),model,8).status,'interrupted')
console.log(JSON.stringify({histories:81,survivors,tests,verified,xor:full('Survivor').length}))
