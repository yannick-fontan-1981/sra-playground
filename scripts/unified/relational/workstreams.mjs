// Examiner only. No native runner and no inputs from a restricted set.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {existsSync, readFileSync} from 'node:fs'

const dir = new URL('../../../docs/unified/', import.meta.url)
const read = name => readFileSync(new URL(name, dir), 'utf8')
const source = read('GSA-chantiers-paralleles.md')
const current = read('U932-suivi.md')
assert.equal(createHash('sha256').update(source).digest('hex'),
  'c42d4eec7e9c3ef97865d5f9c8fa642959023e3f6254d3dd9552b44859fcbd4e')
const rows = (doc, pattern) => doc.split(/\r?\n/).filter(line => pattern.test(line))
  .map(line => line.split('|').slice(1, -1).map(x => x.trim()))
const links = s => Array.from(s.matchAll(/\]\(([^)]+)\)/g), m => m[1].split('/').at(-1))
const ref = rows(source, /^\| \d\d \|/)
const lines = rows(current, /^\| \d\d \|/)
assert.equal(ref.length, 20)
assert.equal(lines.length, ref.length)
const docs = new Set()
for (const [i, line] of lines.entries()) {
  assert.equal(line.length, 6)
  assert.ok(line.every(Boolean))
  assert.equal(line[0], ref[i][0])
  assert.match(line[3], /U\d{3}/)
  const ids = links(line[1])
  assert.deepEqual(ids, links(ref[i][1]))
  for (const id of ids) if (id.startsWith('GSA-')) docs.add(id)
}
assert.equal(docs.size, 21)
for (const [, target] of current.matchAll(/\]\(([^)]+)\)/g)) {
  assert.ok(/^(?:evidence\/)?[a-zA-Z0-9_.-]+$/.test(target))
  assert.ok(existsSync(new URL(target, dir)), target)
}
const games = rows(current, /^\| (?:DICO|SS\d\d) \|/)
assert.deepEqual(games.map(row => row[0]), ['DICO','SS06','SS08','SS09','SS10'])
// The same arm is required for all five rows. Recompute its totals
// from the archived runs, rather than selecting partial maxima.
const file = 'evidence/U938b-stability.json.gz'
assert.ok(current.includes(']('+file+')'))
const {report:{details,all}} = JSON.parse(gunzipSync(readFileSync(new URL(file,dir))))
assert.equal(Object.keys(details).length,40)
const partial = arm => Object.entries(details).filter(([,d])=>!d.runs[arm].finished).map(([code])=>code).sort()
for (const arm of ['old','careful']) {
  assert.deepEqual(partial(arm),games.map(row=>row[0]).sort())
  const result = Object.values(details).map(d=>d.runs[arm])
  const total = k=>result.reduce((n,v)=>n+v[k],0)
  assert.equal(total('levels'),270)
  assert.equal(total('won'),all[arm].won)
  assert.equal(total('finished'),all[arm].full)
  assert.ok(current.includes(all[arm].won+'/270 et '+all[arm].full+'/40'))
  assert.ok(current.includes(all[arm].partial+'/38'))
}
let won = 0, remaining = 0
for (const [i, row] of games.entries()) {
  assert.equal(row.length, 7)
  assert.ok(row.every(Boolean))
  assert.match(row[4], /U\d{3}/)
  const [n, cap] = row[1].split('/').map(Number)
  assert.ok(Number.isInteger(n) && n >= 0 && n <= cap)
  const run = details[row[0]].runs.careful
  assert.deepEqual([n,cap],[run.won,run.levels])
  assert.equal(+row[2], cap - n)
  won += n
  remaining += +row[2]
}
assert.equal(won + remaining, 38)
assert.equal(won, all.careful.partial)
assert.equal(remaining, all.careful.levels-all.careful.won)
console.log(JSON.stringify({workstreams: lines.length, docs: docs.size, games: games.length, won, remaining}))
