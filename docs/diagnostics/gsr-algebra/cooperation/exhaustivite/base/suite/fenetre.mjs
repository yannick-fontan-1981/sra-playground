// B134. Une observation par date d'événement, éventuellement reçue plus tard.
import {timeline, pastRules} from './prefixe.mjs'
import {certificate, leafRules} from './couverture.mjs'

const solve = certificate([
  ...pastRules, ...leafRules,
  'Until i,End k i',
  'Until i,Next i j,Until j',
  'After j,Start k i,Next i j',
  'After j,After i,Next i j',
  'Step k i j,Root k,Next i j,After j,Until j',
  'Pass k j,Step k i j,Negative j r,Past r',
  'Fail k j,Step k i j,Positive j r,Past r'
])

// Une retransmission identique est idempotente. Deux contenus distincts
// pour la même case ne constituent pas une révision du fait.
export function checkSlot(known, key, value) {
  if (value !== null && typeof value !== 'boolean') throw Error('lecture invalide')
  if (known.has(key) && known.get(key) !== value) throw Error('case contradictoire')
  known.set(key, value)
}

export function windowProof({ticks, entry, end, asOf, events}, options) {
  const {times, Next, Cut} = timeline(ticks, asOf)
  if (ticks.some((t, i) => i !== t) || !times.has(entry) || !times.has(end) ||
      entry > end || end > asOf) throw Error('fenêtre invalide')
  const Positive = [], Negative = [], known = new Map()
  for (const {at, revision, value} of events) {
    if (!times.has(at) || at === 0 || !times.has(revision) || revision < at)
      throw Error('date invalide')
    checkSlot(known, at, value)
    if (value !== null) (value ? Positive : Negative).push([at, revision])
  }
  return solve({Next, Cut, Positive, Negative, Start: [[0, entry]], End: [[0, end]]}, options)
}
