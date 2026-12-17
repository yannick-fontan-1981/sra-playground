// B133. Ces oracles ont accès aux deux complétions. Le lecteur de la
// projection, lui, ne reçoit jamais le champ retiré.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {contrast} from './trajectoire.mjs'

const read = f => readFileSync(new URL(f, import.meta.url), 'utf8').replaceAll('\r', '')
const group = read('INDEX-B104.md').split('## GI03\n')[1].split('## GI04\n')[0]
const ids = [...group.matchAll(/^\| \[([^\]]+)\]/gm)].map(m => m[1])
const witnesses = {}
function separate(id, common, field, left, right, oracle) {
  assert(!Object.hasOwn(witnesses, id) && !Object.hasOwn(common, field))
  const worlds = [left, right].map(x => ({...common, [field]: x}))
  const project = ({[field]: omitted, ...visible}) => visible
  assert.deepEqual(...worlds.map(project))
  const outputs = worlds.map(w => oracle(w))
  assert.notDeepEqual(...outputs, id)
  witnesses[id] = {field, outputs}
}

// Le fait local ou l'image seule ne suffit pas.
separate('A05', {source: '7', requested: 'a'}, 'scope', 'a', 'b', w => w.scope === w.requested)
separate('C06', {children: ['u', 'v'], parent: 'p'}, 'parents', [['p'], ['p']], [['p'], ['q']],
  w => w.children.filter((_, i) => w.parents[i].includes(w.parent)))
separate('C07', {members: ['b', 'c'], before: 'g'}, 'group', 'g', 'h', w => w.before === w.group)
separate('D01', {eventTime: 1, asOf: 2}, 'revision', 2, 3, w => w.revision <= w.asOf)
separate('D03', {x: [0, 1], result: [0, 1]}, 'mode', [1, 1], [1, 2],
  w => w.mode[0] === w.mode[1] && w.x[0] !== w.x[1])
separate('D05', {command: 'x', learned: 'push'}, 'mapping', {x: 'push'}, {x: 'pull'},
  w => w.mapping[w.command] === w.learned)
separate('D06', {events: ['touch', 'open', 'exit']}, 'target', 'open', 'exit',
  w => w.events.slice(0, w.events.indexOf(w.target)))
separate('I02', {now: 3, touched: true}, 'lastTouch', 1, 3, w => w.lastTouch === w.now)

// Le juge B63 cherche le suffixe distinguant deux états de modèles clos.
const model = x => ({observations: [0, 1], transitions: [{x, y: 0}, {x: 1, y: 1}]})
separate('S06', {image: 0, reference: model(0)}, 'other', model(0), model(1),
  w => contrast(w.reference, w.other, 0, 0))
separate('S09', {forward: ['a', 'b']}, 'reverse', ['b', 'c'], ['c'],
  w => w.forward.filter(s => w.reverse.includes(s)))
separate('X03', {base: 9, withoutA: 8, withoutB: 7}, 'withoutBoth', 6, 10,
  w => w.withoutBoth - w.withoutA - w.withoutB + w.base)
separate('X04', {commands: ['p', 'q'], reference: [1, 2]}, 'parameters', [1, 2], [0, 2],
  w => w.commands.findIndex((_, i) => w.reference[i] !== w.parameters[i]))
// Deux politiques compatibles avec une exécution. Le second essai change
// uniquement le futur masqué, jamais le préfixe ni la graine.
const policies = [() => 0, suffix => suffix[0]]
for (const f of policies) assert.equal(f([0]), 0)
separate('X08', {prefix: ['p'], seed: 1, decision: 0}, 'replay',
  policies[0]([1]), policies[1]([1]), w => w.replay !== w.decision)
separate('AA05', {steps: ['a', 'b'], final: 1}, 'states', [0, 1, 1], [0, 0, 1],
  w => w.steps.find((_, i) => w.states[i] !== w.states[i + 1]))
separate('AA08', {mode: 1, support: [1]}, 'failures', [], [{mode: 1, reason: 'lock'}],
  w => w.failures.filter(t => t.mode === w.mode).map(t => t.reason))
separate('AB02', {method: 'simulate', required: 2}, 'version', 1, 2, w => w.version === w.required)
separate('AB04', {budget: 10, cost: 7, baseline: 9}, 'pairedBudget', 10, 20,
  w => w.budget === w.pairedBudget ? w.baseline - w.cost : null)
separate('E8-02', {deadline: 3, notified: true}, 'delivered', 3, 4,
  w => ({breach: w.delivered > w.deadline, outstanding: w.delivered > w.deadline && !w.notified}))
separate('E16-08', {p: true, worlds: [true, false]}, 'audience', ['a'], ['b'], w => {
  const content = (p, worlds) => p && worlds.includes(false)
  const after = w.audience.includes('a') ? w.worlds.filter(p => content(p, w.worlds)) : w.worlds
  return content(w.p, after)
})
separate('E16-10', {last: [1, 2], incidentSeen: false}, 'received', [[1], [1, 2]], [[1], [2]],
  w => !w.incidentSeen && w.last.every((n, i) =>
    Array.from({length: n}, (_, j) => j + 1).every(seq => w.received[i].includes(seq))))

assert.equal(ids.length, 20)
assert.deepEqual(Object.keys(witnesses), ids)
const rows = read('B133.md').split('\n').filter(l => l.startsWith('| `'))
assert.deepEqual(rows.map(l => l.split('`')[1]), ids)
for (const row of rows) {
  const [, id, , field] = row.split('`')
  assert.equal(field, witnesses[id].field, id)
}
console.log(JSON.stringify({contracts: ids.length, collisions: Object.keys(witnesses).length,
  promotionIntegrale: 0, witnesses}, null, 2))
