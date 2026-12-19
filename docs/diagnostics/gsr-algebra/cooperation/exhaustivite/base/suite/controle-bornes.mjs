import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {registry} from './registre-commun.mjs'
import {checkedMinimum} from './bornes-communes.mjs'

const read=f=>readFileSync(new URL(f,import.meta.url),'utf8').replaceAll('\r','')
const {certificate,results}=JSON.parse(read('bornes-resultats.json'))
assert(registry.current)
const sig=registry.signature
const {generatorLowerBounds:path}=JSON.parse(read('suivi-prompts.json')).baseProofs
const minimum=checkedMinimum(read,sig,path)
assert.deepEqual(minimum,{scope:'B103/B260',basis:['E07','S','C'],cost:3,excluded:7})
assert.equal(new Set(certificate.subsets.map(s=>s.present.join(','))).size,8)
for(const {present,excludedBy} of certificate.subsets){
  assert.equal(excludedBy.includes('R02'),!present.includes('E07'))
  assert.equal(excludedBy.includes('E07'),!present.includes('S'))
  assert.equal(excludedBy.includes('E7-10'),!present.includes('S'))
  assert.equal(excludedBy.includes('G03'),!present.includes('C'))
}
assert.equal(checkedMinimum(read,sig,'B262.md'),null)
assert.equal(checkedMinimum(read,sig+'x',path),null)
for(const file of ['B264.md','B265.md','controle-retraits-communs.mjs','chemins-gi02.mjs']){
  assert.equal(checkedMinimum(f=>read(f)+(f===file?'x':''),sig,path),null)
}
const script=fileURLToPath(new URL('controle-retraits-communs.mjs',import.meta.url))
assert.deepEqual(JSON.parse(execFileSync(process.execPath,[script],{encoding:'utf8'})),results)
console.log(JSON.stringify({minimum,results,negativeChecks:6}))
