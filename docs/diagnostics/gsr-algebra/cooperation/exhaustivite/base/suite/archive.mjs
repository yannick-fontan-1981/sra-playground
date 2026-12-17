// B138. Tables immuables de versions, événements et réceptions.
import {timeline, pastRules} from './prefixe.mjs'

export const archiveRules = [
  ...pastRules,
  'Ancestor v,Head v',
  'Ancestor u,Ancestor v,Parent v u',
  'OriginOf i v s t,Record i v s t,Ancestor v,Past t,Scope s',
  'Visible i,OriginOf i v s t',
  'Before a b,Next a b',
  'Before a c,Before a b,Next b c'
]

export const name = s => typeof s === 'string' && s.length > 0
export function names(xs) {
  if (!Array.isArray(xs) || !Array.from(xs).every(name) || new Set(xs).size !== xs.length)
    throw Error('liste de noms invalide')
  return xs.map(s => [s])
}

export function archive({ticks, asOf, versions, head, scope, events}) {
  const {times, Next, Cut} = timeline(ticks, asOf)
  if (ticks[0] !== 0 || !name(scope)) throw Error('portée ou origine invalide')
  const nodes = new Set(), ids = new Set(), Parent = []
  for (const {id, parents} of versions) {
    if (!name(id) || nodes.has(id)) throw Error('version invalide')
    for (const [parent] of names(parents)) {
      if (!nodes.has(parent)) throw Error('parent absent ou cycle')
      Parent.push([id,parent])
    }
    nodes.add(id)
  }
  if (!nodes.has(head)) throw Error('tête absente')
  const Record = events.map(({id,version,scope,revision}) => {
    if (!name(id) || ids.has(id) || !name(scope) || !nodes.has(version) || !times.has(revision))
      throw Error('événement invalide')
    ids.add(id)
    return [id,version,scope,revision]
  })
  return {facts:{Next,Cut,Parent,Record,Head:[[head]],Scope:[[scope]]}, times}
}
