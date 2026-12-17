// B34. Adjacence à quatre voisins d'un rectangle complet, deux côtés ≥ 2.
// Aucun nom n'est comparé par son ordre. Tous les repères sont conservés.
import {program} from './strates.mjs'
import {metrics} from './mesure-grille.mjs'
import {components} from './representations.mjs'

const geometry=[[
  'Same a a,Near a b'
],[
  'Third a b c,Near a b,Near a c,Near a d,!Same d b,!Same d c',
  'Square a b c d,Near a b,Near b c,Near c d,Near d a,!Same a c,!Same b d',
  'Turn a b c,Square a b c d'
],[
  'Frame a b,Near a b,Near a c,!Same b c,!Third a b c',
  'Straight a b c,Near a b,Near b c,!Same a c,!Turn a b c',
  'Edge o d o d,Frame o d',
  'Edge o d b c,Edge o d a b,Straight a b c',
  'Edge o d e c,Edge o d a b,Square a b c e',
  'Across o d p q,Edge o d p q',
  'Across o d p r,Across o d p q,Edge o d q r',
  'Down o d p q,Frame o d,Across o e p q,!Same d e',
  'Before o d p q,Across o d p q',
  'Before o d p q,Down o d p q',
  'Before o d p r,Down o d p q,Across o d q r',
  'Before o d p r,Down o d p q,Across o d r q',
  'West o d o,Frame o d',
  'West o d p,Down o d o p',
  'North o d o,Frame o d',
  'North o d p,Across o d o p',
  'Row o d p p,West o d p',
  'Row o d q p,West o d p,Across o d p q',
  'Col o d p p,North o d p',
  'Col o d q p,North o d p,Down o d p q'
]]

// Instancier les règles B33 dans tous les repères. Les composantes,
// les contacts demandés et les étiquettes de la grammaire sont partagés.
const {labels,layers}=metrics(4)
const scoped=layers.map(layer=>layer.map(line=>{
  const [head,...body]=line.split(',').map(atom=>
    /^(In|Arc|Pair|K\d+) /.test(atom)?atom:atom.replace(' ',' origin dir '))
  return [head,'Frame origin dir',...body].join(',')
}))
const run=program([...components,...geometry,...scoped,[
  'Mismatch c g h,Fewer o d c g h',
  'Mismatch c g h,More o d c g h'
],[
  'Invariant c g h,Equal o d c g h,!Mismatch c g h'
]])
export const anonymous=data=>run({...data,...labels})
