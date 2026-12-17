import assert from 'node:assert/strict'
import {represent,language} from './representations.mjs'
import {laws,scene} from './grilles.mjs'

export function truth(rep,table){
  assert.equal(rep.flags.length,table.length)
  return rep.flags.reduce((v,f,i)=>table[i]?v|f:v,0n)
}

export function train(examples){
  const data=examples.map(({view,table})=>{
    const rep=represent(view)
    return {rep,label:truth(rep,table)}
  })
  return language(data[0].rep).filter(f=>data.every(({rep,label})=>f.apply(rep)===label))
}

export const memory=new Map()
for(const law of laws){
  const examples=[scene(law,4,12),scene(law,6,17)]
  const rules=train(examples)
  memory.set(law,rules)
  const counts=[0,1,2,3].map(d=>rules.filter(f=>f.level<=d).length)
  assert.equal(language(represent(examples[0].view)).length,529)
  assert.deepEqual(counts,({forme:[0,0,1,10],teinte:[1,1,1,7],double:[0,0,0,1],union:[0,0,0,1]})[law])
  for(const n of [7,8,9]){
    const {view,table}=scene(law,n,100+n,'stable')
    const rep=represent(view)
    assert.equal(rules[0].apply(rep),truth(rep,table))
  }
  console.log(law,counts,rules[0].text)
}
