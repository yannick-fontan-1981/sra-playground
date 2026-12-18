// B244. Préparation de GT01, sans promotion. Les écarts sont des tests de précondition.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {build} from './requetes.mjs'
import {model} from '../noyau.mjs'

const path=f=>new URL(f,import.meta.url)
const index=readFileSync(path('INDEX-B104.md'),'utf8').split('## GT01')[1].trim()
const items=index.split('\n').filter(s=>s.startsWith('| [')).map(s=>{
  const [,link,name,,,,condition]=s.split('|').map(x=>x.trim())
  return {id:link.split('[')[1].split(']')[0],name,condition}
})
const original=build(),normalized=build(true)
for(const data of [original,normalized])assert.deepEqual(Object.keys(data).sort(),items.map(x=>x.id).sort())
function signature(formulas){
  const inputs={},seen=new Map()
  function free(t){
    if(seen.has(t))return seen.get(t)
    let f
    if(t.tag==='B'){
      f=new Set([...free(t.p),...free(t.q)])
      f.delete(t.x)
    }else{
      f=new Set(t.args)
      if(t.tag==='R'){
        if(Object.hasOwn(inputs,t.name))assert.equal(inputs[t.name],t.args.length)
        inputs[t.name]=t.args.length
      }
    }
    seen.set(t,f)
    return f
  }
  const outputs=formulas.map(p=>[...free(p)])
  return {inputs,outputs}
}
function singleton(id,{inputs,outputs}){
  const names=Object.keys(inputs)
  let checked=0,example=null
  for(let mask=0;mask<2**names.length;mask++){
    const present=names.filter((_,k)=>mask>>k&1)
    const tables=Object.fromEntries(names.map(n=>[n,{arity:inputs[n],rows:present.includes(n)?[Array(inputs[n]).fill(0)]:[]}]))
    const evaluate=model([0],tables)
    const answers=fs=>fs.map((p,i)=>evaluate(p,new Map(outputs[i].map(v=>[v,0]))))
    const a=answers(original[id]),b=answers(normalized[id])
    if(present.includes('Défini')===present.includes('Permis')){
      assert.deepEqual(a,b);checked++
    }else if(!example&&a.some((x,i)=>x!==b[i]))example={present,original:a,normalized:b}
  }
  return {checked,example}
}
const inventory=items.map(row=>{
  const {id}=row,source=signature(original[id]),alt=signature(normalized[id])
  assert.deepEqual(source.outputs,alt.outputs)
  const diagnostic=source.inputs.Défini?singleton(id,source):null
  return {...row,...source,diagnostic}
})
const priority=inventory.filter(x=>x.diagnostic),other=inventory.filter(x=>!x.diagnostic)
const batches=[priority,...Array.from({length:Math.ceil(other.length/11)},(_,i)=>other.slice(i*11,i*11+11))]
const queue={scope:'GT01',reviewed:[],batches:batches.map(rows=>rows.map(x=>x.id)),inventory}
assert.equal(new Set(queue.batches.flat()).size,47)
const file=path('historique-b244.json')
if(process.argv.includes('--write'))writeFileSync(file,JSON.stringify(queue,null,2)+'\n')
assert.deepEqual(JSON.parse(readFileSync(file,'utf8')),queue)
console.log(JSON.stringify({pending:inventory.length,reviewed:0,sizes:queue.batches.map(x=>x.length),
  variants:priority.map(x=>x.id),differences:priority.filter(x=>x.diagnostic.example).map(x=>x.id)}))
