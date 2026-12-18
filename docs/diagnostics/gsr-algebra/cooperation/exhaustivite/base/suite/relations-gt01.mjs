// B249. Deux variantes compatibles avec les colonnes de B11.
// Les listes de sortes sont des entrées, jamais des projections de Ouvre.
import {atom,all,some,implies,and} from '../noyau.mjs'
import {program} from './strates.mjs'
import {build} from './requetes.mjs'

export const everyIn=(name,x,p)=>all(x,implies(atom(name,x),p))
export const someIn=(name,x,p)=>some(x,and(atom(name,x),p))

// L'option est explicite pour que les anciennes données à domaine commun
// ne puissent pas être confondues avec des listes de sortes manquantes.
export function queries({typed=false}={}){
  const formulas=build()
  if(typed){
    const opens=atom('Ouvre','b','p')
    formulas.E04=[
      everyIn('Porte','p',someIn('Bouton','b',opens)),
      someIn('Bouton','b',everyIn('Porte','p',opens))
    ]
  }
  return formulas
}

// Versions E07 positives sans parcours, une signature locale par requête.
// Les deux dernières reçoivent des polarités de TABLE (nPos ≠ Neg).
const rules={
  A04:['Out0 x c a r,Présent x c,Usage x a c r'],
  C05:['Out0 r e,Instance x r,Effet x e'],
  D02:['Out0 o a r,Épisode i o,Geste i a,Résultat i r'],
  E01:['Out0 x y y z,R x y,S y z'],
  E02:['Out0 x,P x,R x','Out0 x,Q x,R x'],
  E03:['Witness x y z,R x y,S y z','Out0 x z,Witness x y z'],
  F08:['Out0 x,Pos x,Neg x','Out1 y,Pos y','Out2 y,Neg y'],
  E05:['Out0 x,Pos x','Out1 x,Neg x','Out2 x,nPos x,nNeg x'],
  G03:['Out0 x,A x,nB x','Out1 x,A x,B x']
}
export const direct=Object.fromEntries(Object.entries(rules).map(([id,lines])=>[id,program([lines])]))

// Domaine commun non vide. L'ordre est fourni, les faits Ouvre restent positifs.
// La couverture globale peut changer de bouton. La couverture par ligne le lie.
export const scanDoors=program([[
  'Covered p,Ouvre b p',
  'Any p,First p,Covered p',
  'Any q,Any p,Succ p q,Covered q',
  'Same b p,First p,Ouvre b p',
  'Same b q,Same b p,Succ p q,Ouvre b q',
  'Out0,Last p,Any p',
  'Out1,Last p,Same b p'
]])
