// B125. Le juge du contrat complet doit refuser les variantes trop étroites.
// Aucune règle E07 n'est appelée ici.
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {closeAttributes, relateTables, compareUnicode} from './domaine-contrat.mjs'

const range = n => Array.from({length: n}, (_, index) => index)
const bits = (width, code) => range(width).map(index => Boolean((code >> index) & 1))
const report = {scope: 'B125 contrats G02 et E3-03; pas une promotion intégrale', tests: {}}

function restrictedEmptyExtent(spec) {
  const answer = closeAttributes(spec)
  if (!answer.extent.length) return { ...answer, closed: [], absent: range(spec.attributeCount) }
  return answer
}

function restrictedBooleanZero(spec) {
  const rows = spec.rows.map(row => ({ ...row, cells: row.cells.map(cell => cell === null ? 0 : cell) }))
  return relateTables({ ...spec, rows })
}

const closureStarted = performance.now()
const closure = {cases: 0, emptyObjects: 0, emptyAttributes: 0, monotonicityPairs: 0, restrictedDisagreements: 0, invalidInputs: 0}
for (const objects of range(4)) for (const attributes of range(4)) {
  const matrices = objects * attributes > 12 ? [0, (1 << (objects * attributes)) - 1] : range(1 << (objects * attributes))
  for (const code of matrices) {
    const rows = range(objects).map(object => bits(attributes, code >> (object * attributes)))
    for (const seedCode of range(1 << attributes)) {
      const seed = range(attributes).filter(attribute => (seedCode >> attribute) & 1)
      const spec = {attributeCount: attributes, rows, seed}
      const answer = closeAttributes(spec)
      closure.cases++
      if (!objects) closure.emptyObjects++
      if (!attributes) closure.emptyAttributes++
      assert.equal(answer.extensive, true)
      assert.equal(answer.idempotent, true)
      assert.deepEqual([...answer.closed, ...answer.absent].sort((a, b) => a - b), range(attributes))
      assert.deepEqual([...answer.extent, ...answer.outside].sort((a, b) => a - b), range(objects))
      const narrowed = restrictedEmptyExtent(spec)
      if (!answer.extent.length && attributes) {
        assert.notDeepEqual(narrowed.closed, answer.closed)
        closure.restrictedDisagreements++
      }
      if (seedCode) {
        const smaller = range(attributes).filter(attribute => (seedCode >> attribute) & 1 && attribute !== seed[0])
        const other = closeAttributes({attributeCount: attributes, rows, seed: smaller})
        assert(other.closed.every(attribute => answer.closed.includes(attribute)))
        closure.monotonicityPairs++
      }
    }
  }
}
const catalogue = closeAttributes({
  attributeCount: 3,
  rows: [[true, true, false], [true, true, true], [false, false, true]],
  seed: [0]
})
assert.deepEqual(catalogue.closed, [0, 1])
assert.deepEqual(catalogue.absent, [2])
assert.deepEqual(catalogue.extent, [0, 1])
assert.deepEqual(closeAttributes({attributeCount: 3, rows: catalogue.rows ?? [[true, true, false], [true, true, true], [false, false, true]], seed: catalogue.closed}).closed, [0, 1])
for (const spec of [
  {attributeCount: 1, rows: [[undefined]], seed: []},
  {attributeCount: 1, rows: [[true]], seed: [1]},
  {attributeCount: 1, rows: [[true]], seed: [0, 0]}
]) assert.throws(() => closeAttributes(spec)), closure.invalidInputs++
report.tests.closure = closure
report.tests.closureMilliseconds = Math.round((performance.now() - closureStarted) * 1000) / 1000

const relationStarted = performance.now()
const relation = {cases: 0, emptyRelations: 0, emptyKeys: 0, duplicateKeys: 0, polarityDisagreements: 0, sourceSplits: 0, invalidInputs: 0}
const patternsOf = (columns, values) => {
  const choices = [null, ...range(values).map(code => ({kind: 'const', code})), {kind: 'var', code: 0}]
  return range(choices.length ** columns).map(code => range(columns).map(column => choices[Math.floor(code / choices.length ** column) % choices.length]))
}
for (const columns of range(3)) for (const values of [1, 2]) {
  const cellChoices = [null, ...range(values)]
  const rowShapes = range(cellChoices.length ** columns).map(code => ({
    cells: range(columns).map(column => cellChoices[Math.floor(code / cellChoices.length ** column) % cellChoices.length]),
    sources: [0]
  }))
  const catalogs = [[], ...rowShapes.map(row => [row])]
  if (rowShapes.length <= 9) for (const left of rowShapes) for (const right of rowShapes) catalogs.push([left, right])
  for (const rows of catalogs) for (const pattern of patternsOf(columns, values)) for (const keys of [[], ...range(columns).map(column => [column]), columns > 1 ? [columns - 1, 0, 0] : []]) {
    const spec = {columnCount: columns, valueCount: values, sourceCount: 1, rows, pattern, keys, names: range(columns).map(column => String.fromCharCode(97 + column))}
    const answer = relateTables(spec)
    relation.cases++
    if (!rows.length) relation.emptyRelations++
    if (!keys.length) relation.emptyKeys++
    if (new Set(keys).size !== keys.length) relation.duplicateKeys++
    assert.deepEqual(answer.keyColumns, [...new Set(keys)].sort((a, b) => a - b))
    const orderedKeys = [...new Set(keys)].sort((a, b) => a - b)
    assert.deepEqual(relateTables({...spec, keys: [...orderedKeys].reverse()}).groups, answer.groups)
    for (const group of answer.groups) {
      const signature = JSON.stringify(group.key)
      assert.equal(answer.groups.filter(other => JSON.stringify(other.key) === signature).length, 1)
      assert(group.members.length >= 1)
    }
    if (rows.some(row => row.cells.includes(null)) && pattern.some(item => item && item.kind === 'const' && item.code === 0)) {
      const collapsed = restrictedBooleanZero(spec)
      if (JSON.stringify(collapsed.selected) !== JSON.stringify(answer.selected)) relation.polarityDisagreements++
    }
  }
}
assert.equal(relation.cases, 6811)
const split = relateTables({
  columnCount: 1, valueCount: 1, sourceCount: 2,
  rows: [{cells: [0], sources: [0]}, {cells: [0], sources: [1]}],
  pattern: [null], keys: [0]
})
assert.equal(split.selected.length, 2)
assert.equal(split.projected.length, 2)
assert.equal(split.groups.length, 1)
assert.equal(split.groups[0].members.length, 2)
relation.sourceSplits++
const sameProof = relateTables({
  columnCount: 1, valueCount: 1, sourceCount: 1,
  rows: [{cells: [0], sources: [0]}, {cells: [0], sources: [0]}],
  pattern: [null], keys: [0]
})
assert.equal(sameProof.selected.length, 1)
assert.equal(sameProof.groups[0].members.length, 1)
const early = relateTables({
  columnCount: 2, valueCount: 2, sourceCount: 1,
  rows: [{cells: [0, 0], sources: [0]}, {cells: [0, 1], sources: [0]}],
  pattern: [null, null], keys: [0]
})
assert.equal(early.groups.length, 1)
assert.equal(early.projected.length, 1)
assert.equal(relateTables({
  columnCount: 2, valueCount: 2, sourceCount: 1,
  rows: [{cells: [0, 0], sources: [0]}, {cells: [0, 1], sources: [0]}],
  pattern: [null, null], keys: [0, 1]
}).projected.length, 2)
assert.equal(relateTables({
  columnCount: 1, valueCount: 2, sourceCount: 1, rows: [], pattern: [null], keys: []
}).groups.length, 0)
assert.equal(relateTables({
  columnCount: 1, valueCount: 1, sourceCount: 1,
  rows: [{cells: [0], sources: [0]}], pattern: [null], keys: []
}).groups.length, 1)
assert.deepEqual(relateTables({
  columnCount: 1, valueCount: 1, sourceCount: 1,
  rows: [{cells: [null], sources: [0]}], pattern: [{kind: 'const', code: 0}], keys: [0]
}).selected, [])
assert.equal(compareUnicode('a', 'b'), -1)
assert.throws(() => relateTables({
  columnCount: 2, valueCount: 1, sourceCount: 1, rows: [], pattern: [null, null], keys: [], names: ['b', 'a']
}))
for (const spec of [
  {columnCount: 1, valueCount: 1, sourceCount: 1, rows: [{cells: [0], sources: []}], pattern: [null], keys: []},
  {columnCount: 1, valueCount: 1, sourceCount: 1, rows: [{cells: [1], sources: [0]}], pattern: [null], keys: []},
  {columnCount: 1, valueCount: 1, sourceCount: 1, rows: [{cells: [0], sources: [0]}], pattern: [{kind: 'var', code: 0}, null], keys: []}
]) assert.throws(() => relateTables(spec)), relation.invalidInputs++
report.tests.relation = relation
report.tests.relationMilliseconds = Math.round((performance.now() - relationStarted) * 1000) / 1000
report.promotionIntegrale = 0
console.log(JSON.stringify(report, null, 2))
