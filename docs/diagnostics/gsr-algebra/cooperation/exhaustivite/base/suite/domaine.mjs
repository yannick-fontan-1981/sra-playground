// B126. Réductions E07 des contrats admis en B125.
// L'adaptateur sérialise des polarités déjà explicites. Il ne choisit pas
// les lignes conservées, les attributs communs, ni l'accord des variables.
import {program} from './strates.mjs'

const range = n => Array.from({length: n}, (_, index) => index)
const chain = n => range(Math.max(0, n - 1)).map(index => [index, index + 1])
const unit = flag => flag ? [[]] : []
const fail = message => { throw Error(message) }
const integer = value => Number.isSafeInteger(value) && value >= 0

function compareUnicode(left, right) {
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

export const closureRules = [
  'Fits q c i a,In q c a,Has i a',
  'Fits q c i a,Out q c a,Object i',
  'Pass q c i a,Fits q c i a,First a',
  'Pass q c i b,Pass q c i a,Next a b,Fits q c i b',
  'Yes q c i,Pass q c i a,Last a',
  'Yes q c i,EmptyAttributes,Query q c,Object i',
  'No q c i,In q c a,Lacks i a',
  'Agrees q c a i,Yes q c i,Has i a',
  'Agrees q c a i,No q c i,Attribute a',
  'Check q c a i,Agrees q c a i,Begin i',
  'Check q c a j,Check q c a i,After i j,Agrees q c a j',
  'Closed q c a,Check q c a i,End i',
  'Closed q c a,EmptyObjects,Query q c,Attribute a',
  'Absent q c a,Yes q c i,Lacks i a',
  'In q c a,GivenIn q c a',
  'Out q c a,GivenOut q c a',
  'In q c a,Closed p c a,NextQuery p q',
  'Out q c a,Absent p c a,NextQuery p q',
  'BothClosed a,Closed q c a,Closed r c a,NextQuery q r',
  'BothAbsent a,Absent q c a,Absent r c a,NextQuery q r',
  'Same a,BothClosed a',
  'Same a,BothAbsent a',
  'AllSame a,Same a,First a',
  'AllSame b,AllSame a,Next a b,Same b',
  'Idempotent,AllSame a,Last a',
  'Idempotent,EmptyAttributes',
  'Ext a,In q c a,Closed q c a,FirstQuery q',
  'Ext a,Out q c a,FirstQuery q',
  'AllExt a,Ext a,First a',
  'AllExt b,AllExt a,Next a b,Ext b',
  'Extensive,AllExt a,Last a',
  'Extensive,EmptyAttributes'
]
const closeProgram = program([closureRules])

function sortedUnique(rows, index) {
  const values = rows.map(row => row[index]).sort((left, right) => left - right)
  if (new Set(values).size !== values.length) fail('certificat contradictoire')
  return values
}

/** Contexte booléen complet. false est une polarité enregistrée.
 * Les deux requêtes de fermeture partagent les mêmes règles.
 */
export function attributeClosure(spec) {
  if (!spec || !integer(spec.attributeCount) || !Array.isArray(spec.rows) || !Array.isArray(spec.seed)) fail('contexte illisible')
  const objects = spec.rows.length
  const attributes = spec.attributeCount
  if (spec.rows.some(row => !Array.isArray(row) || row.length !== attributes || row.some(cell => typeof cell !== 'boolean'))) fail('incidence incomplète ou non booléenne')
  if (spec.seed.some(attribute => !integer(attribute) || attribute >= attributes) || new Set(spec.seed).size !== spec.seed.length) fail('graine hors attributs')
  const seed = new Set(spec.seed)
  const has = []
  const lacks = []
  for (let object = 0; object < objects; object++) for (let attribute = 0; attribute < attributes; attribute++) {
    if (spec.rows[object][attribute]) has.push([object, attribute])
    else lacks.push([object, attribute])
  }
  const preparation = {
    incidenceFacts: has.length + lacks.length,
    seedFacts: attributes,
    objectOrderFacts: objects + Math.max(0, objects - 1),
    attributeOrderFacts: attributes + Math.max(0, attributes - 1),
    queries: 2,
    nameOrderComparisons: 0
  }
  const proof = closeProgram({
    Object: range(objects).map(object => [object]),
    Attribute: range(attributes).map(attribute => [attribute]),
    Has: has, Lacks: lacks,
    First: attributes ? [[0]] : [], Last: attributes ? [[attributes - 1]] : [], Next: chain(attributes),
    Begin: objects ? [[0]] : [], End: objects ? [[objects - 1]] : [], After: chain(objects),
    EmptyObjects: unit(!objects), EmptyAttributes: unit(!attributes),
    GivenIn: range(attributes).filter(attribute => seed.has(attribute)).map(attribute => [0, 0, attribute]),
    GivenOut: range(attributes).filter(attribute => !seed.has(attribute)).map(attribute => [0, 0, attribute]),
    Query: [[0, 0], [1, 0]], FirstQuery: [[0]], NextQuery: [[0, 1]]
  })
  const at = query => ({
    closed: sortedUnique(proof('Closed').filter(row => row[0] === query), 2),
    absent: sortedUnique(proof('Absent').filter(row => row[0] === query), 2),
    extent: sortedUnique(proof('Yes').filter(row => row[0] === query), 2),
    outside: sortedUnique(proof('No').filter(row => row[0] === query), 2)
  })
  const first = at(0)
  const second = at(1)
  if (proof('Idempotent').length !== 1) fail('idempotence non dérivée')
  if (proof('Extensive').length !== 1) fail('extensivité non dérivée')
  if (JSON.stringify(first.closed) !== JSON.stringify(second.closed) || JSON.stringify(first.absent) !== JSON.stringify(second.absent)) fail('répétition divergente')
  if (first.closed.length + first.absent.length !== attributes || first.extent.length + first.outside.length !== objects) fail('partition incomplète')
  return {
    ...first, seed: [...seed].sort((left, right) => left - right),
    extensive: true, idempotent: true, preparation,
    generators: ['E07'], contract: 'explicit-polarized-attribute-closure',
    services: ['appartenance', 'non-appartenance', 'extension', 'complément', 'extensivité', 'idempotence']
  }
}

export const relationRules = [
  'LessR i j,NextR i j',
  'LessR i k,LessR i j,NextR j k',
  'ColOk i c,PIgnore c,Row i',
  'ColOk i c,PConst c v,Present i c v',
  'ColOk i c,PVar c x,Present i c v',
  'ColFail i c,PConst c v,Absent i c',
  'ColFail i c,PConst c v,Present i c w,Neq v w',
  'ColFail i c,PVar c x,Absent i c',
  'Hold i x c v,FirstC c,Binds c x,Present i c v',
  'Open i x c,FirstC c,Skips c x,Row i',
  'Open i x c,FirstC c,Binds c x,Absent i c',
  'Hold i x b v,Hold i x a v,NextC a b,Skips b x',
  'Hold i x b v,Hold i x a v,NextC a b,Binds b x,Present i b v',
  'Hold i x b v,Open i x a,NextC a b,Binds b x,Present i b v',
  'Open i x b,Open i x a,NextC a b,Skips b x',
  'Open i x b,Open i x a,NextC a b,Binds b x,Absent i b',
  'VarClash i x,Hold i x a v,NextC a b,Binds b x,Present i b w,Neq v w',
  'VarOk i x,Hold i x c v,LastC c',
  'VarOk i x,Open i x c,LastC c',
  'VarOk i x,EmptyColumns,Row i,Variable x',
  'ColsPass i c,ColOk i c,FirstC c',
  'ColsPass i b,ColsPass i a,NextC a b,ColOk i b',
  'ColsOk i,ColsPass i c,LastC c',
  'ColsOk i,EmptyColumns,Row i',
  'VarsPass i x,VarOk i x,FirstV x',
  'VarsPass i y,VarsPass i x,NextV x y,VarOk i y',
  'VarsOk i,VarsPass i x,LastV x',
  'VarsOk i,EmptyVariables,Row i',
  'Selected i,ColsOk i,VarsOk i',
  'Reject i,ColFail i c',
  'Reject i,VarClash i x',
  'CellEq i j c,Present i c v,Present j c v',
  'CellEq i j c,Absent i c,Absent j c',
  'SrcEq i j s,Src i s,Src j s',
  'SrcEq i j s,NoSrc i s,NoSrc j s',
  'CellsEq i j c,CellEq i j c,FirstC c',
  'CellsEq i j b,CellsEq i j a,NextC a b,CellEq i j b',
  'SameCells i j,CellsEq i j c,LastC c',
  'SameCells i j,EmptyColumns,Row i,Row j',
  'SrcsEq i j s,SrcEq i j s,FirstS s',
  'SrcsEq i j t,SrcsEq i j s,NextS s t,SrcEq i j t',
  'SameSrcs i j,SrcsEq i j s,LastS s',
  'SameSrcs i j,EmptySources,Row i,Row j',
  'SameRow i j,SameCells i j,SameSrcs i j',
  'Differs i j,Present i c v,Present j c w,Neq v w',
  'Differs i j,Present i c v,Absent j c',
  'Differs i j,Absent i c,Present j c v',
  'Differs i j,Src i s,NoSrc j s',
  'Differs i j,NoSrc i s,Src j s',
  'SelClear i j,LessR j i,Reject j',
  'SelClear i j,LessR j i,Selected j,Differs j i',
  'SelPref i j,SelClear i j,FirstR j',
  'SelPref i k,SelPref i j,NextR j k,LessR k i,SelClear i k',
  'SelectKept i,Selected i,FirstR i',
  'SelectKept i,Selected i,SelPref i j,NextR j i',
  'RowClear i j,LessR j i,Differs j i',
  'RowPref i j,RowClear i j,FirstR j',
  'RowPref i k,RowPref i j,NextR j k,LessR k i,RowClear i k',
  'RowKept i,FirstR i',
  'RowKept i,RowPref i j,NextR j i',
  'ColProj i c,NonKey c,Row i',
  'ColProj i c,KeyColumn c,Present i c v',
  'ProjPass i c,ColProj i c,FirstC c',
  'ProjPass i b,ProjPass i a,NextC a b,ColProj i b',
  'Projectable i,ProjPass i c,LastC c',
  'Projectable i,EmptyColumns,Row i',
  'HasAbsentKey i,KeyColumn c,Absent i c',
  'PCell i j c,NonKey c,Projectable i,Projectable j',
  'PCell i j c,KeyColumn c,Present i c v,Present j c v',
  'PCells i j c,PCell i j c,FirstC c',
  'PCells i j b,PCells i j a,NextC a b,PCell i j b',
  'ProjCells i j,PCells i j c,LastC c',
  'ProjCells i j,EmptyColumns,Projectable i,Projectable j',
  'ProjEq i j,ProjCells i j,SameSrcs i j',
  'DiffersProj i j,Projectable i,Projectable j,KeyColumn c,Present i c v,Present j c w,Neq v w',
  'DiffersProj i j,Projectable i,Projectable j,Src i s,NoSrc j s',
  'DiffersProj i j,Projectable i,Projectable j,NoSrc i s,Src j s',
  'ProjClear i j,LessR j i,HasAbsentKey j',
  'ProjClear i j,LessR j i,Projectable j,DiffersProj i j',
  'ProjPref i j,ProjClear i j,FirstR j',
  'ProjPref i k,ProjPref i j,NextR j k,LessR k i,ProjClear i k',
  'ProjectKept i,Projectable i,FirstR i',
  'ProjectKept i,Projectable i,ProjPref i j,NextR j i',
  'KeyEq i j c,NonKey c,Row i,Row j',
  'KeyEq i j c,KeyColumn c,Present i c v,Present j c v',
  'KeysEq i j c,KeyEq i j c,FirstC c',
  'KeysEq i j b,KeysEq i j a,NextC a b,KeyEq i j b',
  'SameKeys i j,KeysEq i j c,LastC c',
  'SameKeys i j,EmptyColumns,Row i,Row j',
  'KeyDiff i j,KeyColumn c,Present i c v,Present j c w,Neq v w',
  'Shadow j,SameRow k j,LessR k j',
  'GrpClear i j,LessR j i,Shadow j',
  'GrpClear i j,LessR j i,HasAbsentKey j',
  'GrpClear i j,LessR j i,RowKept j,Projectable j,KeyDiff i j',
  'GrpPref i j,GrpClear i j,FirstR j',
  'GrpPref i k,GrpPref i j,NextR j k,LessR k i,GrpClear i k',
  'GroupRep i,RowKept i,Projectable i,FirstR i',
  'GroupRep i,RowKept i,Projectable i,GrpPref i j,NextR j i',
  'Member i j,GroupRep i,RowKept j,Projectable j,SameKeys i j',
  'Missing i,RowKept i,HasAbsentKey i',
  'OutVal i c v,ProjectKept i,KeyColumn c,Present i c v',
  'OutSrc i s,ProjectKept i,Src i s',
  'SelVal i c v,SelectKept i,Present i c v',
  'SelAbs i c,SelectKept i,Absent i c',
  'SelSrc i s,SelectKept i,Src i s',
  'RepVal i c v,GroupRep i,KeyColumn c,Present i c v'
]
const relateProgram = program([relationRules])

function indices(proof, name) {
  return proof(name).map(row => row[0]).sort((left, right) => left - right)
}

/** Fragment plat codé. Les noms, s'ils sont fournis, doivent déjà suivre
 * l'ordre Unicode : l'adaptateur refuse l'entrée au lieu de la trier.
 * Les compléments de preuves et de clés sont lus sur des domaines déclarés.
 */
export function relate(spec) {
  if (!spec || !integer(spec.columnCount) || !integer(spec.valueCount) || !integer(spec.sourceCount) ||
      !Array.isArray(spec.rows) || !Array.isArray(spec.pattern) || !Array.isArray(spec.keys)) fail('relation illisible')
  const columns = spec.columnCount
  const values = spec.valueCount
  const sources = spec.sourceCount
  const rows = spec.rows
  if (spec.pattern.length !== columns) fail('motif hors schéma')
  if (spec.names !== undefined) {
    if (!Array.isArray(spec.names) || spec.names.length !== columns) fail('noms hors schéma')
    if (spec.names.length === 1 && typeof spec.names[0] !== 'string') fail('noms de colonnes requis')
    for (let index = 1; index < spec.names.length; index++) if (compareUnicode(spec.names[index - 1], spec.names[index]) >= 0) fail('ordre Unicode strict requis')
  }
  const variables = [...new Set(spec.pattern.filter(item => item && item.kind === 'var').map(item => item.code))].sort((left, right) => left - right)
  if (variables.some(variable => !integer(variable))) fail('variable illisible')
  if (variables.some(variable => variable >= 32)) fail('variable hors fragment plat')
  const keyColumns = [...new Set(spec.keys)].sort((left, right) => left - right)
  if (spec.keys.some(key => !integer(key) || key >= columns) || keyColumns.some(key => !integer(key))) fail('clé hors schéma')
  const present = []
  const absent = []
  const src = []
  const noSrc = []
  rows.forEach((row, index) => {
    if (!row || !Array.isArray(row.cells) || row.cells.length !== columns || !Array.isArray(row.sources)) fail('ligne hors schéma')
    if (!row.sources.length || new Set(row.sources).size !== row.sources.length) fail('preuves vides ou répétées')
    const ordered = [...row.sources].sort((left, right) => left - right)
    if (ordered.some(source => !integer(source) || source >= sources)) fail('preuve hors domaine')
    const owned = new Set(ordered)
    for (const source of range(sources)) {
      if (owned.has(source)) src.push([index, source])
      else noSrc.push([index, source])
    }
    row.cells.forEach((cell, column) => {
      if (cell === null) absent.push([index, column])
      else if (integer(cell) && cell < values) present.push([index, column, cell])
      else fail('scalaire hors domaine')
    })
  })
  const ignore = []
  const constants = []
  const binders = []
  const binds = []
  const skips = []
  for (let column = 0; column < columns; column++) {
    const item = spec.pattern[column]
    if (item == null || item.kind === 'ignore') ignore.push([column])
    else if (item.kind === 'const' && integer(item.code) && item.code < values) constants.push([column, item.code])
    else if (item.kind === 'var' && integer(item.code)) binders.push([column, item.code])
    else fail('motif illisible')
    for (const variable of variables) {
      if (item && item.kind === 'var' && item.code === variable) binds.push([column, variable])
      else skips.push([column, variable])
    }
  }
  const keySet = new Set(keyColumns)
  const preparation = {
    cellPolarityFacts: present.length + absent.length,
    sourcePolarityFacts: src.length + noSrc.length,
    sourceNormalizations: rows.filter(row => JSON.stringify(row.sources) !== JSON.stringify([...row.sources].sort((a, b) => a - b))).length,
    keyComplementFacts: columns,
    repeatedKeysCollapsed: spec.keys.length - keyColumns.length,
    equalityPairs: values * (values - 1),
    nameOrderComparisons: spec.names ? Math.max(0, spec.names.length - 1) : 0,
    patternFacts: ignore.length + constants.length + binders.length + binds.length + skips.length
  }
  const proof = relateProgram({
    Row: rows.map((_, index) => [index]),
    Variable: variables.map(variable => [variable]),
    FirstR: rows.length ? [[0]] : [], NextR: chain(rows.length),
    FirstC: columns ? [[0]] : [], LastC: columns ? [[columns - 1]] : [], NextC: chain(columns),
    FirstS: sources ? [[0]] : [], LastS: sources ? [[sources - 1]] : [], NextS: chain(sources),
    FirstV: variables.length ? [[variables[0]]] : [], LastV: variables.length ? [[variables.at(-1)]] : [],
    NextV: chain(variables.length).map(([left, right]) => [variables[left], variables[right]]),
    Neq: range(values).flatMap(left => range(values).filter(right => right !== left).map(right => [left, right])),
    Present: present, Absent: absent, Src: src, NoSrc: noSrc,
    PIgnore: ignore, PConst: constants, PVar: binders, Binds: binds, Skips: skips,
    KeyColumn: keyColumns.map(column => [column]), NonKey: range(columns).filter(column => !keySet.has(column)).map(column => [column]),
    EmptyColumns: unit(!columns), EmptySources: unit(!sources), EmptyVariables: unit(!variables.length)
  })
  for (const index of range(rows.length)) {
    const selected = proof('Selected').some(row => row[0] === index)
    const rejected = proof('Reject').some(row => row[0] === index)
    if (selected === rejected) fail('partition de sélection incomplète ' + index)
    const projectable = proof('Projectable').some(row => row[0] === index)
    const missingKey = proof('HasAbsentKey').some(row => row[0] === index)
    if (projectable === missingKey) fail('partition de projection incomplète ' + index)
  }
  const rowOf = index => ({
    cells: range(columns).map(column => {
      const found = present.find(cell => cell[0] === index && cell[1] === column)
      return found ? found[2] : null
    }),
    sources: src.filter(cell => cell[0] === index).map(cell => cell[1])
  })
  const selected = indices(proof, 'SelectKept').map(rowOf)
  const projected = indices(proof, 'ProjectKept').map(index => ({
    cells: keyColumns.map(column => {
      const found = proof('OutVal').find(cell => cell[0] === index && cell[1] === column)
      if (!found) fail('valeur projetée absente')
      return found[2]
    }),
    sources: proof('OutSrc').filter(cell => cell[0] === index).map(cell => cell[1]).sort((left, right) => left - right)
  }))
  const groups = indices(proof, 'GroupRep').map(index => ({
    key: keyColumns.map(column => {
      const found = proof('RepVal').find(cell => cell[0] === index && cell[1] === column)
      if (!found) fail('clé de groupe absente')
      return [column, found[2]]
    }),
    members: proof('Member').filter(cell => cell[0] === index).map(cell => cell[1]).sort((left, right) => left - right).map(rowOf)
  }))
  const missing = indices(proof, 'Missing').map(rowOf)
  return {
    selected, projected, groups, missing, keyColumns, preparation,
    generators: ['E07'], contract: 'coded-flat-selection-projection-grouping',
    services: ['sélection', 'projection', 'regroupement', 'lignes-incomplètes', 'cas-vides', 'polarité']
  }
}

export const domaineRules = {closure: closureRules, relation: relationRules}
