import assert from 'node:assert/strict'
import {seq,rows,event,history} from './juge-gi03.mjs'
import {discover,design} from './capteurs-ga05.mjs'

const artifact=(uses=[])=>({raw:!uses.length,game:'x',family:'grid',uses,claims:[]})
const eq={arity:2,id:'eq',table:[[0,0,1],[1,0,0],[0,1,0],[1,1,1]]}
const grammar={arity:2,operations:[eq],horizon:3}
const cases=eq.table.map(([x,y,label],i)=>event('t'+i,{},{artifact:artifact(),example:{args:[x,y],label}}))
const learn=cases.map(e=>e.id),reserve=['r']
const spec={grammar,learn,reserve,separate:learn.map(id=>[id,'r'])}
function read(label,uses=[],revision=2){
  return history([...cases,event('r',{},{artifact:artifact(uses),revision,example:{args:[1,1],label}})])
}
const good=discover(read(1),spec),bad=discover(read(0),spec)
const candidates=good.frozen('Candidate')
assert.equal(candidates.length,2)
rows(good.proof,'Validated',candidates)
rows(bad.proof,'Rejected',candidates)
rows(bad.frozen,'Definition',good.frozen('Definition'))
for(const r of [discover(read(1,['t1']),spec),discover(read(1),{...spec,separate:[]}),discover(read(1,[],0),spec)]){
  rows(r.proof,'Unknown',candidates);rows(r.proof,'Validated',[])
}
assert.equal(discover(history(cases),spec).status,'unknown')
assert.equal(discover(read(1),spec,2).status,'interrupted')
// Invention de « immédiatement à droite » par composition de successeur et égalité.
const line=[0,1,2,3]
const contact={arity:2,horizon:4,operations:[
  {id:'next',arity:1,table:[[0,1],[1,2],[2,3]]},
  {id:'eq',arity:2,table:line.flatMap(x=>line.map(y=>[x,y,Number(x===y)]))}]}
const cells=[[0,1],[1,2],[0,0],[1,0],[2,3]]
const records=cells.map(([x,y],i)=>event(i===4?'r':'t'+i,{},{artifact:artifact(),revision:i===4?2:0,
  example:{args:[x,y],label:Number(x+1===y)}}))
const adj=discover(history(records),{...spec,grammar:contact})
const right=adj.proof('Validated').some(([h])=>
  adj.frozen('Definition').filter(([k])=>h===k).sort().map(([,i,a])=>a).join('')==='0213')
assert(right)
const simple={arity:2,operations:[],horizon:1}
let sets=0,offers=0
for(let m=1;m<16;m++)for(let t=0;t<9;t++){
  const worlds=seq(4).filter(i=>m>>i&1).map(i=>({args:[i&1,i>>1],cost:[t%3,Math.floor(t/3)].map(c=>c===2?null:c)}))
  const p=design(history([]),{grammar:simple,worlds,tariffs:[0,1]}).proof
  const scores=[0,1].flatMap(h=>{
    if(worlds.some(w=>w.cost[h]===null))return []
    const n=worlds.filter(w=>w.args[h]).length
    return n&&n<worlds.length?[[h,Math.max(n,worlds.length-n),worlds[0].cost[h]]]:[]
  })
  const best=scores.filter(([,n,c])=>scores.every(([,k,t])=>k>n||k===n&&t>=c))
  rows(p,'Choose',best);sets++;offers+=best.length
}
const worlds=seq(4).map(i=>({args:[i&1,i>>1],cost:[0,1]}))
const choose=events=>design(history(events),{grammar:simple,worlds,tariffs:[0,1]}).proof
const a=event('x',{Reading:[[0,1]]})
rows(choose([]),'Choose',[[0,2,0]])
rows(choose([a]),'Choose',[[1,1,1]])
rows(choose([a,event('y',{Reading:[[1,0]]})]),'NoSplit',[[]])
rows(choose([a,event('z',{Reading:[[0,0]]})]),'Outside',[[]])
const composite=design(history([]),{grammar,worlds,tariffs:[0,1]}).proof
assert(composite('Score').some(([h,n,c])=>n===2&&c===1&&composite('Argument').filter(([k])=>k===h).length===2))
assert.equal(design(history([]),{grammar,worlds,tariffs:[0,1]},1).status,'interrupted')
const split=design(history([]),{grammar,worlds:[[0,0],[1,0],[0,1],[0,0]].map(args=>({args,cost:[0,1]})),tariffs:[0,1]}).proof
assert(split('Choose').length&&split('Choose').every(([h,n])=>n===2&&split('Argument').filter(([k])=>k===h).length===2))
console.log(JSON.stringify({right,candidates:candidates.length,sets,offers}))
