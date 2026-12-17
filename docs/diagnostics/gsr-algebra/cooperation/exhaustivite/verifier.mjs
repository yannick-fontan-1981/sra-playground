// Contrôle documentaire. Aucun import du joueur, des jeux ou du registre expérimental.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const url = name => new URL(name, import.meta.url)
const read = name => readFileSync(url(name), 'utf8').replaceAll('\r', '')
const lines = name => read(name).split('\n')
const fields = line => line.split('|').slice(1, -1).map(x => x.trim())
const unique = (set, id) => {
  assert(!set.has(id), 'Doublon ' + id)
  set.add(id)
}
const historical = new Map(), families = new Map(), sources = new Set()
for (const line of lines('../INVENTAIRE.md')) {
  const title = line.match(/^### ([A-Z]+) · (.+)$/)
  if (title) families.set(title[1], title[2])
  if (!/^\| [A-Z]+\d\d \|/.test(line)) continue
  const [id, name] = fields(line)
  assert(!historical.has(id) && name && families.has(id.slice(0, -2)), id)
  historical.set(id, {name, N: [], P: []})
}
assert.equal(historical.size, 267)
assert.equal(families.size, 28)
for (const key of families.keys()) {
  assert(read('../INVENTAIRE.md').includes('id="famille-' + key.toLowerCase() + '"'), key)
}
for (const line of lines('SOURCES.md')) {
  if (/^\| LIT/.test(line)) {
    const [id, citation, question, refs] = fields(line)
    assert(citation.includes('https://') && question && refs.split(' ').every(x => historical.has(x)), id)
    unique(sources, id)
  }
}
assert.equal(sources.size, 28)
const ids = new Set(), titles = new Set(), used = new Set(), counts = {N: 0, P: 0}
const files = ['PERIMETRE.md', 'SOURCES.md', 'ARBITRAGES.md', 'README.md']
for (let lot = 2; lot <= 8; lot++) {
  const file = 'E' + lot + '.md'
  files.push(file)
  let number = 0
  const before = {...counts}
  for (const line of lines(file).filter(l => l.startsWith('| E'))) {
    const row = fields(line)
    assert.equal(row.length, 6, line)
    const [id, type, name, neighbors, challenge, refs] = row
    assert.equal(id, 'E' + lot + '-' + String(++number).padStart(2, '0'))
    unique(ids, id)
    unique(titles, name.toLowerCase())
    assert(['N', 'P'].includes(type) && challenge && name, id)
    counts[type]++
    for (const key of neighbors.split(' ')) {
      assert(historical.has(key), id + ' → ' + key)
      const links = historical.get(key)[type]
      assert(!links.includes(id))
      links.push(id)
    }
    if (refs !== '—') for (const ref of refs.split(' ')) {
      assert(sources.has(ref), ref)
      used.add(ref)
    }
  }
  assert(number > 0)
  const summary = lines('README.md').find(l => l.includes('](E' + lot + '.md)'))
  assert(summary, file)
  assert.deepEqual(fields(summary).slice(-2), ['N','P'].map(t => String(counts[t] - before[t])), file)
}
for (const file of files) {
  const raw = read(file)
  for (const [ref] of raw.matchAll(/\b(?:E\d-\d\d|[A-Z]{1,2}\d\d|LIT\d\d)\b/g)) {
    assert(ids.has(ref) || historical.has(ref) || sources.has(ref), file + ' → ' + ref)
    if (file === 'ARBITRAGES.md' && sources.has(ref)) used.add(ref)
  }
  for (const [,link] of raw.matchAll(/\]\(([^)#]+)\)/g)) {
    if (!link.startsWith('https:') && link !== 'INDEX.md') assert(existsSync(url(link)), link)
  }
}
assert.deepEqual(used, sources)
const linked = [...historical.values()].filter(x => x.N.length + x.P.length).length
const index = ['# E9 · Index inverse des 267 questions', '',
  'Généré par [verifier.mjs](verifier.mjs). [Bilan](README.md) · [Arbitrages](ARBITRAGES.md)', '',
  linked + ' questions servent de voisins explicites. Un tiret indique uniquement l’absence de rapprochement direct dans cette passe. Un lien ouvre le lot contenant la fiche. Les colonnes N et P peuvent partager une même question historique.', '']
const links = list => list.map(id => '[' + id + '](' + id.slice(0,2) + '.md)').join(' ') || '—'
for (const [key, title] of families) {
  index.push('## ' + key + ' · ' + title, '', '[Épreuves de départ](../INVENTAIRE.md#famille-' + key.toLowerCase() + ')', '',
    '| ID | Question historique | N · obligation proposée | P · précision |', '|---|---|---|---|')
  for (const [id, item] of historical) if (id.slice(0, -2) === key)
    index.push('| ' + [id, item.name, links(item.N), links(item.P)].join(' | ') + ' |')
  index.push('')
}
const output = index.join('\n')
if (process.argv.includes('--index')) writeFileSync(url('INDEX.md'), output)
assert(output === read('INDEX.md'), 'Régénérer INDEX.md avec --index')
console.log({historique: historical.size, familles: families.size, voisins: linked, sources: used.size, ...counts, fiches: ids.size})
