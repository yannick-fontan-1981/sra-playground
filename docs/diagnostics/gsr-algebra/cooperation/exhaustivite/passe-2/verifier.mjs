import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import witnesses from './exemples.mjs'

const url = name => new URL(name, import.meta.url)
const read = file => readFileSync(url(file),'utf8').replaceAll('\r','')
const rows = (file, re) => read(file).split('\n').filter(l=>re.test(l))
  .map(l=>l.split('|').slice(1,-1).map(c=>c.trim()))
const db = new Map(), titles = new Set(), used = new Set(), pairs = new Set()
const sources = new Set()
for (const [key,link,role] of rows('LECTURES.md',/^\| [GCLDX]\d /)) {
  assert(!sources.has(key) && link.includes('https://') && role,key)
  sources.add(key)
}
function add(id, type, title, refs, file, group) {
  assert(!db.has(id) && title && !titles.has(title.toLowerCase()), id+' '+title)
  assert(['H','N','P','R'].includes(type),id)
  const near = refs ? refs.split(' ') : []
  assert.equal(near.length,new Set(near).size,id)
  for (const ref of near) assert(db.has(ref),id+' → '+ref)
  const item = {id,type,title,near,file,group,back:[]}
  db.set(id,item)
  titles.add(title.toLowerCase())
  for (const ref of near) db.get(ref).back.push(id)
}
const old = '../../INVENTAIRE.md'
for (const [id,title] of rows(old,/^\| [A-Z]+\d\d \|/)) {
  const group = id.slice(0,-2)
  const anchor = '#famille-'+group.toLowerCase()
  assert(read(old).includes('id="'+anchor.slice(1)+'"'))
  add(id,'H',title,'',old+anchor,group)
}
assert.equal(db.size,267)
for (let k=2;k<=8;k++) {
  const file = '../E'+k+'.md'
  for (const [id,type,name,refs] of rows(file,/^\| E\d-/)) add(id,type,name,refs,file,'E'+k)
}
const total = type => [...db.values()].filter(i=>i.type===type).length
assert.equal(total('N'),55)
assert.equal(total('P'),36)
const counts = {N:0,P:0,R:0}
const files = ['CAS-CROISE.md','PROTOCOLE.md','ARBITRAGES.md','README.md','LECTURES.md']
for (let k=11;k<=16;k++) {
  const file = 'E'+k+'.md'
  files.push(file)
  const before = {...counts}
  let n=0
  for (const row of rows(file,/^\| E\d+-/)) {
    assert.equal(row.length,6,row.join(' '))
    const [id,type,title,refs,example,source] = row
    assert.equal(id,'E'+k+'-'+String(++n).padStart(2,'0'))
    assert(refs && example && Object.hasOwn(counts,type),id)
    if (source!=='—') {
      assert(sources.has(source),id+' → '+source)
      used.add(source)
    }
    add(id,type,title,refs,file,'E'+k)
    counts[type]++
    if (k===16) pairs.add(title.slice(0,2))
  }
  const summary = rows('README.md',/^\| \[E\d+/).find(r=>r[0].includes('('+file+')'))
  assert(summary && n>0,file)
  assert.deepEqual(summary.slice(-3),Object.keys(counts).map(t=>String(counts[t]-before[t])),file)
}
assert.deepEqual(pairs,new Set('GC GL GD GX CL CD CX LD LX DX'.split(' ')))
assert.deepEqual(used,sources)
assert.equal(sources.size,40)
assert.equal(witnesses.length,16)
for (const [id,status] of rows('ARBITRAGES.md',/^\| E\d+-/))
  assert.equal(db.get(id)?.type,status,id)
for (const id of witnesses) assert(db.has(id),id)
assert.equal(new Set(witnesses).size,witnesses.length)
for (const file of files) {
  const s = read(file)
  for (const [ref] of s.replace(/https?:\/\/[^)\s]+/g, "").matchAll(/\b(?:E\d+-\d\d|[A-Z]{1,2}\d\d)\b/g))
    assert(db.has(ref)||/^E1[0-7]$/.test(ref),file+' → '+ref)
  for (const [,link] of s.matchAll(/\]\(([^)#]+)\)/g))
    if (!link.startsWith('https:') && link!=='CATALOGUE.md') assert(existsSync(url(link)),link)
}
// Les P et R restent consultables sous les questions voisines, sans gonfler le total.
const questions = [...db.values()].filter(x=>['H','N'].includes(x.type))
assert.equal(questions.length,322+counts.N)
assert(read('README.md').includes('**'+questions.length+' questions proposées**'))
assert(read('README.md').includes('| Ensemble | '+(counts.N+counts.P+counts.R)+' cas | '+counts.N+' | '+counts.P+' | '+counts.R+' |'))
const link = id => '['+id+']('+db.get(id).file+')'
const list = ids => ids.map(link).join(' ') || '—'
const text = ['# Catalogue de travail · '+questions.length+' questions','',
  '[Bilan](README.md) · [Méthode](PROTOCOLE.md) · [Générateur et contrôles](verifier.mjs)','',
  'Les 267 premières lignes conservent les identifiants historiques. Les suivantes sont des propositions N. Les précisions P et les réemplois R apparaissent uniquement en renvoi. Un lien ouvre la famille ou le lot concerné. Les voisinages directs ne sont pas des prérequis obligatoires.','']
let group
for (const [pos,q] of questions.entries()) {
  if (group!==q.group) {
    group=q.group
    const title = q.type==='H' ? read(old).split('\n').find(l=>l.startsWith('### '+group+' · ')).slice(4) :
      read(q.file).split('\n')[0].slice(2)
    text.push('## '+title,'','| Repère | Question | Voisins indiqués | Fiches qui la citent |','|---|---|---|---|')
  }
  text.push('| '+[link(q.id),q.title,list(q.near),list(q.back)].join(' | ')+' |')
  if (questions[pos+1]?.group!==group) text.push('')
}
const output = text.join('\n')
if (process.argv.includes('--index')) writeFileSync(url('CATALOGUE.md'),output)
assert(read('CATALOGUE.md')===output,'Régénérer avec --index')
console.log({questions:questions.length, ...counts, paires:pairs.size, sources:used.size, exemples:witnesses.length})
