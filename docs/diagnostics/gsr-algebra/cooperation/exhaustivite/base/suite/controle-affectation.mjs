// B127. Obligations de Q02 et d'E8-08 confrontées aux noyaux existants.
// Les variantes hors hypothèse restent ouvertes.
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {matching} from './couplage.mjs'
import {stableMatching} from './gi01.mjs'

const range = n => Array.from({length: n}, (_, index) => index)
const permutations = values => values.length
  ? values.flatMap((value, index) => permutations([...values.slice(0, index), ...values.slice(index + 1)]).map(rest => [value, ...rest]))
  : [[]]
const started = performance.now()

function injections(actorCount, targetCount, allowed) {
  const found = []
  function walk(actor, used, pairs) {
    if (actor === actorCount) { found.push(pairs); return }
    for (const target of range(targetCount)) {
      if (used.has(target) || !allowed(actor, target)) continue
      used.add(target)
      walk(actor + 1, used, [...pairs, [actor, target]])
      used.delete(target)
    }
  }
  walk(0, new Set(), [])
  return found
}

const q02 = {matrices: 0, injections: 0, ambiguous: 0, impossible: 0, emptyRefused: 0, jointCounterexample: false, unequalStableRefused: false}
for (const actors of range(3)) for (const targets of range(3)) {
  if (!actors || !targets) {
    assert.throws(() => matching(range(actors), range(targets), () => true))
    q02.emptyRefused++
    const answers = injections(actors, targets, () => true)
    assert.equal(answers.length, actors ? 0 : 1)
    continue
  }
  for (const code of range(1 << (actors * targets))) {
    const allowed = (actor, target) => Boolean((code >> (actor * targets + target)) & 1)
    const answers = injections(actors, targets, allowed)
    const proof = matching(range(actors), range(targets), allowed)
    const pairs = proof('Pair').map(row => [row[0], row[1]]).sort((left, right) => left[0] - right[0])
    assert.equal(Boolean(proof('Injection').length), answers.length > 0)
    assert.equal(Boolean(proof('Impossible').length), answers.length === 0)
    assert.equal(Boolean(proof('Bijection').length), answers.some(answer => new Set(answer.map(([, target]) => target)).size === targets))
    assert.equal(Boolean(proof('Ambiguous').length), answers.length > 1)
    if (answers.length) {
      assert.equal(pairs.length, actors)
      assert(answers.some(answer => JSON.stringify(answer) === JSON.stringify(pairs)))
    } else assert(pairs.length < actors)
    q02.matrices++
    q02.injections += answers.length
    if (answers.length > 1) q02.ambiguous++
    if (!answers.length) q02.impossible++
  }
}
const joint = matching([0, 1], [0, 1], () => true)
const edgeInjections = injections(2, 2, () => true)
const passageAllows = pairs => pairs.length <= 1
assert(joint('Injection').length > 0)
assert(edgeInjections.length > 0)
assert.equal(edgeInjections.filter(passageAllows).length, 0)
q02.jointCounterexample = true
assert.throws(() => stableMatching([[0]], [[0, 1]]))
q02.unequalStableRefused = true

function stableOnes(men, women) {
  return permutations(range(men.length)).filter(order => {
    const pairs = order.map((woman, man) => [man, woman])
    return pairs.every(([man, woman]) => range(men.length).every(other => {
      if (other === man) return true
      const otherWoman = order[other]
      const manPrefers = men[man].indexOf(woman) < men[man].indexOf(otherWoman)
      const womanPrefersOther = women[otherWoman].indexOf(man) < women[otherWoman].indexOf(other)
      return manPrefers || !womanPrefersOther
    }))
  }).map(order => order.map((woman, man) => [man, woman]))
}
function optimalForProposers(chosen, family, men) {
  return family.every(other => chosen.every(([man, woman]) => {
    const alternative = other.find(([candidate]) => candidate === man)[1]
    return men[man].indexOf(woman) <= men[man].indexOf(alternative)
  }))
}

const stable = {profiles: 0, stableMatchings: 0, budgetInterrupted: false, tieRefused: false, costOptimumUnstable: false}
for (const size of [0, 1, 2]) {
  const orders = permutations(range(size))
  const profiles = size ? Array.from({length: orders.length ** (2 * size)}, (_, code) => {
    const rows = []
    let rest = code
    for (let index = 0; index < 2 * size; index++) {
      rows.push(orders[rest % orders.length])
      rest = Math.floor(rest / orders.length)
    }
    return {men: rows.slice(0, size), women: rows.slice(size)}
  }) : [{men: [], women: []}]
  for (const profile of profiles) {
    const answer = stableMatching(profile.men, profile.women)
    const family = size ? stableOnes(profile.men, profile.women) : [[]]
    assert.equal(answer.status, 'complete')
    assert(family.some(matchingPairs => JSON.stringify(matchingPairs) === JSON.stringify(answer.pairs)))
    assert(optimalForProposers(answer.pairs, family, profile.men))
    stable.profiles++
    stable.stableMatchings += family.length
  }
}
const unstableOptimum = [[0, 0], [1, 1]]
const men = [[0, 1], [0, 1]]
const women = [[1, 0], [0, 1]]
const produced = stableMatching(men, women)
const costs = {'0,0': 1, '1,1': 1, '0,1': 100, '1,0': 100}
const costOf = pairs => pairs.reduce((sum, pair) => sum + costs[pair.join(',')], 0)
assert(costOf(unstableOptimum) < costOf(produced.pairs))
assert(!stableOnes(men, women).some(pairs => JSON.stringify(pairs) === JSON.stringify(unstableOptimum)))
assert(stableOnes(men, women).some(pairs => JSON.stringify(pairs) === JSON.stringify(produced.pairs)))
stable.costOptimumUnstable = true
const cut = stableMatching(men, women, {maxSteps: 0})
assert.equal(cut.status, 'interrupted')
assert.equal(cut.pairs, null)
stable.budgetInterrupted = true
assert.throws(() => stableMatching([[0, 0]], [[0]]))
stable.tieRefused = true

const coverage = {
  Q02: [
    {obligation: 'injection binaire sur populations non vides', status: 'couverte-par-B73', evidence: q02.matrices},
    {obligation: 'bijection lorsque les deux côtés sont couverts', status: 'couverte-par-B73', evidence: 'fait Bijection'},
    {obligation: 'certificat d’impossibilité d’injection', status: 'couverte-par-B73', evidence: q02.impossible},
    {obligation: 'lire Pair sans le fait Injection', status: 'incorrecte', evidence: 'un reliquat partiel peut accompagner Impossible'},
    {obligation: 'existence d’une seconde injection', status: 'couverte-par-B73-sans-liste', evidence: q02.ambiguous},
    {obligation: 'listes vides', status: 'ouverte', evidence: q02.emptyRefused + ' refus du noyau; injection vide mathématiquement unique'},
    {obligation: 'contrainte conjointe hors arêtes', status: 'ouverte', evidence: 'le noyau répond Injection alors qu’aucune injection jointe n’existe'},
    {obligation: 'coût ou préférences', status: 'hors-contrat-Q02', evidence: 'non demandés par la fiche'}
  ],
  E8_08: [
    {obligation: 'un appariement stable strict complet équilibré', status: 'couverte-par-GI01-STABLE', evidence: stable.profiles},
    {obligation: 'optimalité des proposeurs parmi les stables', status: 'couverte-jusqu’à-taille-2-et-par-preuve', evidence: stable.stableMatchings},
    {obligation: 'famille de tous les stables', status: 'non-couverte', evidence: 'une seule sortie'},
    {obligation: 'audit d’un appariement fourni', status: 'non-couverte', evidence: 'le noyau construit, il ne reçoit pas un appariement à juger'},
    {obligation: 'optimum de coût', status: 'non-couverte-et-distincte', evidence: stable.costOptimumUnstable},
    {obligation: 'ex æquo, listes incomplètes, populations inégales', status: 'ouverte', evidence: 'entrées refusées'},
    {obligation: 'budget interrompu', status: 'indéterminé', evidence: stable.budgetInterrupted}
  ]
}
console.log(JSON.stringify({
  scope: 'B127 frontières de Q02 et E8-08; aucune promotion intégrale',
  tests: {q02, stable}, coverage, promotionIntegrale: 0,
  milliseconds: Math.round((performance.now() - started) * 1000) / 1000
}, null, 2))
