// B125. Contrats exécutables de G02 et d'E3-03, et sémantique directe
// du fragment de Horn utilisé ensuite par F06 et L05.
// Ce module ne contient aucune règle E07. Les juges sont la référence
// indépendante des réductions.

const fail = message => { throw Error(message) }
const integer = value => Number.isSafeInteger(value) && value >= 0

export function compareUnicode(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string') fail('noms de colonnes requis')
  if (left === right) return 0
  if (!/[\ud800-\udbff]/.test(left) && !/[\ud800-\udbff]/.test(right)) return left < right ? -1 : 1
  const a = Array.from(left, character => character.codePointAt(0))
  const b = Array.from(right, character => character.codePointAt(0))
  for (let index = 0; index < Math.min(a.length, b.length); index++) {
    if (a[index] !== b[index]) return a[index] < b[index] ? -1 : 1
  }
  return a.length < b.length ? -1 : 1
}

function namesAreCanonical(names, columnCount) {
  if (names === undefined) return { checked: false, comparisons: 0 }
  if (!Array.isArray(names) || names.length !== columnCount) fail('noms hors schéma')
  if (names.length === 1 && typeof names[0] !== 'string') fail('noms de colonnes requis')
  for (let index = 1; index < names.length; index++) {
    if (compareUnicode(names[index - 1], names[index]) >= 0) fail('ordre Unicode strict requis')
  }
  return { checked: true, comparisons: Math.max(0, names.length - 1) }
}

function keySet(keys, columnCount) {
  if (!Array.isArray(keys) || keys.some(key => !integer(key) || key >= columnCount)) fail('clé hors schéma')
  return [...new Set(keys)].sort((left, right) => left - right)
}

function patternAt(pattern, column) {
  const item = pattern[column]
  if (item == null) return { kind: 'ignore' }
  if (item.kind === 'ignore') return item
  if ((item.kind === 'const' || item.kind === 'var') && integer(item.code)) return item
  fail('motif illisible')
}

export function assertClosureSpec(spec) {
  if (!spec || !integer(spec.attributeCount) || !Array.isArray(spec.rows) || !Array.isArray(spec.seed)) fail('contexte illisible')
  const { attributeCount: m, rows, seed } = spec
  if (rows.some(row => !Array.isArray(row) || row.length !== m || row.some(cell => typeof cell !== 'boolean'))) fail('incidence incomplète ou non booléenne')
  if (seed.some(attribute => !integer(attribute) || attribute >= m) || new Set(seed).size !== seed.length) fail('graine hors attributs')
  return { objects: rows.length, attributes: m, seed: [...seed].sort((a, b) => a - b) }
}

function closureOf(spec) {
  const { objects: n, attributes: m, seed } = assertClosureSpec(spec)
  const extent = []
  const outside = []
  for (let object = 0; object < n; object++) {
    if (seed.every(attribute => spec.rows[object][attribute])) extent.push(object)
    else outside.push(object)
  }
  const closed = []
  const absent = []
  for (let attribute = 0; attribute < m; attribute++) {
    if (extent.every(object => spec.rows[object][attribute])) closed.push(attribute)
    else absent.push(attribute)
  }
  return { closed, absent, extent, outside, seed }
}

/** Fermeture d'un contexte fini à incidence complète.
 * false est une absence enregistrée, pas une case manquante.
 * Un ensemble d'objets vide rend tous les attributs communs.
 * Une graine vide retient l'intersection de toutes les intentions.
 */
export function closeAttributes(spec) {
  const once = closureOf(spec)
  const twice = closureOf({ ...spec, seed: once.closed })
  return {
    ...once,
    extensive: once.seed.every(attribute => once.closed.includes(attribute)),
    idempotent: JSON.stringify(twice.closed) === JSON.stringify(once.closed),
    services: ['appartenance', 'non-appartenance', 'extension', 'complément', 'extensivité', 'idempotence']
  }
}

export function assertRelationSpec(spec) {
  if (!spec || !integer(spec.columnCount) || !integer(spec.valueCount) || !integer(spec.sourceCount) ||
      !Array.isArray(spec.rows) || !Array.isArray(spec.pattern) || !Array.isArray(spec.keys)) fail('relation illisible')
  const { columnCount: c, valueCount: d, sourceCount: s, rows, pattern } = spec
  if (pattern.length !== c) fail('motif hors schéma')
  for (let column = 0; column < c; column++) {
    const item = patternAt(pattern, column)
    if (item.kind === 'const' && item.code >= d) fail('constante hors domaine')
    if (item.kind === 'var' && item.code >= 32) fail('variable hors fragment plat')
  }
  rows.forEach(row => {
    if (!row || !Array.isArray(row.cells) || row.cells.length !== c || !Array.isArray(row.sources)) fail('ligne hors schéma')
    if (!row.sources.length || new Set(row.sources).size !== row.sources.length) fail('preuves vides ou répétées')
    if (row.sources.some(source => !integer(source) || source >= s)) fail('preuve hors domaine')
    if (row.cells.some(cell => cell !== null && (!integer(cell) || cell >= d))) fail('scalaire hors domaine')
  })
  const names = namesAreCanonical(spec.names, c)
  const keys = keySet(spec.keys, c)
  const variables = [...new Set(pattern.filter(item => item && item.kind === 'var').map(item => item.code))].sort((a, b) => a - b)
  return { columns: c, values: d, sources: s, keys, variables, names }
}

function sameTuple(left, right) {
  return JSON.stringify(left.cells) === JSON.stringify(right.cells) &&
    JSON.stringify(left.sources) === JSON.stringify(right.sources)
}

function normalized(row) {
  return { cells: [...row.cells], sources: [...row.sources].sort((a, b) => a - b) }
}

function matches(row, pattern) {
  const bound = new Map()
  for (let column = 0; column < pattern.length; column++) {
    const item = patternAt(pattern, column)
    if (item.kind === 'ignore') continue
    const cell = row.cells[column]
    if (cell === null) return false
    if (item.kind === 'const' && cell !== item.code) return false
    if (item.kind === 'var') {
      if (bound.has(item.code) && bound.get(item.code) !== cell) return false
      bound.set(item.code, cell)
    }
  }
  return true
}

/** Image entière des trois opérations de relations.ts sur un codage injectif.
 * L'identité d'une ligne est le couple (cellules, preuves). L'identité d'un
 * groupe est le tuple des seules colonnes de clé, en ordre d'indice.
 * Les preuves distinguent les lignes projetées mais pas les groupes.
 */
export function relateTables(spec) {
  const shape = assertRelationSpec(spec)
  const rows = spec.rows.map(normalized)
  const distinct = []
  for (const row of rows) if (!distinct.some(kept => sameTuple(kept, row))) distinct.push(row)
  const selected = []
  for (const row of rows) if (matches(row, spec.pattern) && !selected.some(kept => sameTuple(kept, row))) selected.push(row)
  const projected = []
  const missing = []
  const groups = []
  for (const row of distinct) {
    if (shape.keys.some(column => row.cells[column] === null)) {
      missing.push(row)
      continue
    }
    const key = shape.keys.map(column => [column, row.cells[column]])
    const found = groups.find(group => JSON.stringify(group.key) === JSON.stringify(key))
    if (found) found.members.push(row)
    else groups.push({ key, members: [row] })
  }
  for (const row of rows) {
    if (shape.keys.some(column => row.cells[column] === null)) continue
    const image = { cells: shape.keys.map(column => row.cells[column]), sources: row.sources }
    if (!projected.some(kept => sameTuple(kept, image))) projected.push(image)
  }
  return {
    selected, projected, groups, missing, distinctCount: distinct.length,
    keyColumns: shape.keys, names: shape.names,
    services: ['sélection', 'projection', 'regroupement', 'lignes-incomplètes', 'cas-vides', 'polarité']
  }
}

export function hornDerives(theory, asserted) {
  const shape = assertHorn(theory)
  const known = new Set(shape.observations)
  for (const assumption of asserted) {
    if (!shape.assumptions.includes(assumption)) fail('hypothèse hors fragment')
    known.add(assumption)
  }
  let changed = true
  while (changed) {
    changed = false
    for (const rule of shape.rules) {
      if (known.has(rule.head)) continue
      if (rule.body.every(atom => known.has(atom))) {
        known.add(rule.head)
        changed = true
      }
    }
  }
  return known.has(shape.bot)
}

export function assertHorn(theory) {
  if (!theory || !integer(theory.propositions) || theory.propositions < 1 || !integer(theory.bot) || theory.bot >= theory.propositions) fail('théorie illisible')
  const assumptions = [...theory.assumptions ?? []]
  const observations = [...theory.observations ?? []]
  const rules = [...theory.rules ?? []]
  if (new Set(assumptions).size !== assumptions.length || new Set(observations).size !== observations.length) fail('rôle répété')
  for (const atom of [...assumptions, ...observations]) {
    if (!integer(atom) || atom >= theory.propositions) fail('proposition hors théorie')
  }
  if (assumptions.some(atom => observations.includes(atom))) fail('hypothèse également observée')
  for (const rule of rules) {
    if (!rule || !integer(rule.head) || rule.head >= theory.propositions || !Array.isArray(rule.body)) fail('règle illisible')
    if (rule.body.some(atom => !integer(atom) || atom >= theory.propositions)) fail('corps hors théorie')
    if (rule.body.length > theory.propositions) fail('corps plus long que la théorie')
  }
  return {
    propositions: theory.propositions,
    bot: theory.bot,
    assumptions: [...assumptions],
    observations: [...observations],
    rules: rules.map(rule => ({ head: rule.head, body: [...rule.body] }))
  }
}
