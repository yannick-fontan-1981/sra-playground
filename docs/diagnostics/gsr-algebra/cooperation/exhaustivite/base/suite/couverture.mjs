// B134. Un même pli sur des chaînes fournies. La position initiale ne
// porte aucune obligation. Une réfutation locale suffit, même avant la fin.
import {program} from './strates.mjs'

const coverage = [
  'OkPrefix k i,Start k i',
  'OkPrefix k j,OkPrefix k i,Step k i j,Pass k j',
  'ReadPrefix k i,Start k i',
  'ReadPrefix k j,ReadPrefix k i,Step k i j,Read k j',
  'All k,End k i,OkPrefix k i',
  'Covered k,End k i,ReadPrefix k i',
  'Violation k,Fail k i',
  'Accepted,Root k,All k',
  'Refuted,Root k,Violation k',
  'Complete,Root k,Covered k'
]

// Sur l'instantané clos des preuves seulement. Inconnu ne signifie jamais absent.
const silence = ['Unknown,Root k,!Accepted,!Refuted']

export function certificate(rules) {
  const positive = [...rules, ...coverage]
  const evidence = program([positive])
  const explicit = program([positive, silence])
  return (facts, {explicitUnknown = true} = {}) =>
    (explicitUnknown ? explicit : evidence)({...facts, Root: [[0]]})
}

// Un slot élémentaire est lisible exactement quand il est signé.
// Une chaîne composée propage sa couverture séparément de son verdict.
export const leafRules = [
  'Read k i,Pass k i',
  'Read k i,Fail k i'
]

export function chain(key, positions) {
  return positions.slice(1).map((value, i) => [key, positions[i], value])
}

// Une retransmission identique est idempotente. Deux contenus distincts
// pour la même case ne constituent pas une révision du fait.
export function checkSlot(known, key, value) {
  if (value !== null && typeof value !== 'boolean') throw Error('lecture invalide')
  if (known.has(key) && known.get(key) !== value) throw Error('case contradictoire')
  known.set(key, value)
}
