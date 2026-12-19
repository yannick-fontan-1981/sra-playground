import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {benches,evidence,checkedAlternative} from './alternatives.mjs'
import {checkedMinimum} from './bornes-communes.mjs'
import {registry} from './registre-commun.mjs'

const url=f=>new URL(f,import.meta.url)
const read=f=>readFileSync(url(f),'utf8').replaceAll('\r','')
const run=(script,...args)=>JSON.parse(execFileSync(process.execPath,
  [fileURLToPath(url(script+'.mjs')),...args],{encoding:'utf8'}))
const proofs=JSON.parse(read('suivi-prompts.json')).baseProofs
assert(registry.current)
const relative=checkedMinimum(read,registry.signature,proofs.generatorLowerBounds)
assert.equal(relative.cost,3)
const results={direct:run('controle-hauteur')}
for(const name of benches)results[name]=run('banc-hauteur',name)
assert.deepEqual(results['controle-retraits-communs'],JSON.parse(read('bornes-resultats.json')).results)
const file='alternatives-resultats.json'
if(process.argv.includes('--write')){
  const record={node:process.version,certificate:evidence(read),results}
  writeFileSync(url(file),JSON.stringify(record,null,2)+'\n')
}
assert.deepEqual(JSON.parse(read(file)).results,results)
const alt=checkedAlternative(read,relative,proofs)
assert.equal(alt.cost,2)
assert.equal(checkedAlternative(read,null,proofs),null)
assert.equal(checkedAlternative(read,relative,{...proofs,smallerAlternative:null}),null)
assert.throws(()=>checkedAlternative(read,relative,{...proofs,smallerAlternativesExcluded:'B268.md'}),/incompatibles/)
for(const changed of ['B266.md','B267.md','B268.md','hauteur.mjs','controle-hauteur.mjs']){
  assert.equal(checkedAlternative(f=>read(f)+(f===changed?'x':''),relative,proofs),null)
}
const {minimum}=run('eta')
assert.deepEqual(minimum.alternative,alt)
assert.equal(minimum.status,'refuted-in-B266')
assert.deepEqual(minimum.pending,[])
console.log(JSON.stringify({cost:alt.cost,results:results.direct,benches:benches.length,negativeChecks:8}))
