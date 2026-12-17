// B131. Lecture de preuves closes de B73 et cas de base séparé.
import {matching} from './couplage.mjs'
import {program} from './strates.mjs'

const emptyCase = program([[
  'Injection,NilX',
  'Bijection,Injection,NilY',
  'Impossible,X x,NilY',
  'Pair x y,Injection,X x,Y y'
]])

export function decodeInjection(proof) {
  const unknown = {status: 'indeterminate', pairs: null, bijection: null}
  if (proof.interrupted) return unknown
  const injection = proof('Injection').length > 0
  const impossible = proof('Impossible').length > 0
  const bijection = proof('Bijection').length > 0
  if (impossible && injection || bijection && !injection) throw Error('certificat contradictoire')
  if (impossible) return {status: 'impossible', pairs: null, bijection: false}
  if (!injection) return unknown
  return {status: 'injection', pairs: proof('Pair'), bijection}
}

function population(xs) {
  if (!Array.isArray(xs) || new Set(xs).size !== xs.length ||
      xs.some(x => typeof x !== 'string' && !Number.isSafeInteger(x))) throw Error('population invalide')
  return xs.map(x => [x])
}

export function emptyMatching(actors, targets) {
  const X = population(actors), Y = population(targets)
  if (X.length && Y.length) throw Error('population vide requise')
  return emptyCase({X, Y, NilX: X.length ? [] : [[]], NilY: Y.length ? [] : [[]]})
}

export function assignment(actors, targets, allowed) {
  return decodeInjection(actors.length && targets.length
    ? matching(actors, targets, allowed)
    : emptyMatching(actors, targets))
}
