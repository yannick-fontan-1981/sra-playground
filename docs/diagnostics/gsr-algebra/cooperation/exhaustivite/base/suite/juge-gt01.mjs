// Banc réutilisable. Les compléments sont des DONNÉES du banc bipolaire.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {compile} from './compilateur-b23.mjs'
import {build} from './requetes.mjs'
import {words} from '../../passe-3/invention.mjs'

export const queue=JSON.parse(readFileSync(new URL('historique-b244.json',import.meta.url),'utf8'))
export function checker(ids,normalized=false){
  const formulas=build(normalized)
  const {arities,outputs,run,positiveRun}=compile(ids.flatMap(id=>formulas[id]))
  const columns=ids.flatMap(id=>queue.inventory.find(x=>x.id===id).outputs)
  assert.deepEqual(outputs.map(x=>x.vars),columns)
  const counts={instances:0,positive:0,negative:0}
  function verify(domain,tables,expected){
    const input={Domain:domain.map(x=>[x])}
    const rails={First:[[domain[0]]],Last:[[domain.at(-1)]],Succ:domain.slice(1).map((x,i)=>[domain[i],x])}
    const complement=(rows,arity)=>{
      const keys=new Set(rows.map(JSON.stringify))
      return words(domain,arity).filter(row=>!keys.has(JSON.stringify(row)))
    }
    for(const [name,k] of arities){
      input['r'+name]=tables[name]
      rails['n'+name]=complement(tables[name],k)
    }
    const plain=run(input),dual=positiveRun({...input,...rails})
    const answers=ids.flatMap(id=>expected[id])
    assert.equal(answers.length,outputs.length)
    const same=(rows,target,label)=>assert.deepEqual(new Set(rows.map(JSON.stringify)),new Set(target.map(JSON.stringify)),label)
    outputs.forEach(({name,vars},i)=>{
      const yes=answers[i],no=complement(yes,vars.length)
      same(plain(name),yes,name)
      same(dual(name),yes,name)
      same(dual('no'+name),no,'no'+name)
      counts.positive+=yes.length
      counts.negative+=no.length
    })
    counts.instances++
  }
  return {counts,verify}
}
