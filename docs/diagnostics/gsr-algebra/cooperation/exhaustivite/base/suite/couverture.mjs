// B134. Un même pli sur des chaînes fournies. La position initiale ne
// porte aucune obligation. Une réfutation locale suffit, même avant la fin.
import {program} from './strates.mjs'

// Spécialisation syntaxique de B134. Les paramètres décrivent uniquement
// des noms de relations et des variables, jamais des valeurs de l'instance.
export const foldRules = (prefix, key, start, step, pass) => [
  `${prefix} ${key} i,${start} ${key} i`,
  `${prefix} ${key} j,${prefix} ${key} i,${step} i j,${pass} ${key} j`
]

const coverage = [
  ...foldRules('OkPrefix', 'k', 'Start', 'Step k', 'Pass'),
  ...foldRules('ReadPrefix', 'k', 'Start', 'Step k', 'Read'),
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
