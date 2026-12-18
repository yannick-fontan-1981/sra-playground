// B25. Un unique constructeur S(t), noté +t en tête de règle.
// Les étiquettes sont des constantes de l'alphabet, les références des
// couples (étiquette, date). Un nœud n'est jamais modifié après insertion.
import assert from 'node:assert/strict'
import {program} from './strates.mjs'
import {machine,branch,valid,triple} from './piles.mjs'
import {adder,enumerate} from './calcul.mjs'
import {words} from '../../passe-3/invention.mjs'
import {range} from './reductions.mjs'

import {compileVM,ruleCount} from './machine-b25.mjs'
export {compileVM}

const counts=[]
function compare(run,inputs,budget=5000){
  const compiled=compileVM(run)
  let steps=0
  for(const input of inputs){
    const answer=compiled(input,budget)
    assert.deepEqual(answer,run(input,budget))
    steps+=answer.steps
  }
  counts.push([inputs.length,steps])
}
const all=(alphabet,n)=>range(n+1).flatMap(i=>words([...alphabet],i).map(w=>w.join('')))
compare(valid,all('Pab',4))
compare(triple,[...all('abc',4),...range(9).map(i=>'a'.repeat(i)+'b'.repeat(i)+'c'.repeat(i))])
compare(branch,['a','Pab','PPaba','Pa'.repeat(25)+'b'])
compare(adder,[...all('abcd',2),'d'+'b'.repeat(128)])
compare(enumerate,range(7).map(n=>'0'.repeat(n)))
compare(enumerate,['00000'],4)
const looping=machine('a',['q'],'q',(q,l,r)=>[q,'','a',''])
compare(looping,['','a'],50)
assert.throws(()=>program([['X +t,U t']]),/libre/)
assert.throws(()=>program([['X +t,U t,!A t']],{successor:true}),/négation/)
export const growth={rules:ruleCount,counts,examples:counts.reduce((s,t)=>s+t[0],0),steps:counts.reduce((s,t)=>s+t[1],0)}
console.log(growth)
