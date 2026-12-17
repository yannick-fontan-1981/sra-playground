import assert from 'node:assert/strict'
import {build,witness,evaluate,leaf,binary,projections,gate} from './expressions.mjs'
import {words} from '../../passe-3/invention.mjs'
import {range} from './reductions.mjs'
const inputs=words([0,1],2)
const code=t=>[t.op.name,...t.args.map(code)]
const map=g=>new Map([...g.nodes].map(([k,n])=>[k,n.ways]))

// Juge syntaxique sans regroupement, y compris tous les ex æquo.
function check(grammar,rows,bound){
  const raw=[],expected=new Map()
  for(let d=0;d<=bound;d++){
    const here=[]
    for(const op of grammar){
      if(!op.args.length&&d===op.cost)here.push({op,args:[],d})
      if(op.args.length===1)for(const a of raw)
        if(a.op.out===op.args[0]&&a.d+op.cost===d)here.push({op,args:[a],d})
      if(op.args.length===2)for(const a of raw)if(a.op.out===op.args[0]&&a.d+op.cost<=d)
        for(const b of raw)if(b.op.out===op.args[1]&&a.d+b.d+op.cost===d)here.push({op,args:[a,b],d})
    }
    raw.push(...here)
  }
  for(const t of raw){
    const k=JSON.stringify([t.op.out,t.d,rows.map(r=>evaluate(t,r))])
    if(!expected.has(k))expected.set(k,new Set())
    expected.get(k).add(JSON.stringify(code(t)))
  }
  let f=build(grammar,[],bound)
  for(const row of rows)f=f.refine(row)
  assert.deepEqual(map(f),map(build(grammar,rows,bound)))
  assert.equal(f.trees,BigInt(raw.length))
  assert.equal(f.nodes.size,expected.size)
  for(const [k,n] of f.nodes){
    const got=new Set()
    for(let j=0n;j<n.ways;j++)got.add(JSON.stringify(code(witness(n,j))))
    assert.deepEqual(got,expected.get(k))
    assert.throws(()=>witness(n,n.ways),/indice/)
  }
  return raw.length
}
let comparisons=0
for(const g of range(16))comparisons+=check([...projections(2),gate(g)],inputs,4)
const typed=[...projections(2),leaf('n','num',r=>r[0]),
  binary('plus','num',(a,b)=>a+b),{name:'test',args:['num','num'],out:'bit',cost:2,run:(a,b)=>Number(a<b)},
  {name:'neg',args:['bit'],out:'bit',cost:1,run:a=>1-a}]
comparisons+=check(typed,inputs,5)
assert.throws(()=>build([{...gate(7),cost:0}],inputs,3),/invalide/)
assert.throws(()=>build([leaf('absent','num',()=>undefined)],inputs,1),/canonique/)

// Si seule la feuille la moins chère était conservée, la bonne fonction
// disparaîtrait. Ici 0 et x ET y coïncident jusqu'à la quatrième lecture.
let reads=0
const grammar=[leaf('z','bit',()=>0),leaf('x','bit',r=>{reads++;return r[0]}),projections(2)[1],gate(8)]
const before=build(grammar,inputs.slice(0,3),2)
assert.equal(before.find('bit',[0,0,0]).cost,0)
const old=reads,after=before.refine(inputs[3])
assert.equal(reads-old,1)
assert.equal(after.find('bit',[0,0,0,1]).cost,1)
assert.equal(after.trees,before.trees)
assert.equal(after.find('bit',[0,0,0,1]).ways,2n)

// Un opérateur réévaluant son argument ailleurs viole le contrat.
const a=r=>r[0],b=r=>r[1]
assert.equal(a([0,0]),b([0,0]))
const shift=f=>f([1,0])
assert.notEqual(shift(a),shift(b))
console.log({comparisons})
