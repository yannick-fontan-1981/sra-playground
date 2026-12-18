import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'
import {definitions} from './definitions-ga01.mjs'
const facts=['a','b','c','d'],rules=[['r','c',['a','b']],['s','d',['a','b']]]
const cases=seq(16).map(m=>({id:String(m),given:facts.filter((x,j)=>m>>j&1),goals:['c','d'],held:m!==3}))
const spec={facts,rules,cases,fresh:'u'}
const weak=definitions(spec)
rows(weak.best.proof,'Optimal',[[0]])
rows(weak.proof,'Lost',[]);rows(weak.proof,'Added',[])
let counts=0
for(const [m,{given,id}] of cases.entries()){
  const need=facts.slice(2).filter(x=>!given.includes(x)).length
  const possible=!need||(m&3)===3
  for(const [h,len] of [[0,3],[3,2]]){
    const row=weak.lengths.find(([i,t])=>i===h&&id===t)
    if(possible){ratio(row[2],need*len,1);counts++}
    else assert.equal(row,undefined)
    for(const x of facts)assert.equal(weak.proof('New').some(([i,t,y])=>h===i&&id===t&&x===y),
      given.includes(x)||((m&3)===3&&['c','d'].includes(x)))
  }
}
const sample=(id,given,goals,held=false)=>({id,given,goals,held})
const train=[sample('both',['a','b'],['c','d']),sample('one',['a','b','c'],['d'])]
const tie=definitions({...spec,cases:train})
rows(tie.best.proof,'Optimal',[[0],[3]])
const training=[...train,sample('two',['a','b','d'],['c'])]
const gain=definitions({...spec,cases:[...training,sample('other',['a','b'],['d'],true)]})
rows(gain.best.proof,'Optimal',[[3]])
rows(gain.test,'Reuse',[[3,'other']])
ratio(gain.costs.find(([h])=>h===3)[1],3,1)
const reserved=definitions({...spec,cases:[...training,sample('other',[],['d'],true)]})
assert.deepEqual(gain.best.costs,reserved.best.costs)
rows(reserved.test,'Reuse',[]);rows(reserved.proof,'Unproved',[['other']])
assert.equal(definitions(spec,3).status,'interrupted')
const cycle=definitions({...spec,rules:[...rules,['t','a',['c']]],cases:[sample('loop',['b'],['d'])]})
rows(cycle.proof,'Unproved',[['loop']]);rows(cycle.proof,'Added',[])
console.log(JSON.stringify({contexts:16,counts,definition:3,trainingCases:3,reuse:1}))
