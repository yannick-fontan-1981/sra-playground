// Banc B65 des tables étiquetées, avec états inaccessibles compris.
import {words} from '../../passe-3/invention.mjs'
import {range} from './reductions.mjs'

export function machines(n){
  const all=[]
  for(const observations of words([0,1],n))for(const row of words(range(n),2*n))
    all.push({observations,transitions:range(n).map(i=>({x:row[2*i],y:row[2*i+1]}))})
  return all
}
