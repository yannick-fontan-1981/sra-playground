// B195. Échelle commune en quanta entiers. Pas de comparaison de plans dans l'hôte.
import {ticks} from './correspondances-gi01.mjs'

export function natural(n){
  if(!Number.isSafeInteger(n)||n<0)throw Error('quantité')
  return n
}
export function scale(cap){
  const Inc=ticks(natural(cap))
  return {Inc,Zero:[[0]],Unit:[[0],...Inc.map(([,i])=>[i])]}
}
export const arithmetic=[
  'Less x y,Inc x y','Less x z,Less x y,Inc y z',
  'Add x z x,Unit x,Zero z','Add x j d,Add x i c,Inc i j,Inc c d'
]
