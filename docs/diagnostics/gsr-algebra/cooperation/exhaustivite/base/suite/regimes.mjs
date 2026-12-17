// B85. Chaque colonne propose un contexte connu avant la lecture.
// Pour chaque colonne, tester la stabilité et toutes les ruptures simples.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

const solve=program([[
  'Lt i j,Next i j',
  'Lt i k,Lt i j,Next j k',
  'Ne i j,Lt i j',
  'Ne j i,Lt i j',
  'OK f i j,Key f i x,Key f j y,Ne x y',
  'OK f i j,Feature f,Value i z,Value j z',
  'Conflict f i j,Key f i x,Key f j x,Value i z,Value j w,Ne z w,Lt i j',
  'Before f i j,OK f i j,First j',
  'Before f i k,Before f i j,Next j k,OK f i k',
  'Left f i,Before f i i,First i',
  'Left f j,Left f i,Next i j,Before f j j',
  'After f i j,OK f i j,Last j',
  'After f i j,After f i k,Next j k,OK f i j',
  'Right f i,After f i i,Last i',
  'Right f i,Right f j,Next i j,After f i i',
  'Stable f,Left f i,Last i',
  'Cut f j,Left f i,Right f j,Next i j'
]])

export function regimes(rows){
  const n=rows.length,m=rows[0]?.keys.length
  if(!m||!rows.every(r=>r.keys.length===m))throw Error('colonnes')
  const Feature=range(m).map(f=>[f]),Next=range(n-1).map(i=>[i,i+1])
  // Une numérotation locale suffit aux comparaisons dans une colonne.
  function encode(values){
    const ids=new Map()
    return values.map(x=>{
      if(!Number.isSafeInteger(x)&&typeof x!=='string')throw Error('symbole')
      if(!ids.has(x))ids.set(x,ids.size)
      return ids.get(x)
    })
  }
  const Key=Feature.flatMap(([f])=>encode(rows.map(r=>r.keys[f])).map((v,i)=>[f,i,v]))
  const Value=encode(rows.map(r=>r.value)).map((v,i)=>[i,v])
  const r=solve({Feature,Next,Key,Value,First:[[0]],Last:[[n-1]]})
  // Chaque explication reste conditionnelle à l'absence de nouvelle rupture.
  const stable=r('Stable').flat(),cuts=r('Cut')
  function predict(f,key,start=0){
    if(start===0?!stable.includes(f):!cuts.some(([g,i])=>g===f&&i===start))
      throw Error('hypothèse réfutée')
    const match=rows.slice(start).find(t=>t.keys[f]===key)
    return match?{status:'provisoire',value:match.value}:{status:'inconnu'}
  }
  return {stable,cuts,conflicts:r('Conflict'),predict}
}
