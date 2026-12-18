import {compile} from './compilateur-b23.mjs'
import assert from 'node:assert/strict'
import {model} from '../noyau.mjs'
import {build} from './requetes.mjs'
import {range} from './reductions.mjs'
import {words} from '../../passe-3/invention.mjs'
let cases=0,answers=0,positive=0,negative=0
const queries=build()
for(const [key,formulas] of Object.entries(queries)){
  const {arities,outputs,run,positiveRun,alternate}=compile(formulas)
  for(const n of [1,2,3,5,7])for(let seed=0;seed<5;seed++){
    const domain=range(n),tables={},input={Domain:domain.map(x=>[x])}
    const rails={First:[[0]],Last:[[n-1]],Succ:range(n-1).map(i=>[i,i+1])}
    let k=0
    for(const [name,arity] of arities){
      const rows=[],negativeRows=[]
      words(domain,arity).forEach((tuple,i)=>{
        const value=seed===1||(seed>=2&&(i*17+k*5+seed*3)%11<seed+1)
        if(value)rows.push(tuple)
        else negativeRows.push(tuple)
      })
      rails['n'+name]=negativeRows
      tables[name]={rows,arity}
      input['r'+name]=rows
      k++
    }
    const original=model(domain,tables),result=run(input),counted=alternate(input)
    const dualResult=positiveRun({...input,...rails})
    outputs.forEach(({name,vars},i)=>{
      const actual=new Set(result(name).map(JSON.stringify))
      assert.deepEqual(new Set(counted(name).map(JSON.stringify)),actual,key)
      assert.deepEqual(new Set(dualResult(name).map(JSON.stringify)),actual,key)
      const absent=new Set(dualResult('no'+name).map(JSON.stringify))
      for(const tuple of words(domain,vars.length)){
        const env=new Map(vars.map((x,j)=>[x,tuple[j]]))
        const answer=original(formulas[i],env)
        assert.equal(actual.has(JSON.stringify(tuple)),answer,key)
        assert.equal(absent.has(JSON.stringify(tuple)),!answer,key)
        if(answer)positive++
        else negative++
        answers++
      }
    })
    cases++
  }
}
assert.equal(cases,47*25)
export const translation={cases,answers,positive,negative}
console.log(translation)
