import assert from 'node:assert/strict'
import {audit} from './audit-gi03.mjs'
import {seq,rows,event,history} from './juge-gi03.mjs'

const run=(id,Method=[],extra={})=>event(id,{Run:[['start','world','seed',8]],Method,...extra})
const a=['A',1],b=['B',2],scale=seq(7)
let squares=0
const delta=(key,n)=>[key,Math.sign(n)||0,Math.abs(n)]
for(let mask=0;mask<256;mask++){
  const scores=seq(4).map(i=>mask>>(2*i)&3)
  const ids=['full','noA','noB','none']
  const rs=[[a,b],[b],[a],[]].map((ms,i)=>run(ids[i],ms,{Score:[[scores[i],scores[(i+1)%4]]]}))
  const p=audit(history(rs),scale)
  const gains=[],cross=[]
  for(const [k,sign,offset] of [['levels',1,1],['commands',-1,0]]){
    const val=i=>sign*scores[(i+offset)%4]
    for(const [x,y] of [[0,1],[0,2],[1,3],[2,3]])
      gains.push([ids[x],ids[y],...delta(k,val(x)-val(y))])
    for(const [x,y] of [[1,2],[2,1]])
      cross.push([ids[0],ids[x],ids[y],ids[3],...delta(k,val(0)+val(3)-val(1)-val(2))])
  }
  rows(p,'Gain',gains)
  rows(p,'Interaction',cross)
  squares++
}
const full=run('a',[a],{Score:[[1,1]]}),none=run('b',[],{Score:[[2,1]]})
for(let i=0;i<4;i++){
  const changed=structuredClone(none)
  changed.tables.Run[0][i]='different'
  rows(audit(history([full,changed]),scale),'Gain',[])
}
const updated=run('c',[['A',2]],{Score:[[3,3]]})
const control=audit(history([full,updated,none]),scale)
rows(control,'Remove',[['a','b',...a],['c','b','A',2]])
rows(control,'Evidence',[[...a,'levels',0],[...a,'commands',1],['A',2,'levels',1],['A',2,'commands',-1]])
rows(audit(history([full,none,run('other',[a],{Score:[[3,1]]})]),scale),'Conflict',[[...a,'commands']])
rows(audit(history([full,none]),scale),'Interaction',[])
assert.throws(()=>audit(history([updated]),seq(5)),/courte/)

assert.throws(()=>audit(history([event('bad',{Run:full.tables.Run})]),scale),/incomplet/)
assert.throws(()=>audit(history([run('bad',[a,a])]),scale),/ambigu/)
let replays=0
const log=(mask,n)=>seq(n).map(t=>[t,(mask>>t)&1,'move',(mask>>(t+3))&1])
const tape=mask=>seq(4).map(t=>[t,mask>>t&1])
const ref=run('r',[a],{Log:log(0,3),Reference:[[]],Tape:tape(0)})
for(let mask=0;mask<64;mask++)for(const future of [0,1,2,4,8,10])for(const n of [2,3]){
  const Log=log(mask,n)
  const p=audit(history([ref,run('x',[a],{Log,Tape:tape(future)})]),scale)
  const first=seq(3).find(t=>t>=n||Log[t][3])
  const point=t=>['r','x',t]
  rows(p,'First',first===undefined?[]:[point(first)])
  rows(p,'Pass',seq(3).filter(t=>first===undefined||t<first).map(point))
  rows(p,'Fail',seq(3).filter(t=>t>=first).map(point))
  for(const key of ['Leak','Agrees']){
    const expected=[]
    for(let t=0;t<n;t++){
      const prefix=Log.slice(0,t+1).every(([i,o,,v])=>!o&&(i===t||!v))
      const held=tape(future).slice(0,t+1).every(([,v])=>!v)
      const changed=tape(future).slice(t+1).some(([,v])=>v)
      if(prefix&&held&&changed&&Boolean(Log[t][3])===(key==='Leak'))expected.push(point(t),['x','r',t])
    }
    rows(p,key,expected)
  }
  replays++
}
rows(audit(history([ref]),scale),'Untested',seq(3).map(t=>['r',t]))
rows(audit(history([ref,run('missing',[a])]),scale),'Fail',[])
rows(audit(history([ref,run('short',[a],{Log:[]})]),scale),'First',[['r','short',0]])
rows(audit(history([ref,run('noTape',[a],{Log:log(8,3)})]),scale),'Leak',[])
console.log(JSON.stringify({squares,replays,controls:4}))
