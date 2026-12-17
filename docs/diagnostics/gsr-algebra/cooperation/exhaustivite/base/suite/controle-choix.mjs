import assert from 'node:assert/strict'
import {design,predict} from './choix-mesure.mjs'
import {sensor,reference} from './journaux.mjs'
import {observe} from './observations.mjs'

const training=['a','A','aB','abC','aaB','AAAb','aA','aAbB','aBBc','aAaB']
const novel=['abcDEFG','aaabbbb','ABcaDabB','abbcccDDDD','aBCDEFggg','ABCDEFGH','AaBbCcDddEee','aaaAaabBccCDDD']
const oracle=({mark,count,base},logs,i,j)=>{
  const a=reference(logs[i],mark),b=reference(logs[j],mark)
  const diff=a[count]*(base?b[base]:1)-b[count]*(base?a[base]:1)
  return diff<0?'LT':diff>0?'GT':'EQ'
}
const control=design(sensor(training.slice(0,4)))
assert.equal(control.cost,Infinity)
assert.equal(control.identify(()=>assert.fail()).status,'ambigu')
const study=design(sensor(training))
assert.equal(study.laws.length,8)
assert(Number.isFinite(study.cost))
assert.equal(study.identify(()=>'inattendu').status,'réfuté')
const learned=[],costs=[]
for(const truth of study.laws){
  const result=study.identify((a,b)=>oracle(truth,training,a,b))
  assert.deepEqual(result.law,truth)
  costs.push(result.used)
  learned.push(result.law)
}
assert.equal(Math.max(...costs),study.cost)
const pairs=novel.flatMap((_,i)=>novel.slice(i+1).map((_,j)=>[i,i+j+1]))
const forecasts=predict(observe(sensor(novel,true)).result,learned,pairs)
for(const [i,law] of learned.entries()){
  for(const [q,[x,y]] of pairs.entries())assert.equal(forecasts[i][q],oracle(law,novel,x,y))
  for(const [q,[x,y]] of study.pairs.entries())assert.equal(study.outcomes[i][q],oracle(law,training,x,y))
}
console.log({cost:study.cost,costs,training:study.pairs.length*learned.length,novel:pairs.length*learned.length})
