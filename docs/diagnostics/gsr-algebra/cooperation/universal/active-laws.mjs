// B96. Même alphabet et mêmes réinitialisations que B87. Un événement
// binaire est mesuré au dernier pas de chaque épisode.
import assert from 'node:assert/strict'
import {blackBox,inputs} from './learn-worlds.mjs'
import {explore} from '../exhaustivite/base/suite/enquete-active.mjs'
import {quadratic} from '../exhaustivite/base/suite/quadratique.mjs'
import {interpolate} from '../exhaustivite/base/suite/interactions.mjs'

for(const code of ['DIM4','DIM3','HDLE','SS12']){
  const run=blackBox(code)
  const probe=r=>{
    const {outputs}=run(r.map(i=>inputs[i]))
    if(outputs.includes(null))return null
    return Number(outputs.at(-1)!=='still')
  }
  const width=4
  const fits=[1,2,3].map(degree=>explore(width,probe,{degree}))
  const audit=explore(width,probe)
  if(audit.status!=='exact'){
    console.log({code,status:audit.status})
    continue
  }
  assert.equal(audit.spent,2**width)
  const anchor=Array(width).fill(0)
  const compact=quadratic(anchor,probe(anchor),probe)
  for(const [q,v] of fits[1].law)
    assert.equal(compact.predict(anchor.map((_,i)=>(q>>i)&1)),v)
  const errors=fits.map((fit,i)=>{
    assert.equal(fit.status,'conditionnel')
    const trained=new Set(fit.trace.map(t=>t.q))
    const holdout=audit.trace.filter(t=>!trained.has(t.q))
    const wrong=holdout.filter(t=>fit.law.get(t.q)!==t.y).length
    assert.equal(wrong===0,audit.degree<=i+1)
    return [wrong,holdout.length]
  })
  // Relecture des réponses déjà acquises, sans nouvelle commande.
  const model=interpolate(width,[0],q=>audit.law.get(q)?[0]:[])
  console.log({code,degree:audit.degree,variation:audit.trace.filter(t=>t.y).length,
    terms:model.terms.map(([,q])=>q),errors})
}
