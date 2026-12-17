// B45–46. Banc indépendant. Chaque lettre encode une origine et la casse
// choisit sa marque. Les identifiants du capteur sont opaques.
import assert from 'node:assert/strict'
import {observe} from './observations.mjs'
import {words} from '../../passe-3/invention.mjs'

export function sensor(logs,flip=false){
  const Item=[],Edge=[],Closed=[],Report=[]
  for(const [c,log] of logs.entries()){
    Closed.push([c])
    let prev
    for(const [i,letter] of [...log].entries()){
      const e='e'+(flip?log.length-i:i),s='s'+(flip?97-letter.toLowerCase().charCodeAt(0):letter.toLowerCase())
      const v=letter===letter.toLowerCase()?'olive':'ocre'
      Item.push([c,e])
      if(i)Edge.push([c,prev,e])
      Report.push([c,e,s,v],[c,e,s,v])
      prev=e
    }
  }
  if(flip){Edge.reverse();Item.reverse();Report.reverse()}
  return {Item,Edge,Closed,Report}
}

export function reference(log,mark){
  const all=[...log],hits=all.filter(x=>(x===x.toLowerCase())===(mark==='olive'))
  const unique=xs=>new Set(xs.map(x=>x.toLowerCase())).size
  return {events:all.length,hits:hits.length,sources:unique(all),seen:unique(hits)}
}

const logs=[0,1,2,3,4].flatMap(n=>words([...'aAbB'],n).map(xs=>xs.join('')))
let checked=0
for(const flip of [false,true]){
  const {result}=observe(sensor(logs,flip))
  for(const [c,log] of logs.entries())for(const mark of ['olive','ocre']){
    const actual=result.get(c).get(mark)
    for(const [name,n] of Object.entries(reference(log,mark))){
      assert.equal(actual[name],n.toString(2))
      checked++
    }
  }
}
const bad=sensor(['aB','Ab','aB','AB'])
bad.Report.push([0,'e0','other','olive'],[1,'missing','sa','olive'])
bad.Report=bad.Report.filter(([c,e])=>c!==2||e!=='e0')
assert.deepEqual([...observe(bad).result.keys()],[3])
console.log({logs:logs.length,checked})
