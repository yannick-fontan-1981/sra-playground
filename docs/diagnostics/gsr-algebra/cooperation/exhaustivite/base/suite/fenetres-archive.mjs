// B138 · I02. Toutes les fenêtres (a,b], pour chaque signal déclaré.
import {program} from './strates.mjs'
import {archive, archiveRules, names} from './archive.mjs'
import {foldRules} from './couverture.mjs'

const solve = program([[...archiveRules,
  'Window a a,Past a',
  'Window a b,Before a b,Past b',
  'Start x a a,Signal x,Past a',
  'Tick i j,Next i j,Past j',
  'Unavailable e x t,Unreadable e x t,Visible e',
  'ObservedTrue e x t,Positive e x t,Visible e',
  'ObservedFalse e x t,Negative e x t,Visible e',
  'Hit x t,ObservedTrue e x t',
  'Miss x t,ObservedFalse e x t',
  'Known x t,Hit x t',
  'Known x t,Miss x t',
  'InWindow x a t,Signal x,Before a t,Past t',
  'Read x a t,InWindow x a t,Known x t',
  'Clear x a t,InWindow x a t,Miss x t',
  ...foldRules('Complete','x a','Start','Tick','Read'),
  ...foldRules('Absent','x a','Start','Tick','Clear'),
  'Seen x a t,InWindow x a t,Hit x t',
  'Seen x a j,Seen x a i,Tick i j',
  'Earlier x t,Seen x o i,Origin o,Tick i t',
  'Falling x t,Miss x t,Tick i t,Hit x i',
  'Rising x t,Hit x t,Tick i t,Miss x i',
  'Clash x t,Hit x t,Miss x t'
],[
  'Unknown x a b,Signal x,Window a b,!Seen x a b,!Absent x a b'
]])

export function contexts(spec) {
  const {facts, times} = archive(spec)
  const Signal = names(spec.signals), declared = new Set(spec.signals)
  const Positive = [], Negative = [], Unreadable = []
  for (const {id,signal,at,revision,value} of spec.events) {
    if (!declared.has(signal) || !times.has(at) || at === 0 || at > revision)
      throw Error('date ou signal invalide')
    if (value !== null && typeof value !== 'boolean') throw Error('lecture invalide')
    const table = value === null ? Unreadable : value ? Positive : Negative
    table.push([id,signal,at])
  }
  const proof = solve({...facts,Origin:[[0]],Signal,Positive,Negative,Unreadable})
  if (proof('Clash').length) throw Error('lectures visibles contradictoires')
  return proof
}
