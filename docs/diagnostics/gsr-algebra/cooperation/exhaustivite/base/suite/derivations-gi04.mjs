// B116. Une même grammaire binaire décrit une décomposition de tâche
// ou une dérivation de mot. Le coût est le nombre d'arcs consommés.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

const derive=program([[
  'Sum i u j,One u,Next i j',
  'Sum i k t,Sum i j s,Next j k,Next s t',
  'Leaf h a b u x,Read h x,Arc a x b,One u',
  'Path h a b u,Leaf h a b u x',
  'Split h a b n l m i r j,Rule h l r,Path l a m i,Path r m b j,Sum i j n',
  'Path h a b n,Split h a b n l m i r j'
]])

export function chart({read,rules},edges,limit){
  if(!Number.isSafeInteger(limit)||limit<1)throw Error('borne')
  const p=derive({One:[[1]],Next:range(limit-1).map(i=>[i+1,i+2]),
    Rule:rules,Read:read,Arc:edges})
  const keys=new Map()
  function add([s,a,b,n,...rest],leaf){
    const id=JSON.stringify([s,a,b,n])
    if(!keys.has(id))keys.set(id,[])
    const [l,m,i,r,j]=rest
    keys.get(id).push(leaf?{action:l}:{left:[l,a,m,i],right:[r,m,b,j]})
  }
  for(const row of p('Leaf'))add(row,true)
  for(const row of p('Split'))add(row,false)
  // Le décodage suit une preuve quelconque. Il ne cherche pas de chemin.
  function extract(key){
    const choice=keys.get(JSON.stringify(key))?.[0]
    if(!choice)return undefined
    if(!choice.left)return [choice.action]
    return [...extract(choice.left),...extract(choice.right)]
  }
  // B153 conserve toutes les coupures pour y composer les lectures.
  return {paths:p('Path'),alternatives:keys,extract,leaves:p('Leaf'),splits:p('Split')}
}

export function parse(grammar,word,start){
  if(!word.length)throw Error('mot vide hors contrat')
  const arcs=word.map((x,i)=>[i,x,i+1])
  return chart(grammar,arcs,word.length).extract([start,0,word.length,word.length])
}

// B116. Un non-terminal par état appris. Le mot vide est traité à part.
export function fromAutomaton({transitions,observations}){
  const read=[],rules=[],seen=new Set()
  for(const [i,row] of transitions.entries())for(const [x,j] of Object.entries(row)){
    if(!seen.has(x)){read.push([x,x]);seen.add(x)}
    if(observations[j]===1)read.push([i,x])
    rules.push([i,x,j])
  }
  return {read,rules,empty:observations[0]===1}
}
