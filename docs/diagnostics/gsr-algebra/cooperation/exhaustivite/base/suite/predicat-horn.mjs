// B128–B129. Construction syntaxique d'un circuit monotone depuis une
// théorie de Horn, puis composition avec GI01-MIN. Aucun modèle n'est
// énuméré pendant la construction.
import {minimalWitness} from './gi01.mjs'
import {assertHorn} from './domaine-contrat.mjs'

const range = n => Array.from({length: n}, (_, index) => index)

function circuit(theory, mode) {
  const shape = assertHorn(theory)
  const gates = []
  const add = gate => { gates.push(gate); return gates.length - 1 }
  const constant0 = add(['Const', 0])
  const constant1 = add(['Const', 1])
  const variable = new Map(shape.assumptions.map((atom, index) => [atom, add(['Var', index])]))
  const and = operands => operands.reduce((left, right) => add(['And', left, right]), constant1)
  const or = operands => operands.reduce((left, right) => add(['Or', left, right]), constant0)
  const rules = range(shape.propositions).map(() => [])
  for (const rule of shape.rules) rules[rule.head].push(rule.body)
  let stage = range(shape.propositions).map(atom => {
    if (shape.observations.includes(atom)) return mode === 'derive' ? constant1 : constant0
    if (variable.has(atom)) return variable.get(atom)
    return mode === 'derive' ? constant0 : constant1
  })
  for (let step = 0; step < shape.propositions; step++) {
    const previous = stage
    stage = range(shape.propositions).map(atom => {
      const bodies = rules[atom].map(body => mode === 'derive'
        ? and(body.map(item => previous[item]))
        : or(body.map(item => previous[item])))
      return mode === 'derive' ? or([previous[atom], ...bodies]) : and([previous[atom], ...bodies])
    })
  }
  return {
    gates, output: stage[shape.bot], variableCount: shape.assumptions.length,
    assumptions: shape.assumptions, observations: shape.observations, bot: shape.bot,
    mode, stages: shape.propositions + 1,
    contract: mode === 'derive' ? 'horn-minimal-conflict' : 'horn-minimal-retraction'
  }
}

export function derivationCircuit(theory) {
  return circuit(theory, 'derive')
}

export function retractionCircuit(theory) {
  return circuit(theory, 'retract')
}

function solve(built, options) {
  const answer = minimalWitness(built.gates, built.output, built.variableCount, options)
  return {
    ...answer,
    assumptions: built.assumptions,
    witnessAtoms: answer.witness === null ? null : answer.witness.map(index => built.assumptions[index]),
    circuitGates: built.gates.length,
    stages: built.stages,
    contract: built.contract,
    generators: ['E07'],
    directEvaluationsDuringConstruction: 0
  }
}

/** Inclusion-minimal set of assumptions that derives bot, for the supplied order. */
export function minimalConflict(theory, options = {}) {
  return solve(derivationCircuit(theory), options)
}

/** Inclusion-minimal retractions that stop the derivation of bot. */
export function minimalRetraction(theory, options = {}) {
  return solve(retractionCircuit(theory), options)
}

// B132. Schéma fermé de Horn défini. Le but n’est ni une observation de
// fond ni une prémisse disponible. Une contrainte ignorée casserait la preuve.
export function minimalExplanation(spec, options = {}) {
  const only = (record, fields) => record && typeof record === 'object' &&
    Object.keys(record).every(key => fields.includes(key))
  if (!only(options, ['candidate', 'maxSteps']) ||
      !only(spec, ['propositions', 'goal', 'observations', 'assumptions', 'rules']) ||
      !Array.isArray(spec.rules) || !Array.isArray(spec.observations) || !Array.isArray(spec.assumptions) ||
      spec.rules.some(rule => !only(rule, ['body', 'head']))) throw Error('hors fragment L03 positif')
  const {propositions, goal, observations, assumptions, rules} = spec
  if (observations.includes(goal) || assumptions.includes(goal)) throw Error('but déjà fourni')
  const built = derivationCircuit({propositions, bot: goal, observations, assumptions, rules})
  return solve({...built, contract: 'positive-horn-explanation'}, options)
}
