import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {ops,rows,questions} from '../carte.mjs'

const read=f=>readFileSync(new URL(f,import.meta.url),'utf8').replaceAll('\r','')
const expected=rows.filter(r=>r.reach.has('liste'))
const labels={D:'Décision',T:'Témoin',V:'Valeur',R:'Relation',F:'Famille'}
const outputs=new Map()
for(const line of read('sorties.txt').trim().split('\n')){
  const [,key,type,goal]=line.match(/^(\S+) ([DTVRF]) (.+)$/)
  assert(!outputs.has(key))
  outputs.set(key,{type,goal})
}
assert.deepEqual([...outputs.keys()],expected.map(r=>r.key))
assert.equal(rows.length,443)
assert.equal(expected.length,136)
const calls=[...ops].filter(([,v])=>v.deps.includes('liste')).map(([k])=>k)
const lines=['# B72 · Sorties proposées pour les 136 voies utilisant une énumération','',
  '[Cadre de lecture et résultats](B72-B76.md) · [Statuts B71](INDEX-B71.md)','',
  'Les liens ouvrent les questions du catalogue. Les colonnes séparent la sortie étudiée et les appels à liste dans la décomposition B3. Direct signale un appel dans la voie elle-même. Les autres noms désignent les opérations qui appellent liste. Les sorties sont des choix de travail révisables.','',
  '| Repère | Capacité | Sortie | Objet demandé | Appels |','|---|---|---|---|---|']
const counts={},uses={}
for(const r of expected){
  const {name,link}=questions.get(r.key),{type,goal}=outputs.get(r.key)
  counts[type]=(counts[type]??0)+1
  const terms=calls.filter(k=>r.reach.has(k))
  if(r.steps.includes('liste'))terms.unshift('Direct')
  assert(terms.length)
  for(const op of terms)uses[op]=(uses[op]??0)+1
  lines.push('| '+[link.replace('](../','](../../'),name,labels[type],goal,terms.join(', ')].join(' | ')+' |')
}
assert.deepEqual(counts,{T:93,D:9,F:8,R:18,V:8})
assert.deepEqual(uses,{cherche:33,affecte:29,Direct:16,simule:45,sous:16,temoins:3,morphisme:2,engendre:3})
const text=lines.join('\n')+'\n'
if(process.argv.includes('--ecrire'))writeFileSync(new URL('INDEX-B72.md',import.meta.url),text)
assert.equal(read('INDEX-B72.md'),text)
console.log({counts,uses})
