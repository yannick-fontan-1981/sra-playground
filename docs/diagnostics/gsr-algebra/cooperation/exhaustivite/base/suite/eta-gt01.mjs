// Une demande = une observation de débit, même sans validation.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {build} from './requetes.mjs'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const {batches,inventory}=JSON.parse(read('historique-b244.json'))
const {prompts}=JSON.parse(read('suivi-gt01.json'))
const ids=batches.flat(),known=new Set(ids)
assert.equal(ids.length,47)
assert.equal(known.size,47)
assert.equal(inventory.length,47)
for(const variant of [build(),build(true)])assert.deepEqual(new Set(Object.keys(variant)),known)
assert.deepEqual(known,new Set(inventory.map(x=>x.id)))
const valid=new Set(),open=new Set(),ranges=new Set()
for(const {lots,proof,validated,reopened} of prompts){
  assert(!ranges.has(lots)&&/^B\d+–B\d+$/.test(lots),lots)
  ranges.add(lots)
  assert.equal(proof,lots.split('–')[1]+'.md')
  const doc=read(proof),changes=[...validated,...reopened]
  assert.equal(new Set(changes).size,changes.length)
  for(const id of changes){
    assert(known.has(id),id)
    const accepted=validated.includes(id)
    const verdict=accepted?'Validé':'Réouvert'
    assert(doc.split('\n').some(line=>line.startsWith('| '+id+' | '+verdict+' | ')),id)
    if(accepted){
      assert(!valid.has(id),id)
      valid.add(id)
      open.delete(id)
    }else{
      assert(!open.has(id),id)
      valid.delete(id)
      open.add(id)
    }
  }
}
const pending=ids.filter(id=>!valid.has(id)&&!open.has(id))
const groups=batches.map(batch=>batch.filter(id=>pending.includes(id))).filter(batch=>batch.length)
const remaining=ids.length-valid.size
export const gt01={
  scope:'GT01',prompts:prompts.length,total:ids.length,validated:[...valid],reopened:[...open],
  unreviewed:pending.length,remaining,next:groups[0]??[],
  promptsByBatch:open.size?null:groups.length,
  promptsAtNetRate:valid.size?Math.ceil(remaining*prompts.length/valid.size):null,
  globalMinimumETA:null
}

// Une fiche rouverte réactive l'obligation, même si l'ancien bilan existe.
export function exactReview(report,index){
  const keys=new Set(index)
  return keys.size===47&&report.total===47&&report.remaining===0&&
    report.unreviewed===0&&report.reopened.length===0&&report.validated.length===47&&
    new Set(report.validated).size===47&&report.validated.every(id=>keys.has(id)&&known.has(id))
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log(JSON.stringify(gt01))
