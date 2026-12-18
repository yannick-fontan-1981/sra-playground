import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'
import {objective,probe,reflect} from './objectifs-ga01.mjs'

const criteria=[['x',1],['y',3],['z',0]]
const records=seq(27).map(i=>['same',i,criteria.map(([k],j)=>[k,[0,1,null][Math.floor(i/3**j)%3]])])
const r=objective({criteria,records})
for(const [a,t,data] of records){
  const values=data.map(([,v])=>v)
  const [, ,l,h]=r.ranges.find(([x,y])=>a===x&&t===y)
  const sum=unknown=>values.reduce((s,v,i)=>s+(v??unknown)*criteria[i][1],0)
  ratio(l,sum(0),1);ratio(h,sum(1),1)
  const test=values.includes(0)?'Rejected':values.includes(null)?'Pending':'Reached'
  for(const op of ['Reached','Rejected','Pending'])
    assert.equal(r.proof(op).some(([x,y])=>x===a&&y===t),test===op)
}
const cross=objective({criteria:criteria.slice(0,2),records:[['a',0,[['x',1]]],['b',0,[['y',1]]],['a',1,[['y',1]]]]})
rows(cross.proof,'Reached',[])
let minimax=0
const hypotheses=['x','y'],probes=['a','b']
for(const m of seq(256)){
  const replies=[],sizes=[]
  for(const [i,a] of probes.entries()){
    const n=[0,0],seen=new Set()
    for(const [j,h] of hypotheses.entries())for(const bit of [0,1])
      if(m>>(4*i+2*j+bit)&1){n[bit]++;seen.add(h);replies.push([a,h,bit])}
    if(seen.size===2)sizes.push([a,Math.max(...n)])
  }
  const p=probe({hypotheses,probes,replies:[...replies,...replies]})
  const best=Math.min(...sizes.map(([,k])=>k))
  rows(p.proof,'Optimal',sizes.filter(([,k])=>k===best).map(([a])=>[a]))
  for(const [a,v] of p.proof('Witness'))
    assert.equal(parseInt(p.sizes.find(([b,w])=>a===b&&v===w)[2],2),best)
  minimax++
}
let comparisons=0
for(const task of ['a','b'])for(const budget of [1,2,4])for(const gain of [-1,0,2,3]){
  const result=reflect({short:['a','old',2],long:[task,'new',budget],gains:[['old',0],['new',gain]],price:1})
  const valid=task==='a'&&budget>2
  rows(result.proof,'Incomparable',valid?[]:[[]])
  if(valid){
    ratio(result.rate[0],gain,budget-2)
    rows(result.proof,gain>budget-2?'Longer':'Shorter',[[]])
  }else assert.equal(result.rate.length,0)
  comparisons++
}
const same=reflect({short:['a','old',1],long:['a','old',3],gains:[['old',2]],price:0})
rows(same.proof,'Shorter',[[]])
console.log(JSON.stringify({observations:27,minimax,comparisons}))
