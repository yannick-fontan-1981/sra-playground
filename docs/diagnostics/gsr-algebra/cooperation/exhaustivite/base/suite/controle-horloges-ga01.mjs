import assert from 'node:assert/strict'
import {rows,seq} from './juge-gi03.mjs'
import {infer,synchronize,receive} from './horloges-ga01.mjs'

const actions=['go','wait']
let live=0,ambiguous=0
for(const m of seq(81)){
  const history=[0,1,0,0].map((a,i)=>[actions[a],[0,1,null][Math.floor(m/3**i)%3]])
  const run=infer({actions,history,maximum:3})
  const expected=[],predict=[],direct=[]
  for(const mask of seq(4))for(const p of [1,2,3])for(const start of seq(p)){
    let y=start
    const pulse=(a,x)=>!!(mask>>actions.indexOf(a)&1)&&(x+1)%p===0
    if(history.every(([a,b])=>{
      const got=+pulse(a,y)
      y=(y+(mask>>actions.indexOf(a)&1))%p
      return b===null||b===got
    })){
      expected.push([mask,p,start,y])
      for(const a of actions)predict.push([mask,p,start,a,+pulse(a,y)])
    }
  }
  for(const m of seq(4)){
    const f=a=>m>>actions.indexOf(a)&1
    if(history.every(([a,v])=>v===null||f(a)===v))
      for(const a of actions)if(!direct.some(([x,y])=>x===a&&y===f(a)))direct.push([a,f(a)])
  }
  const certain=[]
  for(const a of actions){
    const values=new Set([...direct,...predict.map(r=>r.slice(-2))].filter(([x])=>x===a).map(([,b])=>b))
    if(values.size===1)certain.push([a,...values])
    if(values.size>1)ambiguous++
  }
  rows(run.proof,'Live',expected);rows(run.proof,'Predict',predict)
  rows(run.proof,'Direct',direct);rows(run.proof,'Certain',certain)
  live+=expected.length
}
assert.equal(infer({actions,history:[],maximum:2},3).status,'interrupted')
const pulse=infer({actions,history:[['go',0],['wait',0],['go',1],['go',0],['go',1]],maximum:2})
rows(pulse.proof,'MemoryNeeded',[[]]);rows(pulse.proof,'Live',[[1,2,0,0]])
let schedules=0
for(const p of [1,2,3])for(const q of [2,3,4])for(const shift of seq(q))for(const h of [0,2,11]){
  const clocks=[['x',p,[0,p-1],[0]],['y',q,[shift],[1]]]
  const r=synchronize(clocks,h)
  const solutions=seq(h+1).filter(i=>clocks.every(([,n,offsets,w])=>offsets.some(o=>w.includes((i+o)%n))))
  rows(r,'Together',solutions.map(i=>[i]));rows(r,'First',solutions.slice(0,1).map(i=>[i]))
  const full=seq(h+1).some(i=>(i+1)%p===0&&(i+1)%q===0)
  rows(r,'Impossible',!solutions.length&&full?[[]]:[])
  rows(r,'Short',!solutions.length&&!full?[[]]:[])
  const i=solutions[0]
  rows(r,'Witness',i===undefined?[]:clocks.flatMap(([a,n,offsets,w])=>
    [...new Set(offsets)].filter(o=>w.includes((i+o)%n)).map(o=>[a,i,o])))
  schedules++
}
let vectors=0
for(const i of seq(9))for(const j of seq(9))for(const t of seq(2)){
  const x=[i%3,Math.floor(i/3)],y=[j%3,Math.floor(j/3)],r=receive(x,y,t)
  const lt=x.some((a,k)=>a<y[k]),gt=x.some((a,k)=>a>y[k])
  const verdict=lt?(gt?'Concurrent':'Before'):(gt?'After':'Same')
  for(const op of ['Before','After','Concurrent','Same'])rows(r,op,verdict===op?[[]]:[])
  rows(r,'Receive',x.map((a,k)=>[k,Math.max(a,y[k])+(k===t?1:0)]))
  vectors++
}
rows(receive([2,1],[2,3],0),'Before',[[]])
console.log(JSON.stringify({journals:81,live,ambiguous,schedules,vectors}))
