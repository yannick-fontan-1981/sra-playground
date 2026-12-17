// B24. Les seules entrées du chercheur sont les deux boutons, le retour
// au départ et une suite de matrices. Aucun champ de l'état du juge.
import assert from 'node:assert/strict'
import {program} from './strates.mjs'
import {laboratory,infer,audit,synthesize} from './apprentissage.mjs'
import {words} from '../../passe-3/invention.mjs'
const sensor=program([
  ['Eq v v,Value v'],
  ['Change i,Pix t i x,Base i y,!Eq x y',
   'Contrast i,Pix t i x,Pix t i y,!Eq x y'],
  ['Ignore i,Change i,!Contrast i']
])
export function prepare(run){
  const samples=words(['0','1'],2).map(w=>run(w.join('')))
  const base=samples[0][0].flat(),values=new Set(base),pix=[]
  for(const trace of samples)trace.forEach((frame,t)=>{
    const data=frame.flat()
    assert.equal(data.length,base.length)
    data.forEach((v,i)=>{pix.push([t,i,v]);values.add(v)})
  })
  const table=sensor({Value:[...values].map(v=>[v]),Pix:pix,Base:base.map((v,i)=>[i,v])})
  const ignored=new Set(table('Ignore').flat())
  // Garder aussi les positions encore jamais modifiées.
  const encode=frame=>JSON.stringify(frame.flat().filter((_,i)=>!ignored.has(i)))
  const lab=laboratory(raw=>run(raw).map(encode))
  return {lab,encode,ignored:ignored.size}
}
export function learnFrames(run,depth,repetitions=0){
  const {lab,encode,ignored}=prepare(run)
  const before=infer(lab.peek)
  const extra=[]
  for(let n=depth;n<=repetitions;n++)for(const a of ['x','y'])for(const b of ['x','y'])
    extra.push(a.repeat(n)+b)
  const {model,corrections}=audit(lab.peek,before,depth,extra)
  const solution=synthesize(model,11)
  return {encode,before,model,corrections,word:solution.word,
    ignored,commands:lab.cost().commands+8}
}
