// B123. A bounded Boolean search whose candidates, evaluation, first witness
// and exhaustion certificates are derived by one fixed positive E07+S program.
// Host code validates the input contract and serializes designated relations.
import assert from 'node:assert/strict'
import {program} from './strates.mjs'

export const searchRules = [
  'Seen q,Initial q',
  'Bit q i z,Initial q,Variable i,Zero z',
  'Eval q g b,Seen q,Constant g b',
  'Eval q g b,Seen q,Input g i,Bit q i b',
  'Eval q g b,And g x y,Eval q x u,Eval q y v,AndTable u v b',
  'Eval q g b,Or g x y,Eval q x u,Eval q y v,OrTable u v b',
  'Eval q g b,Not g x,Eval q x u,NotTable u b',
  'Accept q,Output g,Eval q g b,One b',
  'Reject q,Output g,Eval q g b,Zero b',
  'AllOne q i,First i,Bit q i b,One b',
  'AllOne q j,AllOne q i,Next i j,Bit q j b,One b',
  'Final q,AllOne q i,Last i',
  'Final q,Initial q,NoVariables',
  'NotFinal q,Bit q i b,Zero b',
  'Continue q,Reject q,Seek',
  'Continue q,Reject q,Enumerate',
  'Continue q,Accept q,Enumerate',
  'Advance q,Continue q,NotFinal q',
  'Carry q i,Advance q,First i',
  'Carry q j,Carry q i,Bit q i b,One b,Next i j',
  'Keep q j,Carry q i,Bit q i b,Zero b,Next i j',
  'Keep q j,Keep q i,Next i j',
  'Bit +q i o,Carry q i,Bit q i z,Zero z,One o',
  'Bit +q i z,Carry q i,Bit q i o,Zero z,One o',
  'Bit +q i b,Keep q i,Bit q i b',
  'Seen +q,Advance q',
  'Previous q +q,Advance q',
  'NoSoFar q,Initial q,Reject q',
  'NoSoFar r,Previous q r,NoSoFar q,Reject r',
  'FirstAccept q,Initial q,Accept q',
  'FirstAccept r,Previous q r,NoSoFar q,Accept r',
  'WitnessBit q i b,FirstAccept q,Bit q i b',
  'Model q,Accept q',
  'ModelBit q i b,Accept q,Bit q i b',
  'Exhausted q,Final q,Accept q',
  'Exhausted q,Final q,Reject q',
  'NoModel q,Exhausted q,NoSoFar q'
]
const search = program([searchRules], {successor: true})
const safeAtom = x => typeof x === 'string' || Number.isSafeInteger(x)

// gates: {id, op:'input', variable}, {id, op:'const', value:0|1},
// {id, op:'and'|'or', left, right}, {id, op:'not', child}.
// variables are in the supplied order, least significant bit first.
export function encodeBooleanCircuit({variables, gates, output}) {
  assert(Array.isArray(variables) && variables.every(safeAtom), 'variable identifiers')
  assert.equal(new Set(variables).size, variables.length, 'duplicate variable')
  assert(Array.isArray(gates) && gates.length > 0, 'a circuit output is required')
  const byId = new Map()
  for (const g of gates) {
    assert(g && safeAtom(g.id) && !byId.has(g.id), 'duplicate or invalid gate')
    byId.set(g.id, g)
  }
  assert(byId.has(output), 'missing output')
  const Constant = [], Input = [], And = [], Or = [], Not = []
  for (const g of gates) {
    if (g.op === 'input') {
      assert(variables.includes(g.variable), 'unknown variable')
      Input.push([g.id, g.variable])
    } else if (g.op === 'const') {
      assert(g.value === 0 || g.value === 1, 'constant is an explicit bit')
      Constant.push([g.id, g.value])
    } else if (g.op === 'and' || g.op === 'or') {
      assert(byId.has(g.left) && byId.has(g.right), 'missing binary child')
      ;(g.op === 'and' ? And : Or).push([g.id, g.left, g.right])
    } else if (g.op === 'not') {
      assert(byId.has(g.child), 'missing unary child')
      Not.push([g.id, g.child])
    } else assert.fail('unsupported gate')
  }
  // Syntactic domain validation only: no valuation or model is evaluated here.
  const visiting = new Set(), visited = new Set()
  function check(id) {
    assert(!visiting.has(id), 'cyclic circuit')
    if (visited.has(id)) return
    visiting.add(id)
    const g = byId.get(id)
    if (g.op === 'and' || g.op === 'or') { check(g.left); check(g.right) }
    if (g.op === 'not') check(g.child)
    visiting.delete(id); visited.add(id)
  }
  for (const g of gates) check(g.id)
  return {
    Constant, Input, And, Or, Not, Output: [[output]],
    Variable: variables.map(v => [v]),
    First: variables.length ? [[variables[0]]] : [],
    Last: variables.length ? [[variables.at(-1)]] : [],
    Next: variables.slice(1).map((v, i) => [variables[i], v]),
    NoVariables: variables.length ? [] : [[]],
    Initial: [[0]], Zero: [[0]], One: [[1]],
    AndTable: [[0,0,0],[0,1,0],[1,0,0],[1,1,1]],
    OrTable: [[0,0,0],[0,1,1],[1,0,1],[1,1,1]],
    NotTable: [[0,1],[1,0]]
  }
}

export function booleanSearch(circuit, {mode = 'first', maxCandidates = 1024} = {}) {
  assert(mode === 'first' || mode === 'all', 'mode')
  assert(Number.isSafeInteger(maxCandidates) && maxCandidates >= 0, 'candidate budget')
  const facts = encodeBooleanCircuit(circuit)
  if (maxCandidates === 0) return {
    decision: 'unknown', complete: false, exhaustive: false, interrupted: true,
    firstWitness: null, models: [], examined: 0,
    certificates: {firstAccept: [], noModel: [], exhausted: []}
  }
  const r = search({...facts, Seek: mode === 'first' ? [[]] : [], Enumerate: mode === 'all' ? [[]] : []}, maxCandidates - 1)
  const accepted = r('FirstAccept'), noModel = r('NoModel'), exhausted = r('Exhausted')
  assert(accepted.length <= 1 && noModel.length <= 1 && exhausted.length <= 1)
  assert(!(accepted.length && noModel.length), 'contradictory derived certificates')
  const firstWitness = accepted.length ? {
    id: accepted[0][0], bits: r('WitnessBit').map(([,v,b]) => [v,b])
  } : null
  // Groups already derived model tuples; no host generation or selection.
  const models = r('Model').map(([id]) => ({id, bits: r('ModelBit').filter(row => row[0] === id).map(([,v,b]) => [v,b])}))
  const decision = accepted.length ? 'satisfiable' : noModel.length ? 'unsatisfiable' : 'unknown'
  return {
    decision, complete: mode === 'first' ? decision !== 'unknown' : exhausted.length > 0,
    exhaustive: exhausted.length > 0, interrupted: r.interrupted,
    firstWitness, models, examined: r('Seen').length,
    certificates: {firstAccept: accepted, noModel, exhausted}
  }
}
