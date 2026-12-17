// B101. Seules les images jusqu'à la fin du préfixe sont données au lecteur.
// La cible est consultée dans le même épisode après le choix.
import assert from 'node:assert/strict'
import {episode,inputs} from './learn-worlds.mjs'
import {words} from '../exhaustivite/passe-3/invention.mjs'
import {induce,localRanks} from '../exhaustivite/base/suite/variables.mjs'
import {distinguish,challenge} from '../exhaustivite/base/suite/departager.mjs'

function study(code,action,audit){
  const paths=n=>words(inputs,n)
  function observe(word){
    const game=episode(code),rank=localRanks()
    const history=[rank(game.pixels())]
    for(const a of word){
      assert.notEqual(game.step(a),null)
      history.push(rank(game.pixels()))
    }
    let target
    return {history:history.slice(-3),price:1,read:()=>target??=game.step(action)}
  }
  function measure(sample){
    const target=sample.read()
    assert.notEqual(target,null)
    return {history:sample.history,target}
  }
  const samples=[...paths(2),...paths(3)].map(observe).map(measure)
  const pool=paths(audit?5:4).map(observe)
  const passive=pool.slice(),seed=samples.slice()
  const fit=()=>induce(samples,{memory:2})
  const initial=fit()
  let model=initial,stop
  for(let left=4;left>0;left--){
    if(!model.predict){stop=model.status;break}
    const options=pool.map(({history,price})=>({history,price}))
    let step=distinguish(model,options,left)
    if(audit&&step.status==='accord')step=challenge(samples,options)
    stop=step.status
    if(!['essai','extension','audit'].includes(stop))break
    samples.push(measure(pool.splice(step.index,1)[0]))
    model=fit()
  }
  const baseline=induce([...seed,...passive.slice(0,samples.length-seed.length).map(measure)],{memory:2})
  const scores=[[0,0,0],[0,0,0],[0,0,0]],labels=new Set()
  for(const word of audit?paths(7):[...paths(5),...paths(6)]){
    const sample=observe(word)
    const predictions=[initial,baseline,model].map(m=>m.predict?.(sample.history))
    const {target}=measure(sample)
    labels.add(target)
    predictions.forEach((p,i)=>{
      scores[i][p?.status!=='accord'?2:p.value===target?0:1]++
    })
  }
  if(audit&&model.rules?.length){
    const {indices,table}=model.rules[0]
    const witness=indices.map(c=>{
      const {sensor,ranks}=model.classes[c].aliases[0]
      return {sensor,ranks:[...ranks]}
    })
    console.log(JSON.stringify({code,witness,table:[...table]}))
  }
  return {code,action,labels:labels.size,extra:samples.length-12,stop,
    lag:model.lag,width:model.solutions?.[0].length,initial:String(initial.count),
    final:String(model.count),scores:scores.map(a=>a.join('/')).join(' ')}
}
console.table(['DIM4','DIM3','SS12','HDLE'].flatMap(code=>inputs.map(a=>study(code,a,false))))
console.table(['DIM4','DIM3','SS12','HDLE'].map(code=>study(code,inputs[0],true)))
