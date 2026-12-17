// B135. Une fenêtre et une époque fixées. La source atteste sa dernière
// séquence, sans hypothèse d'ordre de réception.
import {timeline, pastRules} from './prefixe.mjs'
import {certificate, chain, checkSlot} from './couverture.mjs'

const solve = certificate([
  ...pastRules,
  'End k i,RootEnd k i',
  'End s n,Seal s n r,Past r',
  'Pass s i,Clear s i r,Past r',
  'Fail s i,Incident s i r,Past r',
  'Read s i,Source s,Pass s i',
  'Read s i,Source s,Fail s i',
  'Pass k s,Root k,Source s,All s',
  'Fail k s,Root k,Source s,Violation s',
  'Read k s,Root k,Source s,Covered s'
])

export function receptionProof({sources, positions, revisions, asOf, packets, markers}, options) {
  const {Next, Cut, times} = timeline(revisions, asOf)
  if (!Array.isArray(positions) || !positions.length ||
      positions.some((n, i) => n !== i)) throw Error('positions invalides')
  if (!Array.isArray(sources)) throw Error('sources invalides')
  const streams = new Map()
  const Start = [[0, 0]], Step = chain(0, [0, ...sources])
  for (const s of sources) {
    if (typeof s !== 'string' || !s || streams.has(s)) throw Error('source invalide')
    streams.set(s, {slots: new Map()})
    Start.push([s, 0])
    for (const edge of chain(s, positions)) Step.push(edge)
  }
  const Seal = [], Clear = [], Incident = []
  function stream(source, revision, i) {
    if (!streams.has(source) || !times.has(revision) || !Number.isSafeInteger(i) ||
        i < 0 || i >= positions.length) throw Error('message hors domaine')
    return streams.get(source)
  }
  for (const {source, revision, last} of markers) {
    const state = stream(source, revision, last)
    if (state.last !== undefined && state.last !== last) throw Error('clôtures incompatibles')
    state.last = last
    Seal.push([source, last, revision])
  }
  for (const {source, revision, seq, value} of packets) {
    const state = stream(source, revision, seq)
    if (!seq || (state.last !== undefined && seq > state.last)) throw Error('séquence invalide')
    checkSlot(state.slots, seq, value)
    if (value !== null) (value ? Incident : Clear).push([source, seq, revision])
  }
  return solve({Next, Cut, Start, Step, Source: sources.map(s => [s]),
    RootEnd: [[0, sources.at(-1) ?? 0]], Seal, Clear, Incident}, options)
}
