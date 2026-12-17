// B128–B129. Le circuit est comparé à un chaînage direct et à GI01-MIN.
// Le constructeur ne reçoit aucun verdict précalculé.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {hornDerives} from './domaine-contrat.mjs'
import {derivationCircuit, retractionCircuit, minimalConflict, minimalRetraction} from './predicat-horn.mjs'

const range = n => Array.from({length: n}, (_, index) => index)
const source = readFileSync(new URL('./predicat-horn.mjs', import.meta.url), 'utf8')
assert(!source.includes('hornDerives'))
assert(!source.includes('for (const mask'))
const started = performance.now()

function evaluate(gates, output, assignment) {
  const values = []
  for (const [index, gate] of gates.entries()) {
    const [op, left, right] = gate
    if (op === 'Const') values[index] = left
    else if (op === 'Var') values[index] = assignment[left]
    else if (op === 'And') values[index] = values[left] & values[right]
    else values[index] = values[left] | values[right]
  }
  return values[output]
}
function greedy(predicate, count) {
  let mask = (1 << count) - 1
  if (!predicate(mask)) return null
  for (const index of range(count)) if (predicate(mask & ~(1 << index))) mask &= ~(1 << index)
  return mask
}
function atoms(mask, assumptions) {
  return assumptions.filter((_, index) => (mask >> index) & 1)
}
function directSteps(theory, asserted) {
  const known = new Set(theory.observations)
  for (const atom of asserted) known.add(atom)
  let steps = 0
  let changed = true
  while (changed) {
    changed = false
    for (const rule of theory.rules) {
      steps++
      if (!known.has(rule.head) && rule.body.every(atom => known.has(atom))) {
        known.add(rule.head)
        changed = true
      }
    }
  }
  return {steps, derives: known.has(theory.bot)}
}

const report = {
  scope: 'B128–B129 fragment de Horn pour F06 et L05; GI01-MIN ne construit pas le prédicat',
  construction: {theories: 0, masks: 0, monotoneChecks: 0, circuitAgrees: 0},
  composition: {conflicts: 0, retractions: 0, budgetInterrupted: 0, cardinalityGap: false, nonmonotoneGap: false, circuitHeavierThanDirect: false},
  examples: {}
}
function checkTheory(theory) {
  const derived = derivationCircuit(theory)
  const retracted = retractionCircuit(theory)
  const count = theory.assumptions.length
  for (const mask of range(1 << count)) {
    const assignment = range(count).map(index => (mask >> index) & 1)
    const asserted = atoms(mask, theory.assumptions)
    const positive = hornDerives(theory, asserted) ? 1 : 0
    const removed = theory.assumptions.filter(atom => !asserted.includes(atom))
    const negative = hornDerives(theory, removed) ? 0 : 1
    assert.equal(evaluate(derived.gates, derived.output, assignment), positive)
    assert.equal(evaluate(retracted.gates, retracted.output, assignment), negative)
    report.construction.masks++
  }
  for (const left of range(1 << count)) for (const right of range(1 << count)) {
    if ((left & right) !== left) continue
    if (hornDerives(theory, atoms(left, theory.assumptions))) assert(hornDerives(theory, atoms(right, theory.assumptions)))
    report.construction.monotoneChecks++
  }
  const conflict = greedy(mask => hornDerives(theory, atoms(mask, theory.assumptions)), count)
  const repair = greedy(mask => !hornDerives(theory, theory.assumptions.filter((_, index) => !((mask >> index) & 1))), count)
  const foundConflict = minimalConflict(theory)
  const foundRepair = minimalRetraction(theory)
  assert.equal(foundConflict.status, 'complete')
  assert.equal(foundRepair.status, 'complete')
  assert.equal(foundConflict.witness === null ? null : foundConflict.witness.reduce((mask, index) => mask | (1 << index), 0), conflict)
  assert.equal(foundRepair.witness === null ? null : foundRepair.witness.reduce((mask, index) => mask | (1 << index), 0), repair)
  if (conflict !== null) {
    const chosen = conflict
    assert(hornDerives(theory, atoms(chosen, theory.assumptions)))
    for (const index of range(count)) if ((chosen >> index) & 1) assert(!hornDerives(theory, atoms(chosen & ~(1 << index), theory.assumptions)))
  }
  report.construction.theories++
  report.construction.circuitAgrees += 1 << count
  report.composition.conflicts++
  report.composition.retractions++
  const sweep = directSteps(theory, theory.assumptions)
  if (derived.gates.length > sweep.steps && theory.rules.length) report.composition.circuitHeavierThanDirect = true
  return {foundConflict, foundRepair, gates: derived.gates.length, directSteps: sweep.steps}
}

function ruleSets(propositions, limit) {
  const possible = []
  for (const head of range(propositions)) {
    possible.push({head, body: []})
    for (const body of range(propositions)) possible.push({head, body: [body]})
  }
  const sets = [[]]
  for (const rule of possible) {
    const next = []
    for (const current of sets) if (current.length < limit) next.push([...current, rule])
    sets.push(...next)
  }
  return limit >= possible.length ? subsets(possible) : sets
}
function subsets(rules) {
  const sets = [[]]
  for (const rule of rules) sets.push(...sets.map(current => [...current, rule]))
  return sets
}
function roleMaps(propositions, bot) {
  const others = range(propositions).filter(atom => atom !== bot)
  const maps = []
  function walk(index, assumptions, observations) {
    if (index === others.length) {
      maps.push({assumptions: [...assumptions], observations: [...observations]})
      if (!assumptions.includes(bot)) maps.push({assumptions: [...assumptions], observations: [...observations, bot]})
      if (!observations.includes(bot)) maps.push({assumptions: [...assumptions, bot], observations: [...observations]})
      return
    }
    const atom = others[index]
    walk(index + 1, assumptions, observations)
    walk(index + 1, [...assumptions, atom], observations)
    walk(index + 1, assumptions, [...observations, atom])
  }
  walk(0, [], [])
  return maps
}

for (const propositions of [1, 2]) {
  for (const rules of subsets(range(propositions).flatMap(head => [{head, body: []}, ...range(propositions).map(body => ({head, body: [body]}))]))) {
    for (const bot of range(propositions)) for (const roles of roleMaps(propositions, bot)) {
      checkTheory({propositions, bot, ...roles, rules})
    }
  }
}
for (const rules of ruleSets(3, 1)) for (const bot of range(3)) for (const roles of roleMaps(3, bot)) checkTheory({propositions: 3, bot, ...roles, rules})

const causes = {
  propositions: 8, bot: 7, assumptions: [0, 1, 2, 3], observations: [],
  rules: [
    {head: 4, body: [0]}, {head: 5, body: [0]}, {head: 6, body: [0]},
    {head: 4, body: [1]}, {head: 5, body: [2]}, {head: 6, body: [3]},
    {head: 7, body: [4, 5, 6]}
  ]
}
const large = checkTheory(causes)
assert.deepEqual(large.foundConflict.witnessAtoms, [1, 2, 3])
assert(hornDerives(causes, [0]))
assert(large.foundConflict.witnessAtoms.length > 1)
const reordered = checkTheory({...causes, assumptions: [1, 2, 3, 0]})
assert.deepEqual(reordered.foundConflict.witnessAtoms, [0])
report.composition.cardinalityGap = true
report.examples.sharedCause = {
  deletionOrderHFirst: large.foundConflict.witnessAtoms,
  deletionOrderComponentsFirst: reordered.foundConflict.witnessAtoms,
  retractionOrderHFirst: large.foundRepair.witnessAtoms,
  gates: large.gates,
  directStepsOnFullAssumptions: large.directSteps
}
const chain = checkTheory({
  propositions: 4, bot: 3, assumptions: [0], observations: [],
  rules: [{head: 1, body: [0]}, {head: 2, body: [1]}, {head: 3, body: [2]}]
})
assert.deepEqual(chain.foundConflict.witnessAtoms, [0])
const observedBot = checkTheory({propositions: 2, bot: 0, assumptions: [1], observations: [0], rules: []})
assert.deepEqual(observedBot.foundConflict.witnessAtoms, [])
assert.equal(observedBot.foundRepair.status, 'complete')
assert.equal(observedBot.foundRepair.satisfiable, false)
const consistent = checkTheory({propositions: 2, bot: 1, assumptions: [0], observations: [], rules: []})
assert.equal(consistent.foundConflict.satisfiable, false)
assert.deepEqual(consistent.foundRepair.witnessAtoms, [])
const cut = minimalConflict({propositions: 2, bot: 1, assumptions: [0], observations: [], rules: [{head: 1, body: [0]}]}, {maxSteps: 0})
assert.equal(cut.status, 'interrupted')
assert.equal(cut.satisfiable, true)
assert.equal(cut.witness, null)
report.composition.budgetInterrupted++
const blocked = minimalConflict({propositions: 2, bot: 1, assumptions: [0], observations: [], rules: []}, {maxSteps: 0})
assert.equal(blocked.status, 'complete')
assert.equal(blocked.satisfiable, false)
const odd = mask => mask === 7 || mask === 1
const oddGreedy = greedy(odd, 3)
assert.equal(oddGreedy, 7)
assert(odd(1))
report.composition.nonmonotoneGap = true
assert(report.composition.circuitHeavierThanDirect)
report.milliseconds = Math.round((performance.now() - started) * 1000) / 1000
report.promotionIntegrale = 0
console.log(JSON.stringify(report, null, 2))
