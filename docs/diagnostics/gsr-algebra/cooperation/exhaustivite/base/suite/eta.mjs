// Suivi de la suffisance depuis B130. Une ligne = une demande de chantier,
// jamais une commande, un lot, un fragment ou une comparaison réussie.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const read = f => readFileSync(new URL(f, import.meta.url), 'utf8').replaceAll('\r','')
const contracts = new Map(), groups = new Set()
let group
for (const line of read('INDEX-B104.md').split('\n')) {
  if (line.startsWith('## ')) group = line.match(/^## (G[IAT]\d+)$/)?.[1]
  if (!group || !line.startsWith('| [')) continue
  const [, link,, services, needs] = line.split('|').map(x => x.trim())
  const id = link.match(/^\[([^\]]+)\]/)[1]
  assert(!contracts.has(id), id)
  contracts.set(id, {group, profile: JSON.stringify([services, needs])})
  groups.add(group)
}
const historical = [...contracts].filter(([, c]) => c.group === 'GT01').length
const initial = new Set([...contracts].filter(([, c]) => c.group !== 'GT01').map(([id]) => id))
const profiles = ids => {
  const sizes = new Map()
  for (const id of ids) {
    const {profile} = contracts.get(id)
    sizes.set(profile, 1 + (sizes.get(profile) ?? 0))
  }
  return [...sizes.values()]
}
const counts = {catalogue: contracts.size, historical, initial: initial.size,
  groups: groups.size - 1, profiles: profiles(initial).length}
assert.deepEqual(Object.values(counts), [443,47,396,31,69])

// Déclarations à faire relire. Un chemin présent ne démontre pas un théorème.
function track(prompts) {
  const open = new Set(initial), seen = new Set()
  for (const {lots,result,closed,reopened} of prompts) {
    assert(lots && !seen.has(lots), 'demande dupliquée')
    seen.add(lots)
    assert(read(result).trim())
    for (const id of reopened) {
      assert(initial.has(id) && !open.has(id) && !Object.hasOwn(closed,id), id)
      open.add(id)
    }
    for (const [id,path] of Object.entries(closed)) {
      assert(open.delete(id), 'hors inventaire ou doublon '+id)
      assert(read(path).includes(id), 'preuve introuvable '+id)
    }
  }
  const net = initial.size - open.size
  const sizes = profiles(open)
  const internal = [...open].filter(id => contracts.get(id).group.startsWith('GI')).length
  const closed = [...initial].filter(id => !open.has(id))
  const affectedGroups = [...new Set(closed.map(id => contracts.get(id).group))]
  const inGroup = (ids,g) => [...ids].filter(id => contracts.get(id).group === g).length
  const byGroup = Object.fromEntries(affectedGroups.map(g => [g, {
    initial:inGroup(initial,g), remaining:inGroup(open,g), closed:closed.filter(id => contracts.get(id).group === g)
  }]))
  return {prompts:prompts.length, netClosed:net, remaining:open.size, byGroup,
    internal, external:open.size - internal, profilesRemaining:sizes.length,
    promptsAtObservedRate: !open.size ? 0 : net ? Math.ceil(open.size * prompts.length / net) : null,
    scenarios:[1,3,6].map(perPrompt => ({perPrompt,
      mixed:Math.ceil(open.size / perPrompt),
      oneProfilePerPrompt:sizes.reduce((n,size) => n + Math.ceil(size / perPrompt),0)}))}
}
// Contrôle du compteur sur un identifiant fictivement fermé puis rouvert.
// Ces données de test ne sont jamais ajoutées au registre de recherche.
const sample = {lots:'test', result:'B134.md', closed:{I02:'B134.md'}, reopened:[]}
assert.equal(track([sample]).remaining, 395)
assert.equal(track([sample, {...sample,lots:'undo',closed:{},reopened:['I02']}]).netClosed, 0)
assert.throws(() => track([sample, {...sample,lots:'twice'}]), /doublon/)
const {prompts, baseProofs} = JSON.parse(read('suivi-prompts.json'))
export const sufficiency = track(prompts)
const obligations = ['commonRepresentation','historicalScopeRechecked',
  'generatorLowerBounds','smallerAlternativesExcluded']
const pending = obligations.filter(key => {
  const path = baseProofs[key]
  if (path === null) return true
  assert(read(path).trim(), key)
  return false
})
if (sufficiency.remaining) pending.push('integralTranslations')
const minimum = {pending, status: pending.length ? 'open' : 'declared-proved-for-fixed-vocabulary'}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify({counts, sufficiency, minimum}, null, 2))
