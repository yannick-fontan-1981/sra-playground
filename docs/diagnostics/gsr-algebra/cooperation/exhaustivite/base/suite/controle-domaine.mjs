// B126. Compare les réductions E07 au juge du contrat, sur de petits domaines.
// Le juge n'est pas appelé par domaine.mjs.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {attributeClosure, relate, closureRules, relationRules} from './domaine.mjs'
import {closeAttributes, relateTables} from './domaine-contrat.mjs'

const range = n => Array.from({length: n}, (_, index) => index)
const bits = (width, code) => range(width).map(index => Boolean((code >> index) & 1))
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right)
const source = readFileSync(new URL('./domaine.mjs', import.meta.url), 'utf8')
assert(!source.includes('domaine-contrat'))
assert(!source.includes('closeAttributes') && !source.includes('relateTables') && !source.includes('hornDerives'))
assert(!closureRules.some(rule => rule.includes('!')) && !relationRules.some(rule => rule.includes('!')))
assert(!closureRules.some(rule => rule.includes('+')))
assert(!relationRules.some(rule => rule.includes('+')))

const report = {scope: 'B126 réductions E07 de G02 et E3-03; fragments admis, pas une promotion intégrale', tests: {}}
const closureStarted = performance.now()
const closure = {cases: 0, monotonicityPairs: 0, emptyObjects: 0, emptyAttributes: 0}
for (const objects of range(4)) for (const attributes of range(4)) {
  for (const code of range(1 << (objects * attributes))) {
    const rows = range(objects).map(object => bits(attributes, code >> (object * attributes)))
    const bySeed = []
    for (const seedCode of range(1 << attributes)) {
      const seed = range(attributes).filter(attribute => (seedCode >> attribute) & 1)
      const spec = {attributeCount: attributes, rows, seed}
      const derived = attributeClosure(spec)
      const judged = closeAttributes(spec)
      assert.equal(derived.generators.join(','), 'E07')
      assert.equal(derived.preparation.incidenceFacts, objects * attributes)
      assert.equal(derived.preparation.queries, 2)
      assert.equal(derived.idempotent, true)
      assert.equal(derived.extensive, true)
      assert.deepEqual(derived.closed, judged.closed)
      assert.deepEqual(derived.absent, judged.absent)
      assert.deepEqual(derived.extent, judged.extent)
      assert.deepEqual(derived.outside, judged.outside)
      bySeed.push(derived)
      closure.cases++
      if (!objects) closure.emptyObjects++
      if (!attributes) closure.emptyAttributes++
    }
    for (let left = 0; left < bySeed.length; left++) for (let right = 0; right < bySeed.length; right++) {
      if (!bySeed[left].seed.every(attribute => bySeed[right].seed.includes(attribute))) continue
      assert(bySeed[left].closed.every(attribute => bySeed[right].closed.includes(attribute)))
      closure.monotonicityPairs++
    }
  }
}
assert.deepEqual(attributeClosure({
  attributeCount: 3,
  rows: [[true, true, false], [true, true, true], [false, false, true]],
  seed: [0]
}).closed, [0, 1])
report.tests.closure = closure
report.tests.closureMilliseconds = Math.round((performance.now() - closureStarted) * 1000) / 1000

const relationStarted = performance.now()
const relation = {cases: 0, disagreements: 0, sourceSplits: 0, invalidInputs: 0}
const cellChoicesOf = values => [null, ...range(values)]
const patternsOf = (columns, values) => {
  const choices = [null, ...range(values).map(code => ({kind: 'const', code})), {kind: 'var', code: 0}]
  return range(choices.length ** columns).map(code => range(columns).map(column => choices[Math.floor(code / choices.length ** column) % choices.length]))
}
for (const columns of range(3)) for (const values of [1, 2]) {
  const cellChoices = cellChoicesOf(values)
  const shapes = range(cellChoices.length ** columns).map(code => ({
    cells: range(columns).map(column => cellChoices[Math.floor(code / cellChoices.length ** column) % cellChoices.length]),
    sources: [0]
  }))
  const catalogs = [[], ...shapes.map(row => [row])]
  if (shapes.length <= 9) for (const left of shapes) for (const right of shapes) catalogs.push([left, right])
  const keyLists = [[], ...range(columns).map(column => [column])]
  if (columns > 1) keyLists.push([columns - 1, 0, 0])
  for (const rows of catalogs) for (const pattern of patternsOf(columns, values)) for (const keys of keyLists) {
    const spec = {columnCount: columns, valueCount: values, sourceCount: 1, rows, pattern, keys}
    const derived = relate(spec)
    const judged = relateTables(spec)
    assert.equal(derived.generators.join(','), 'E07')
    assert.equal(derived.preparation.cellPolarityFacts, rows.length * columns)
    assert.equal(derived.preparation.equalityPairs, values * (values - 1))
    assert.equal(derived.preparation.nameOrderComparisons, 0)
    assert.deepEqual(derived.selected, judged.selected)
    assert.deepEqual(derived.projected, judged.projected)
    assert.deepEqual(derived.groups, judged.groups)
    assert.deepEqual(derived.missing, judged.missing)
    assert.deepEqual(derived.keyColumns, judged.keyColumns)
    relation.cases++
  }
}
relation.catalogueCases = relation.cases
assert.equal(relation.catalogueCases, 6732)
const subsets = [[0], [1], [0, 1]]
for (const left of subsets) for (const right of subsets) {
  const spec = {
    columnCount: 1, valueCount: 1, sourceCount: 2,
    rows: [{cells: [0], sources: left}, {cells: [0], sources: right}],
    pattern: [null], keys: [0]
  }
  const derived = relate(spec)
  const judged = relateTables(spec)
  assert.deepEqual(derived.selected, judged.selected)
  assert.deepEqual(derived.projected, judged.projected)
  assert.deepEqual(derived.groups, judged.groups)
  relation.cases++
  relation.sourceSplits++
}
assert.equal(relation.sourceSplits, 9)
assert.equal(relation.cases, 6741)
// Contrôles de frontière hors du décompte des cas de la grille.
const single = {columnCount: 1, valueCount: 2, sourceCount: 1,
  rows: [{cells: [0], sources: [0]}], keys: [], names: ['x']}
for (const query of [relateTables, relate]) {
  const at = (code, names = single.names) => query({...single, names, pattern: [{kind: 'var', code}]})
  assert.equal(at(31).selected.length, 1)
  assert.throws(() => at(32), /variable hors fragment plat/)
  assert.throws(() => at(0, [false]), /noms de colonnes requis/)
}
const twoVariables = {
  columnCount: 2, valueCount: 2, sourceCount: 1,
  rows: [{cells: [1, 0], sources: [0]}, {cells: [1, 1], sources: [0]}, {cells: [0, 0], sources: [0]}],
  pattern: [{kind: 'var', code: 1}, {kind: 'var', code: 0}], keys: [0]
}
assert.deepEqual(relate(twoVariables).selected, relateTables(twoVariables).selected)
assert.equal(relate({
  columnCount: 2, valueCount: 1, sourceCount: 1, rows: [], pattern: [null, null], keys: [], names: ['a', 'b']
}).preparation.nameOrderComparisons, 1)
assert.throws(() => relate({
  columnCount: 2, valueCount: 1, sourceCount: 1, rows: [], pattern: [null, null], keys: [], names: ['b', 'a']
}))
for (const spec of [
  {columnCount: 1, valueCount: 1, sourceCount: 1, rows: [{cells: [0], sources: []}], pattern: [null], keys: []},
  {columnCount: 1, valueCount: 1, sourceCount: 1, rows: [{cells: [undefined], sources: [0]}], pattern: [null], keys: []}
]) assert.throws(() => relate(spec)), relation.invalidInputs++
assert(same(relate(twoVariables).groups, relateTables(twoVariables).groups))
report.tests.relation = relation
report.tests.relationRuleCount = relationRules.length
report.tests.closureRuleCount = closureRules.length
report.tests.relationMilliseconds = Math.round((performance.now() - relationStarted) * 1000) / 1000
report.promotionIntegrale = 0
console.log(JSON.stringify(report, null, 2))
