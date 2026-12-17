// B138 · D03. Le programme dérive les paires et la position qui varie.
import {program} from './strates.mjs'
import {archive, archiveRules, names} from './archive.mjs'
import {foldRules} from './couverture.mjs'

const solve = program([[...archiveRules,
  'Identity e e,Visible e',
  'Identical v v,Cell e i v',
  'Identical v v,Result e v'
],[
  'Pair l r,Visible l,Visible r,!Identity l r',
  'Start l r i,Pair l r,Origin i',
  'Common l r i,Pair l r,Cell l i v,Cell r i v',
  'Changed l r i,Pair l r,Cell l i v,Cell r i w,!Identical v w',
  'Both l r i,Common l r i',
  'Both l r i,Changed l r i',
  ...foldRules('Prefix','l r','Start','Step','Common'),
  ...foldRules('ReadPrefix','l r','Start','Step','Both'),
  'One l r j j,Prefix l r i,Step i j,Changed l r j',
  'One l r f j,One l r f i,Step i j,Common l r j',
  'Isolated l r f,One l r f j,Last j',
  'SameContext l r,Prefix l r j,Last j',
  'Complete l r,ReadPrefix l r j,Last j',
  'DifferentOutcome l r,Pair l r,Result l v,Result r w,!Identical v w',
  'EqualOutcome l r,Pair l r,Result l v,Result r v',
  'Contrast l r f,Isolated l r f,DifferentOutcome l r',
  'Opposed l r,SameContext l r,DifferentOutcome l r'
],[
  'Missing l r i,Pair l r,Step j i,!Both l r i',
  'UnknownOutcome l r,Pair l r,!DifferentOutcome l r,!EqualOutcome l r'
]])

function scalar(v) {
  if (!['boolean','string'].includes(typeof v) && !Number.isFinite(v)) throw Error('scalaire invalide')
  return JSON.stringify(v)
}

// -1 et -2 codent commande et rôle. Les clés de contexte sont des chaînes.
export function pairs(spec) {
  const {facts} = archive(spec)
  names(spec.factors)
  const keys = [0,-1,-2,...spec.factors], allowed = new Set(spec.factors)
  const Cell = [], Result = []
  for (const {id,before,command,role,outcome} of spec.events) {
    if (!before || typeof before !== 'object' || Array.isArray(before)) throw Error('contexte invalide')
    Cell.push([id,-1,scalar(command)],[id,-2,scalar(role)])
    for (const [key,value] of Object.entries(before)) {
      if (!allowed.has(key)) throw Error('champ hors schéma')
      Cell.push([id,key,scalar(value)])
    }
    if (outcome !== undefined) Result.push([id,scalar(outcome)])
  }
  return solve({...facts,Cell,Result,Origin:[[0]],Last:[[keys.at(-1)]],
    Step:keys.slice(1).map((v,i) => [keys[i],v])})
}
