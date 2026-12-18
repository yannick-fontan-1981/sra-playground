// B234. U09. Étiquette observable à la fin de tout contexte de mot.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {natural} from './echelle-ga06.mjs'
import {interrupted} from './logique-gi01.mjs'
import {reductions} from './reseaux-ga03.mjs'

const audit=program([[
  'Run w z x x,Word w,Zero z,State x',
  'Run w j x y,Run w i x u,Letter w i j a,Delta u a y',
  'Effect w x y,Run w j x y,End w j',
  'Diff x y,Label x c,State y,!Label y c',
  'Diff x y,Delta x a u,Delta y a v,Diff u v',
  'Reject k x u v,Pair k l r,Effect l x u,Effect r x v,Diff u v',
  'Bad k,Reject k x u v'
],[
  'Safe k,Pair k l r,!Bad k'
]])
const match=program([[
  'Scan k i i z,Safe k,Position i,Zero z',
  'Scan k i j b,Scan k i h a,Letter h j x,Pattern k a b x',
  'Apply k i j,Scan k i j b,End k b'
]])
export function normalize({states,alphabet,labels,delta,rules,word},budget=4096){
  const State=names(states),A=names(alphabet)
  natural(budget)
  if(!State.length||labels.length!==states.length||delta.length!==states.length)throw Error('automate')
  const Delta=[]
  delta.forEach((row,i)=>{
    if(row.length!==A.length||row.some(x=>!states.includes(x)))throw Error('transition')
    row.forEach((x,j)=>Delta.push([states[i],alphabet[j],x]))
  })
  const letters=w=>{
    if(!Array.isArray(w)||w.some(a=>!alphabet.includes(a)))throw Error('mot')
    return w.map((x,i)=>[i,i+1,x])
  }
  letters(word)
  const Letter=[],End=[],Pair=[],Word=[],Pattern=[],last=[]
  rules.forEach(([l,r],k)=>{
    if(l.length<=r.length)throw Error('décroissance')
    Pair.push([k,2*k,2*k+1])
    for(const [w,j] of [[l,2*k],[r,2*k+1]]){
      Word.push([j]);End.push([j,w.length])
      for(const row of letters(w))Letter.push([j,...row])
    }
    for(const row of letters(l))Pattern.push([k,...row])
    last.push([k,l.length])
  })
  const Zero=[[0]],proof=audit({State,Label:states.map((x,i)=>[x,labels[i]]),Delta,Word,Letter,End,Pair,Zero})
  const words=new Map(),edges=[],steps=[]
  function add(w){
    const id=JSON.stringify(w)
    if(!words.has(id))words.set(id,w)
    return id
  }
  const root=add(word)
  for(const [id,w] of words){
    if(words.size>budget)return interrupted
    const p=match({Safe:proof('Safe'),Position:[...w.map((_,i)=>[i]),[w.length]],Zero,
      Letter:letters(w),Pattern,End:last})
    for(const [k,i,j] of p('Apply')){
      const next=add([...w.slice(0,i),...rules[k][1],...w.slice(j)])
      if(words.size>budget)return interrupted
      edges.push([id,next]);steps.push([id,k,i,next])
    }
  }
  const graph=reductions([...words.keys()],edges)
  return {status:'complete',proof,graph,steps,normal:graph('Normal').filter(([x])=>x===root).map(([,y])=>words.get(y))}
}
