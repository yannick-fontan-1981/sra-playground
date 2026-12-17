import assert from 'node:assert/strict'
import {learnStream,clocks,frontier} from './trajectoire.mjs'
import {letters} from './apprentissage.mjs'
import {words} from '../../passe-3/invention.mjs'

// Un bord irréversible. Le premier geste ferme l'autre possibilité.
for(const alternative of [2,3]){
  let current=0
  const result=learnStream(0,a=>current=current|| (a==='x'?1:alternative),clocks(1),20)
  assert.equal(result.status,'avenir')
  assert.equal(result.missing,'y')
  assert.equal(frontier(result.model,result.model.current),null)
  assert.equal(current,1)
  assert.equal(result.trace.length,3)
}
let used=0
assert.equal(learnStream(0,()=>++used,clocks(1),3).status,'budget')
assert.equal(used,3)
// Une famille trop pauvre peut être réfutée, ou sembler exacte trop tôt.
let last='y'
function read(a){
  const value=Number(a==='y'&&last==='x')
  last=a
  return value
}
let calls=0
assert.equal(learnStream(0,()=>Number(++calls===1),clocks(1),20).status,'hors famille')
const previous={name:'précédent',start:'y',next:(_,a)=>a}
last='y'
assert.equal(learnStream(0,read,[...clocks(1),previous],20).status,'départ et avenir')
let t=0
const delay=learnStream(0,()=>Number(++t>=3),clocks(1),20)
assert.equal(delay.trace.length,2)
assert.equal(delay.status,'départ et avenir')
assert.equal(delay.model.observations[delay.model.current],0)
assert.equal(Number(++t>=3),1)

// Toute table observable à trois états, y compris les puits.
// Le juge explore les deux graphes depuis la situation réellement atteinte.
let both=0,future=0,steps=0
for(const table of words([0,1,2],6)){
  let position=0
  const move=(s,a)=>table[2*s+letters.indexOf(a)]
  const r=learnStream(0,a=>position=move(position,a),clocks(1),18)
  assert(r.model)
  const {model}=r
  function check(start,node){
    const pending=[[start,node]],seen=new Set()
    for(const [s,i] of pending){
      assert.equal(model.observations[i],s)
      if(seen.has(s))continue
      seen.add(s)
      for(const a of letters)pending.push([move(s,a),model.transitions[i][a]])
    }
  }
  check(position,model.current)
  if(r.status==='départ et avenir'){both++;check(0,0)}
  else{future++;assert(r.missing)}
  steps+=r.trace.length
}
assert.deepEqual([both,future,steps],[585,144,3900])
console.log({both,future,steps})
