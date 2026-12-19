// Suivi de la suffisance depuis B130. Une ligne = une demande de chantier,
// jamais une commande, un lot, un fragment ou une comparaison réussie.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {gt01,exactReview} from './eta-gt01.mjs'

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
  const effort = {GI:0,GA:0}
  for (const {lots,result,closed,reopened,scope} of prompts) {
    assert(scope==='mixed' || Object.hasOwn(effort,scope), 'périmètre GI, GA ou mixed')
    if (scope!=='mixed') {
      effort[scope]++
      for (const id of [...reopened,...Object.keys(closed)])
        assert(contracts.get(id)?.group.startsWith(scope), 'périmètre incohérent '+id)
    }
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
  // Les 31 groupes de B104 restent historiques. Repartir des identifiants
  // encore ouverts permet aussi de compter une réouverture de groupe.
  const active = new Set([...open].map(id=>contracts.get(id).group))
  const completedGroups = [...groups].filter(g=>g!=='GT01' && !active.has(g))
  assert.equal(active.size + completedGroups.length,counts.groups)
  for (const g of completedGroups) assert.equal(byGroup[g].remaining,0)
  const project = (n,k,base) => !n ? 0 : k ? Math.ceil(n*base/k) : null
  const mixedPrompts = prompts.length-effort.GI-effort.GA
  const byScope = Object.fromEntries(Object.keys(effort).map(scope=>{
    const count = xs => [...xs].filter(id=>contracts.get(id).group.startsWith(scope)).length
    const remaining = count(open), netClosed = count(closed)
    return [scope,{prompts:effort[scope],netClosed,remaining,
      projectedPrompts:mixedPrompts ? null : project(remaining,netClosed,effort[scope])}]
  }))
  const parts = Object.values(byScope).map(s => s.projectedPrompts)
  const total = parts.includes(null) ? null : parts.reduce((a,b) => a+b,0)
  const segmentedProjection = {prompts:total,minutesAtTenEach:total===null ? null : 10*total}
  const last = prompts.at(-1)
  const lastRate = last ? Object.keys(last.closed).length-last.reopened.length : 0
  const alternative = (n,k) => {
    const requests=project(open.size,n,k)
    return {prompts:requests,minutesAtTenEach:requests===null?null:requests*10}
  }
  return {prompts:prompts.length, netClosed:net, remaining:open.size, groupsRemaining:active.size, completedGroups, byGroup, byScope, mixedPrompts, segmentedProjection,
    alternativeExtrapolations:{
      allPrompts:alternative(net,prompts.length),
      lastPrompt:alternative(Math.max(0,lastRate),1)
    },
    internal, external:open.size - internal, profilesRemaining:sizes.length,
    promptsAtObservedRate: project(open.size,net,prompts.length),
    scenarios:[1,3,6].map(perPrompt => ({perPrompt,
      mixed:Math.ceil(open.size / perPrompt),
      oneProfilePerPrompt:sizes.reduce((n,size) => n + Math.ceil(size / perPrompt),0)}))}
}
// Contrôle du compteur sur un identifiant fictivement fermé puis rouvert.
// Ces données de test ne sont jamais ajoutées au registre de recherche.
const sample = {lots:'test', scope:'GI', result:'B134.md', closed:{I02:'B134.md'}, reopened:[]}
const externalSample = {...sample,lots:'test-ga',scope:'GA',result:'B143.md',closed:{G01:'B143.md'}}
assert.equal(track([sample]).remaining, 395)
for (const cases of [[],[sample],[externalSample],[sample,{...externalSample,scope:'mixed'}]])
  assert.equal(track(cases).segmentedProjection.prompts,null)
assert.deepEqual(track([sample,externalSample]).segmentedProjection,{prompts:394,minutesAtTenEach:3940})
assert.equal(track([sample,externalSample,{...sample,lots:'undo',closed:{},reopened:['I02']}])
  .segmentedProjection.prompts,null)
assert.equal(track([sample]).byScope.GA.projectedPrompts, null)
assert.equal(track([{...sample,scope:'mixed'}]).byScope.GI.projectedPrompts,null)
assert.equal(track([{...sample, closed:{}}]).alternativeExtrapolations.lastPrompt.minutesAtTenEach,null)
assert.throws(() => track([{...sample,scope:'GA'}]),/périmètre/)
assert.equal(track([sample, {...sample,lots:'undo',closed:{},reopened:['I02']}]).netClosed, 0)
assert.throws(() => track([sample, {...sample,lots:'twice'}]), /doublon/)
// Un groupe entier puis le retrait d’une seule fiche. Le registre réel
// peut continuer à évoluer, y compris en sens inverse.
const language = [...initial].filter(id=>contracts.get(id).group==='GA04')
assert.equal(language.length,21)
const lastLanguage = new Set(['E8-01','E13-08','E13-09','E13-10','E13-14','E13-16','E22-02','E22-09'])
const fixture = {...externalSample, result:'B157.md',
  closed:Object.fromEntries(language.map(id=>[id,lastLanguage.has(id)?'B157.md':'B154.md']))}
const allLanguage = track([fixture])
assert.deepEqual(allLanguage.completedGroups,['GA04'])
assert.equal(allLanguage.groupsRemaining,30)
const undoLanguage = track([fixture,{...externalSample,lots:'undo',closed:{},reopened:['E13-08']}])
assert.deepEqual(undoLanguage.completedGroups,[])
assert.equal(undoLanguage.groupsRemaining,31)
assert.equal(undoLanguage.byGroup.GA04.remaining,1)
const {prompts, baseProofs} = JSON.parse(read('suivi-prompts.json'))
export const sufficiency = track(prompts)
const obligations = ['commonRepresentation','historicalScopeRechecked',
  'generatorLowerBounds','smallerAlternativesExcluded']
const historicalIds = [...contracts].filter(([, c]) => c.group === 'GT01').map(([id]) => id)
const reviewed = exactReview(gt01,historicalIds)
// Un chemin seul ne valide pas une représentation périmée ou incomplète.
const commonPath=baseProofs.commonRepresentation
const common=commonPath&&reviewed&&!sufficiency.remaining
  ? (await import('./registre-commun.mjs')).registry : null
const representationCurrent=Boolean(common?.current&&read(commonPath).includes(common.signature))
const relativeMinimum=representationCurrent
  ? (await import('./bornes-communes.mjs')).checkedMinimum(read,common.signature,baseProofs.generatorLowerBounds)
  : null
const alternative=relativeMinimum&&baseProofs.smallerAlternative
  ? (await import('./alternatives.mjs')).checkedAlternative(read,relativeMinimum,baseProofs)
  : null
const pending = obligations.filter(key => {
  if(key==='smallerAlternativesExcluded'&&alternative)return false
  if(key==='generatorLowerBounds'&&!relativeMinimum)return true
  if(key==='commonRepresentation'&&!representationCurrent)return true
  const path = baseProofs[key]
  if (path === null || (key === 'historicalScopeRechecked' && !reviewed)) return true
  assert(read(path).trim(), key)
  return false
})
if (sufficiency.remaining) pending.push('integralTranslations')
const minimum = {relativeMinimum, alternative, pending,
  refuted:alternative?['smallerAlternativesExcluded']:[],
  status: pending.length ? 'open' : alternative ? 'refuted-in-B266' : 'declared-proved-for-fixed-vocabulary'}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify({counts, sufficiency, representationCurrent, historicalReview: {validated:gt01.validated.length,remaining:gt01.remaining,exact:reviewed}, minimum}, null, 2))
