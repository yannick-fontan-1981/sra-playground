// B136. Paire désignée de deux essais, liste EXPLICITE des facteurs attendus.
import {timeline, pastRules} from './prefixe.mjs'
import {certificate, chain, leafRules} from './couverture.mjs'

const solve = certificate([
  ...pastRules, ...leafRules,
  'Less a b,Adjacent a b',
  'Less a c,Less a b,Adjacent b c',
  'Different a b,Less a b',
  'Different b a,Less a b',
  'Pair i x y,Left i x r,Right i y t,Past r,Past t',
  'Equal i,Pair i x x',
  'Unequal i,Pair i x y,Different x y',
  'Pass k i,Root k,Change i,Unequal i',
  'Fail k i,Root k,Change i,Equal i',
  'Pass k i,Root k,Control i,Equal i',
  'Fail k i,Root k,Control i,Unequal i',
  'Isolated,Root k,LastFactor i,OkPrefix k i',
  'FactorsRead,Root k,LastFactor i,ReadPrefix k i'
])

export function contrastProof({revisions, asOf, domain, factors, target, left, right}, options) {
  const {Next, Cut, times} = timeline(revisions, asOf)
  const name = x => typeof x === 'string' && x.length > 0
  if (!Array.isArray(factors) || !factors.every(name) || new Set(factors).size !== factors.length ||
      !factors.includes(target)) throw Error('facteurs invalides')
  if (!Array.isArray(domain) || !domain.length ||
      !domain.every(x => typeof x === 'string' || Number.isSafeInteger(x)) ||
      new Set(domain).size !== domain.length) throw Error('domaine invalide')
  const values = new Set(domain)
  if (!name(left.source) || !name(right.source) || left.source === right.source ||
      ['scope','command','role'].some(k => !name(left[k]) || left[k] !== right[k]))
    throw Error('essais incompatibles')
  // Les clés de facteurs sont des chaînes. 0 amorce la chaîne, -1 désigne le retour.
  const outcome = -1
  function rows(trial) {
    const {before, revision} = trial
    if (!times.has(revision) || !before || typeof before !== 'object' || Array.isArray(before) ||
        Object.keys(before).some(k => !factors.includes(k))) throw Error('essai hors schéma')
    const cells = Object.entries(before)
    if (trial.outcome !== undefined) cells.push([outcome, trial.outcome])
    if (cells.some(([, v]) => !values.has(v))) throw Error('valeur hors domaine')
    return cells.map(([i, v]) => [i, v, revision])
  }
  return solve({Next, Cut, Left: rows(left), Right: rows(right),
    Adjacent: domain.slice(1).map((v, i) => [domain[i], v]),
    Change: [[target], [outcome]], Control: factors.filter(k => k !== target).map(k => [k]),
    Start: [[0, 0]], Step: chain(0, [0, ...factors, outcome]), End: [[0, outcome]],
    LastFactor: [[factors.at(-1)]]}, options)
}
