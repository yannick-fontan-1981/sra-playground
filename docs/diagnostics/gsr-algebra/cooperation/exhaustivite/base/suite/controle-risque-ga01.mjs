import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'
import {policies} from './risque-ga01.mjs'
const states=['s','k','g','d'],spec={states,start:'s',goals:['g'],actions:['a']}
let finite=0,fair=0,graphs=0
// Chaque état s,k choisit un support parmi les quatre destinations.
// Juge indépendant par résolution directe des deux équations scalaires.
for(const u of seq(16))for(const v of seq(16)){
  const moves=[u,v].flatMap((m,i)=>states.flatMap((x,j)=>m>>j&1?[[states[i],'a',x,'1']]:[]))
  const r=policies({...spec,moves}),[[h,p]]=r.chances
  const bit=(m,i)=>m>>i&1
  const a=bit(u,1),b=bit(u,2),c=bit(u,3),d=bit(v,0),e=bit(v,2),f=bit(v,3)
  const s=a+b+c,k=d+e+f
  const num=k?b*k+a*e:b,den=k?s*k-a*d:s
  ratio(p,num,den||1)
  const sure=den>0&&num===den
  const bounded=sure&&!bit(u,0)&&!(a&&(d||bit(v,1)))
  rows(r.proof,'Bounded',bounded?[[h]]:[])
  rows(r.proof,'Fair',sure?[[h]]:[])
  fair+=+sure;finite+=+bounded;graphs++
}
const choice={...spec,actions:['a','b','c'],moves:[
  ['s','a','g','1'],['s','a','s','11'],['s','b','g','1'],['s','c','d','1'],['s','c','g','10']]}
const r=policies(choice)
const pick=a=>r.policy.find(([h,x,b])=>b===a)[0]
rows(r.proof,'Bounded',[[pick('b')]])
rows(r.proof,'Fair',[[pick('a')],[pick('b')]])
rows(r.best,'Optimal',[[pick('a')],[pick('b')]])
ratio(r.chances.find(([h])=>h===pick('c'))[1],2,3)
assert.equal(policies(choice,2).status,'interrupted')
ratio(policies({...spec,start:'g',moves:[]}).chances[0][1],1,1)
const weighted=policies({...spec,moves:[['s','a','k','10'],['s','a','d','1'],['k','a','s','1'],['k','a','g','11']]})
ratio(weighted.chances[0][1],6,10)
console.log(JSON.stringify({graphs,finite,fair,policies:3}))
