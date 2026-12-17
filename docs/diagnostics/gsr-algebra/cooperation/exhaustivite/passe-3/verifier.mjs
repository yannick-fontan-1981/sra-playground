import assert from 'node:assert/strict'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { report } from './invention.mjs'
import witnesses from './exemples.mjs'

const url = name => new URL(name, import.meta.url)
const read = file => readFileSync(url(file),'utf8').replaceAll('\r','')
const rows = (file, re) => read(file).split('\n').filter(l=>re.test(l))
  .map(l=>l.split('|').slice(1,-1).map(c=>c.trim()))
const db = new Map(), titles = new Set(), used = new Set(), triples = new Set()
const sources = new Set()
for (const [key,link] of rows('LECTURES.md',/^\| [GSMLDXI][A-Z] /)) {
  assert(!sources.has(key) && link.includes('https://'),key)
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
for (let k=11;k<=16;k++) {
  const file = '../passe-2/E'+k+'.md'
  for (const [id,type,name,refs] of rows(file,/^\| E\d+-/)) add(id,type,name,refs,file,'E'+k)
}
assert.equal(total('N'),109)
assert.equal(total('P'),72)
assert.equal(total('R'),12)
const counts = {N:0,P:0,R:0}
const files = ['INVENTION.md','PROTOCOLE.md','ARBITRAGES.md','README.md','LECTURES.md']
for (let k=19;k<=26;k++) {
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
      for (const ref of source.split(' ')) {
        assert(sources.has(ref),id+' → '+ref)
        used.add(ref)
      }
    }
    add(id,type,title,refs,file,'E'+k)
    counts[type]++
    if (k===26) {
      const key = title.slice(0,3)
      assert(!triples.has(key),key)
      triples.add(key)
    }
  }
  const summary = rows('README.md',/^\| \[E\d+/).find(r=>r[0].includes('('+file+')'))
  assert(summary && n>0,file)
  assert.deepEqual(summary.slice(-3),Object.keys(counts).map(t=>String(counts[t]-before[t])),file)
}
const domains = 'GSMLDXI'
const expected = new Set()
for (let i=0;i<7;i++) for (let j=i+1;j<7;j++) for (let k=j+1;k<7;k++)
  expected.add(domains[i]+domains[j]+domains[k])
assert.deepEqual(triples,expected)
assert.deepEqual(used,sources)
assert.equal(sources.size,62)
assert.equal(witnesses.length,24)
const decisions = rows('ARBITRAGES.md',/^\| E\d+-/)
assert.equal(decisions.length,21)
assert.equal(new Set(decisions.map(r=>r[0])).size,21)
assert.equal(decisions.filter(r=>r[1]==='P').length,18)
assert.equal(decisions.filter(r=>r[1]==='R').length,3)
for (const [id,status] of decisions)
  assert.equal(db.get(id)?.type,status,id)
for (const id of witnesses) assert(db.has(id),id)
assert.equal(new Set(witnesses).size,witnesses.length)
for (const file of files) {
  const s = read(file)
  for (const [ref] of s.replace(/https?:\/\/[^)\s]+/g, "").matchAll(/\b(?:E\d+-\d\d|[A-Z]{1,2}\d\d)\b/g))
    assert(db.has(ref)||/^E(?:1[0-9]|2[0-7])$/.test(ref),file+' → '+ref)
  for (const [,link] of s.matchAll(/\]\(([^)#]+)\)/g))
    if (!link.startsWith('https:') && link!=='CATALOGUE.md') assert(existsSync(url(link)),link)
}
// Les P et R restent consultables sous les questions voisines, sans gonfler le total.
const questions = [...db.values()].filter(x=>['H','N'].includes(x.type))
assert.equal(questions.length,376+counts.N)
assert(read('README.md').includes('**'+questions.length+' questions proposées**'))
assert(read('README.md').includes('| Ensemble | '+(counts.N+counts.P+counts.R)+' cas | '+counts.N+' | '+counts.P+' | '+counts.R+' |'))
const link = id => '['+id+']('+db.get(id).file+')'
const list = ids => ids.map(link).join(' ') || '—'
assert.equal(total('P'),133)
assert.equal(total('R'),38)
const text = ['# Catalogue de travail · '+questions.length+' questions','',
  '[Bilan](README.md) · [Méthode](PROTOCOLE.md) · [Générateur et contrôles](verifier.mjs)','',
  'Les 267 premières lignes conservent les identifiants historiques. Les suivantes sont des propositions N. Les précisions P et les réemplois R figurent en renvoi et en annexe. Un lien ouvre la famille ou le lot concerné. Les voisinages directs ne sont pas des prérequis obligatoires.','']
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
// Les fiches P et R peuvent elles-mêmes servir de voisin à une autre fiche.
text.push('## Annexes · Précisions et réemplois exclus du total','','| Fiche | Type | Sujet | Voisins |','|---|---|---|---|')
for (const q of db.values()) if (['P','R'].includes(q.type))
  text.push('| '+[link(q.id),q.type,q.title,list(q.near)].join(' | ')+' |')
text.push('')
const output = text.join('\n')
if (process.argv.includes('--index')) writeFileSync(url('CATALOGUE.md'),output)
assert(read('CATALOGUE.md')===output,'Régénérer avec --index')
console.log({questions:questions.length, ...counts, triples:triples.size, operateurs:report.complete.length, sources:used.size, exemples:witnesses.length})
