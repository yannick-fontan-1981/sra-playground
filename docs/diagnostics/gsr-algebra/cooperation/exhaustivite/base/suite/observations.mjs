// B45. Le journal fournit des identifiants d'événement, un lien immédiat,
// une origine et une marque observée. Ni effectif ni fréquence en entrée.
import {program} from './strates.mjs'
import {chains} from './cardinalites.mjs'
import {paths,digits,readWords} from './numeration.mjs'

const types=['events','hits','sources','seen']
const vocabulary=Object.fromEntries(types.map(k=>[k,[[k]]]))
const collect=program([[
  'Before c e f,Succ c e f',
  'Before c e h,Before c e f,Succ c f h',
  'Label v,Declared v',
  'Label v,Report c e s v,Ready c',
  'Earlier c f,Before c e f,Report c e s v,Report c f s w',
  'Repeated c f,Before c e f,Report c e s v,Report c f s v'
],[
  'Member c v g e,Ready c,Label v,events g,Report c e s w',
  'Member c v g e,Ready c,hits g,Report c e s v',
  'Member c v g e,Ready c,Label v,sources g,Report c e s w,!Earlier c e',
  'Member c v g e,Ready c,seen g,Report c e s v,!Repeated c e',
  ...types.map(t=>'Group c v g,Ready c,Label v,'+t+' g')
],[
  'Less c v g e f,Member c v g e,Member c v g f,Before c e f'
],...chains('c v'),[
  'Empty c v g,Group c v g,!Nonempty c v g',
  ...digits('c v g')
]])

export function observe({Item,Edge,Closed,Report,Declared=[]}){
  const path=paths({Item,Edge,Closed})
  const ready=new Set(path('Ready').flat())
  const key=(c,e)=>JSON.stringify([c,e])
  const claimed=new Set(Item.map(([c,e])=>key(c,e))),rows=new Map()
  // Vérification de la provenance. Des répétitions identiques sont admises.
  for(const [c,e,s,v] of Report){
    const k=key(c,e),data=JSON.stringify([s,v])
    if(!claimed.has(k)||(rows.has(k)&&rows.get(k)!==data))ready.delete(c)
    rows.set(k,data)
  }
  for(const [c,e] of Item)if(!rows.has(key(c,e)))ready.delete(c)
  const facts=collect({...vocabulary,Declared,Report,Ready:[...ready].map(c=>[c]),Succ:path('Step')})
  const result=new Map([...ready].map(c=>[c,new Map()]))
  for(const [[c,v,g],word] of readWords(facts)){
    const table=result.get(c)
    if(!table.has(v))table.set(v,{})
    table.get(v)[g]=word
  }
  return {result,labels:facts('Label').flat()}
}
