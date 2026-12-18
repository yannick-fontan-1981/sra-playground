// B258. Compléments exécutables des huit réponses B5, sur tables closes.
import {program} from './strates.mjs'
import {divide} from './division-gt01.mjs'

// Les noms des tables sont fixés à la compilation. Une image vide est licite.
function compare(left,right,direct,scope){
  return [
    ['Via x z,'+left+' x y,'+right+' y z'],
    ...divide('Covered x',scope+' x','Via x z',direct+' x z'),
    ...divide('Complete x',scope+' x',direct+' x z','Via x z'),
    [
      'OnlyVia x z,'+scope+' x,Via x z,!'+direct+' x z',
      'OnlyDirect x z,'+scope+' x,'+direct+' x z,!Via x z',
      'Mismatch,'+scope+' x,!Covered x',
      'Mismatch,'+scope+' x,!Complete x'
    ],
    ['Agree,!Mismatch']
  ]
}
export const cycle=program(compare('AB','BC','AC','Commun'))
export const arrows=program([
  ...compare('Ff','Fg','Fgf','Domain'),
  ['Diag x x,Support x'],
  ['WrongId,Diag x y,!Fid x y','WrongId,Fid x y,!Diag x y'],
  ['Identity,!WrongId']
])

// Les deux prémisses extérieures sont distinctes : fiabilité des préfixes
// en entrée et absence de travail spontané. Ici tout message peut réveiller.
export const snapshot=program([
  [
    'Orphan m,Reçu m,!Envoyé m',
    'Transit m,Envoyé m,!Reçu m',
    'Invalid,Orphan m',
    'Busy,Actif p',
    'Busy,Transit m'
  ],
  ['Coherent,!Invalid','Terminated,!Invalid,!Busy']
])
export const merge=program([[
  'Violation x y z,Fusion x y z,I x,I y,!I z',
  'Broken,Violation x y z'
]])

// Verdict de transfert uniquement. Réel sert à contrôler les inclusions.
export const bounds=program([
  [
    'BadHigh,Réel x,!Haut x',
    'BadLow,Bas x,!Réel x',
    'Alarm,Haut x,Danger x',
    'Witness x,Bas x,Danger x'
  ],[
    'Safe,!BadHigh,!Alarm',
    'Unsafe,Witness x,!BadLow'
  ],[
    'Unknown,!Safe,!Unsafe'
  ]
])

const equivalence=name=>[
  'Invalid,Domain x,!'+name+' x x',
  'Invalid,'+name+' x y,!'+name+' y x',
  'Invalid,'+name+' x y,'+name+' y z,!'+name+' x z'
]
export const quotient=program([
  ['Defined x,F x u','Id x x,Domain x'],
  [
    ...equivalence('C'),...equivalence('D'),
    'Invalid,Domain x,!Defined x',
    'Invalid,F x u,F x v,!Id u v',
    'Counter x y u v,C x y,F x u,F y v,!D u v',
    'Broken,Counter x y u v'
  ],[
    'Descends,!Invalid,!Broken',
    'Refuted,!Invalid,Broken'
  ]
])

// Exhaustive est un engagement sur tout l'univers dénombré, indépendant
// des étiquettes cherchées. Sans lui le relevé peut rester partiel.
export const calculus=program([
  [
    'Path i j x y z,R i x y,R j y z',
    'Named x z,R k x z',
    'Witness i j k x y z,Path i j x y z,R k x z',
    'Alternative i j k,Witness i j k x y z',
    'Seen i j,Path i j x y z'
  ],[
    'Unlabelled i j x y z,Path i j x y z,!Named x z',
    'NoExample i j,Label i,Label j,!Seen i j',
    'Absent i j k,Label i,Label j,Label k,!Alternative i j k'
  ],[
    'Excluded i j k,Absent i j k,Exhaustive',
    'Unknown i j k,Absent i j k,!Exhaustive'
  ]
])
