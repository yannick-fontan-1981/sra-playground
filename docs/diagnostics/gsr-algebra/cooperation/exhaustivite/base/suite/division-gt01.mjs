// B255. Schéma syntaxique pour strates E07 + C. Aucune ligne de données
// n'est parcourue ici. La clé lie les paramètres libres de la réponse.
import {program} from './strates.mjs'

export function divide(answer,key,required,support,nonempty=false){
  const witness='Seen'+answer,exception='Bad'+answer
  return [[
    witness+','+key+','+required,
    exception+','+key+','+required+',!'+support
  ],[
    answer+','+(nonempty?witness:key)+',!'+exception
  ]]
}

// Les deux divisions de B252 sur ses relations intermédiaires, sans
// reconstruire ici la garantie ou la projection des producteurs.
export const common=program([
  ...divide('Common a','Domain a','B s','Works s a',true),
  ...divide('Necessary p','Property p','Producer s','Holds p s',true)
])

// Même schéma avec un témoin obligatoire aux DEUX étages.
export const macro=program([
  ...divide('Safe t a','Garde t,Domain a','T2 t a u','G u',true),
  ...divide('Guaranteed s a','Domain s,Domain a','T1 s t','Safe t a',true)
])
export const call=program(divide('Applicable p','Appel p','Requis p r','Fourni p r'))
export const modal=program(divide('Necessary w','Domain w','Acc w v','P v'))
export const distributed=program(divide('Group w','Domain w','Acc1 w v,Acc2 w v','P v'))
export const residual=program(divide('X y z','Domain y,Domain z','R x y','S x z'))
export const frontier=program([
  ['Weak n m,Gain1 n m,Gain2 n m'],
  ...divide('Best m','C m','C n,Weak n m','Weak m n')
])

// R01. Variante par faits de regress, pour opérateurs à effets disjoints.
// Une régression possible et une étape productive du plan sont distinguées.
export const regress=program([
  [
    'Deleted a,Goal f,Remove a f',
    'Useful a,Goal f,Add a f'
  ],[
    'Feasible a,Action a,!Deleted a',
    'Productive a,Feasible a,Useful a',
    'Before a f,Feasible a,Goal f,!Add a f',
    'Before a f,Feasible a,Need a f'
  ]
])

// Y04. Les mondes après information sont des couples (monde, événement).
// Les événements sont purement informatifs, sans modification des faits.
export const information=program([[
  'Survive w e,Enabled w e',
  'After i w e v f,Access i w v,EventAccess i e f,Enabled w e,Enabled v f'
]])

// E5-09. Une trace est un quadruplet (ancien x,y, nouveau u,v).
// Chaque mode doit expliquer toutes les traces avec ses propres règles.
const modes=['Sync','AB','BA']
export const updates=program([
  [
    'Sync x y u v,A x y u,B x y v',
    'AB x y u v,A x y u,B u y v',
    'BA x y u v,B x y v,A x v u'
  ],
  modes.map(m=>'Reject'+m+' x y u v,Observed x y u v,!'+m+' x y u v'),
  modes.map(m=>'Conflict'+m+',Reject'+m+' x y u v'),
  modes.map(m=>'Fits'+m+',!Conflict'+m)
])
