// Expérience contrôlée B270. Seule l'évaluation d'une garde change.
// La cible de lower() ne demande que H({0 | R(tuple lié)}) = 0.
// La clé complète existe déjà dans la table. Pas de nouvel index nécessaire.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {suites} from './charges-b270.mjs'
import {program as original} from './hauteur.mjs'

const source=readFileSync(new URL('hauteur.mjs',import.meta.url),'utf8')
const guard='if(height(fiber(term,env,tables))!==zero)return'
assert.equal(source.split(guard).length,2)
const variant=source.replace(guard,'if(tables.get(term.source).rows.has(key(term.args.map(x=>env.get(x)))))return')
  .replace("'./strates.mjs'",JSON.stringify(new URL('./strates.mjs',import.meta.url).href))
const {program:fast}=await import('data:text/javascript;base64,'+Buffer.from(variant).toString('base64'))
const rows=xs=>xs.map(x=>JSON.stringify(x)).sort()
const results={}
for(const [name,suite] of Object.entries(suites)){
  const batch=suite.map(({layers,cases,options})=>{
    const a=original(layers,options),b=fast(layers,options)
    const heads=new Set(layers.flat().map(line=>line.trim().split(/[\s,]/)[0]))
    for(const [input,budget] of cases){
      const left=a(input,budget),right=b(input,budget)
      assert.equal(left.interrupted,right.interrupted)
      for(const head of heads)assert.deepEqual(rows(left(head)),rows(right(head)),head)
    }
    return {a,b,cases}
  })
  if(!['dense','sparse','gt01'].includes(name))continue
  const measure=engine=>{
    const start=performance.now()
    for(let k=0;k<5;k++)for(const job of batch)for(const [input,budget] of job.cases)
      job[engine](input,budget)
    return (performance.now()-start)/5
  }
  measure('a')
  measure('b')
  const pairs=Array.from({length:8},(_,i)=>i%2?{fast:measure('b'),stock:measure('a')}:
    {stock:measure('a'),fast:measure('b')})
  results[name]=pairs
}
console.log(JSON.stringify({node:process.version,results}))
