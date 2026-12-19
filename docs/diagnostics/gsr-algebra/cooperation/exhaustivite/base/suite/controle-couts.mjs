// Contrôle déterministe B270. Les durées archivées ne sont jamais des seuils de CI.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {work} from './travail-b270.mjs'
import {summarize} from './mesure-b270.mjs'

const url=f=>new URL(f,import.meta.url)
const digest=createHash('sha256')
function source(f){
  const text=readFileSync(url(f),'utf8').replaceAll('\r','')
  digest.update(JSON.stringify([f,text]))
  return text
}
for(const f of ['B269.md','strates.mjs','hauteur.mjs','requetes.mjs','compilateur-b23.mjs',
    'machine-b25.mjs','piles.mjs','charges-b270.mjs','mesure-b270.mjs',
    'travail-b270.mjs','specialisation-b270.mjs','controle-couts.mjs'])source(f)
const samples={}
for(const v of ['v20','v24']){
  const data=JSON.parse(source('mesures-b270-'+v+'.json'))
  const guard=JSON.parse(source('garde-b270-'+v+'.json'))
  assert.equal(data.node,guard.node)
  assert(data.node.startsWith(v+'.'))
  assert.deepEqual([data.rounds,data.samples.length,data.warmup,data.repeats],[8,8,3,5])
  assert.deepEqual(summarize(data.samples),data.summary)
  const ratios={}
  for(const key of ['dense','sparse','gt01']){
    const values=guard.results[key].map(x=>x.fast/x.stock).sort((a,b)=>a-b)
    assert.equal(values.length,8)
    assert(values.every(r=>Number.isFinite(r)&&r>0))
    ratios[key]={median:(values[3]+values[4])/2,lower:values.filter(r=>r<1).length}
  }
  samples[data.node]=ratios
}
const totals={}
for(const k of ['rules','cases','relations','cuts','facts','inputRows'])
  totals[k]=Object.values(work).reduce((n,x)=>n+x[k],0)
const record={sha256LF:digest.digest('hex'),work,totals,specialization:samples}
const file=url('couts-resultats.json')
if(process.argv.includes('--write'))writeFileSync(file,JSON.stringify(record,null,2)+'\n')
assert.deepEqual(record,JSON.parse(readFileSync(file,'utf8')))
console.log(JSON.stringify(totals))
