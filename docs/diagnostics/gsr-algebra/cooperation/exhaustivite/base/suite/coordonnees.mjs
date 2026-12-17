// B92. Le même mot sert de protocole d'essai et d'indice de monôme.
// Les positions vont du bit de poids faible au bit de poids fort.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'
import {fullAdder} from './retenue.mjs'

export const bits={Zero:[[0]],One:[[1]],Xor:fullAdder[0].map((x,i)=>[i>>1,i%2,Number(x[1])])}
const generate=program([[
  'Word q,Zero q',
  'Digit q i z,Zero q,Slot i,Zero z',
  'Carry q i,Word q,First i',
  'Carry q j,Carry q i,Digit q i u,One u,Next i j',
  'Pivot q i,Carry q i,Digit q i z,Zero z',
  'Link q +q,Pivot q i',
  'Word r,Link q r',
  'Digit r i z,Link q r,Carry q i,Digit q i u,One u,Zero z',
  'Digit r i u,Link q r,Pivot q i,One u',
  'Copy q j,Pivot q i,Next i j',
  'Copy q j,Copy q i,Next i j',
  'Digit r i v,Link q r,Copy q i,Digit q i v',
  'End q,Carry q i,Last i,Digit q i u,One u',
  'Weight q z z,Word q,Zero z',
  'Weight q j k,Weight q i k,Digit q i z,Zero z,Step i j',
  'Weight q j h,Weight q i k,Digit q i u,One u,Step i j,Step k h',
  'Degree q k,Weight q n k,Width n'
]],{successor:true})

// Deux preuves explicites pour le produit. Une variable absente du terme
// ne contraint pas l'expérience. Aucun appel à S dans cette fermeture.
const products=program([[
  'Match t q i,Digit t i z,Zero z,Word q',
  'Match t q i,Digit t i u,One u,Digit q i u',
  'Fits t q i,Match t q i,First i',
  'Fits t q j,Fits t q i,Next i j,Match t q j',
  'Value t q u,Fits t q i,Last i,One u',
  'Value t q z,Digit t i u,One u,Digit q i z,Zero z'
]])

export function coordinates(width,ceiling){
  if(!Number.isSafeInteger(width)||width<1)throw Error('largeur')
  const Slot=range(width).map(i=>[i]),Step=range(width).map(i=>[i,i+1])
  const {Zero,One}=bits,First=[[0]],Last=[[width-1]],Next=Step.slice(0,-1)
  const g=generate({Zero,One,Slot,First,Last,Next,Step,Width:[[width]]},ceiling)
  if(g.interrupted)return {status:'interrompu'}
  const Word=g('Word'),Digit=g('Digit')
  const value=products({Word,Digit,Zero,One,First,Last,Next})('Value')
  const rows=Word.map(()=>[])
  for(const [q,i,v] of Digit)rows[q][i]=v
  return {status:'complet',width,rows,value,degrees:new Map(g('Degree')),
    order:{Start:[[0]],Link:g('Link'),End:g('End')}}
}
