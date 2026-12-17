// B133. Projection de métadonnées de Trial. L'ordre des révisions est fourni.
import {program} from './strates.mjs'

const select = program([[
  'Past t,Cut t',
  'Past t,Next t u,Past u',
  'Visible e s t,Scope e,Event e s t,Past t'
]])

export function visibleSources(revisions, events, {scope, asOf}) {
  if (!Array.isArray(revisions) || !Array.isArray(events)) throw Error('listes requises')
  const name = s => typeof s === 'string' && s.length > 0
  const times = new Set()
  const Next = []
  for (const t of revisions) {
    if (!Number.isSafeInteger(t) || t < 0 || (times.size && t <= revisions[times.size - 1]))
      throw Error('révisions non ordonnées')
    if (times.size) Next.push([revisions[times.size - 1], t])
    times.add(t)
  }
  if (!times.has(asOf) || !name(scope)) throw Error('requête hors trace')
  const versions = new Map()
  const Event = events.map(({scope: e, source: s, revision: t}) => {
    if (!name(e) || !name(s) || !times.has(t)) throw Error('événement hors trace')
    const key = JSON.stringify([e, s])
    if (versions.has(key) && versions.get(key) !== t) throw Error('source contradictoire')
    versions.set(key, t)
    return [e, s, t]
  })
  return select({Next, Event, Scope: [[scope]], Cut: [[asOf]]})('Visible')
}
