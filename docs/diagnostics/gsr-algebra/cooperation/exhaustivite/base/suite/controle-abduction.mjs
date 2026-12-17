// B132. Oracle sémantique indépendant, sans chaînage ni minimisation gloutonne.
import assert from 'node:assert/strict'
import {minimalExplanation} from './predicat-horn.mjs'

const range = n => Array.from({length: n}, (_, i) => i)
const bit = (mask, atom) => Boolean(mask & (1 << atom))
const counts = {theories: 0, masks: 0, orderedPairs: 0, impossible: 0, empty: 0, multipleMinima: 0}
function check(spec) {
  const {propositions: n, goal, observations, assumptions, rules} = spec
  const models = range(2 ** n).filter(m => observations.every(a => bit(m, a)) &&
    rules.every(r => bit(m, r.head) || !r.body.every(a => bit(m, a))))
  const masks = range(2 ** assumptions.length)
  const subsets = masks.map(s => assumptions.filter((_, i) => bit(s, i)))
  const valid = masks.map(s => {
    const extensions = models.filter(m => subsets[s].every(a => bit(m, a)))
    assert(extensions.length)
    return extensions.every(m => bit(m, goal))
  })
  for (const s of masks) for (const t of masks) if ((s & t) === s) {
    assert(!valid[s] || valid[t])
    counts.orderedPairs++
  }
  const minima = masks.filter(t => valid[t] && !masks.some(s => s !== t && (s & t) === s && valid[s]))
  const answer = minimalExplanation(spec)
  assert.equal(answer.status, 'complete')
  assert.equal(answer.contract, 'positive-horn-explanation')
  assert.equal(answer.satisfiable, minima.length > 0)
  assert.equal(answer.circuitGates, 2 + assumptions.length + n * (n + rules.length +
    rules.reduce((total, r) => total + r.body.length, 0)))
  if (!minima.length) {
    assert.equal(answer.witnessAtoms, null)
    counts.impossible++
  } else {
    assert(minima.some(s => JSON.stringify(subsets[s]) === JSON.stringify(answer.witnessAtoms)))
    if (valid[0]) counts.empty++
    if (minima.length > 1) counts.multipleMinima++
  }
  counts.theories++
  counts.masks += masks.length
  return answer.witnessAtoms
}

// Trois atomes, toutes les théories de 0 à 2 règles distinctes et
// les 3² rôles des deux atomes autres que le but.
const atoms = range(3)
const pool = atoms.flatMap(head => range(8).map(m => ({head, body: atoms.filter(a => bit(m, a))})))
const families = [[], ...pool.flatMap((r, i) => [[r], ...pool.slice(i + 1).map(s => [r, s])])]
for (const rules of families) for (const code of range(9)) {
  const withRole = role => [0, 1].filter(a => Math.floor(code / 3 ** a) % 3 === role)
  check({propositions: 3, goal: 2, observations: withRole(1), assumptions: withRole(2), rules})
}
assert.equal(counts.theories, 2709)
const alternatives = {propositions: 5, goal: 4, observations: [], assumptions: [0, 1, 2],
  rules: [{head: 4, body: [0]}, {head: 3, body: [1, 2]}, {head: 4, body: [3]}]}
assert.deepEqual(check(alternatives), [1, 2])
assert.deepEqual(check({...alternatives, assumptions: [2, 1, 0]}), [0])
const cut = minimalExplanation(alternatives, {maxSteps: 1})
assert.equal(cut.status, 'interrupted')
assert.equal(cut.witnessAtoms, null)
for (const bad of [
  {constraints: [[0, 1]]}, {bot: 3}, {rules: [{head: 4, body: [1], unless: [2]}]},
  {rules: [{head: 4, body: [-1]}]}, {goal: 0}, {observations: [4]}, {goal: 5}
]) assert.throws(() => minimalExplanation({...alternatives, ...bad}))
assert.throws(() => minimalExplanation(alternatives, {constraints: [[0, 1]]}), /hors fragment/)
// a entraîne g mais a et b sont incompatibles. Aucune requête GI01-MIN.
const coherentExplanation = mask => bit(mask, 0) && !bit(mask, 1)
assert(coherentExplanation(1) && !coherentExplanation(3))
console.log(JSON.stringify({tests: counts, promotionIntegrale: 0}))
