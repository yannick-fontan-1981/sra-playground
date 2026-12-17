import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {rows} from '../carte.mjs'

const entries=readFileSync(new URL('B49.md',import.meta.url),'utf8')
  .split(/\r?\n/).filter(l=>/^\| [A-Z]+\d/.test(l))
  .map(line=>line.split('|').slice(1,-1).map(x=>x.trim()))
const weights=rows.filter(row=>row.reach.has('poids'))
assert.equal(rows.length,443)
assert.equal(weights.length,34)
assert.equal(new Set(entries.map(([id])=>id)).size,entries.length)
assert.deepEqual(entries.map(([id])=>id),weights.map(r=>r.key))
const bySource={O:0,E:0,H:0}
for(const fields of entries){
  assert.equal(fields.length,4)
  assert(fields.every(Boolean)&&Object.hasOwn(bySource,fields[1]))
  bySource[fields[1]]++
}
console.log({total:rows.length,weighted:entries.length,bySource})
