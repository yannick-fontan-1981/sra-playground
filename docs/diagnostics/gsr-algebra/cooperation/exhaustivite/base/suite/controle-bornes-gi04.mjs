import assert from 'node:assert/strict'
import {masks,truth,range} from './reductions.mjs'
import {bounds,formulas,signed} from './bornes-gi04.mjs'
import {build,evaluate,gate,projections,witness} from './expressions.mjs'

const cube=masks.map(m=>range(3).map(i=>(m>>i)&1))
const bit=(f,i)=>(f>>i)&1
const conjunctions=masks.map(s=>masks.reduce((f,i)=>f+(Number((s&i)===s)<<i),0))
let monotone=0,single=0,open=0
for(const code of range(3**8)){
  const labels=masks.map(i=>[null,0,1][Math.floor(code/3**i)%3])
  const p=bounds(cube,labels)
  function check(models,yes,keys){
    const available=models.filter(f=>labels.every((y,i)=>y===null||bit(f,i)===y))
    assert.equal(!!p(yes).length,!!available.length)
    if(!available.length)return 0
    const result=yes==='Exists'?formulas(p):null
    for(const i of masks){
      const values=new Set(available.map(f=>bit(f,i)))
      if(result)assert.deepEqual(result.at(cube[i]),[Math.min(...values),Math.max(...values)])
      else assert(values.has(Number(p('Strongest').every(([c])=>cube[i][c]))))
      if(labels[i]!==null)continue
      const expected=values.size===2?2:Number(values.has(1))
      if(result&&expected===2)open++
      keys.forEach((k,j)=>assert.equal(p(k).some(([q])=>q===i),j===expected))
    }
    return 1
  }
  monotone+=check(truth,'Exists',['Zero','One','Open'])
  single+=check(conjunctions,'Fits',['False','True','Undecided'])
}
// B77. Les deux littéraux par variable autorisent les 16 tables,
// sans imposer qu'un témoin ait le même coût que la forêt de portes NAND.
const rows=cube.slice(0,4).map(r=>r.slice(0,2))
const forest=build([...projections(2),gate(7)],rows,6)
for(const m of range(16)){
  const y=rows.map((_,i)=>bit(m,i))
  const term=witness(forest.find('bit',y))
  const f=formulas(bounds(rows.map(signed),y))
  for(const r of rows)assert.deepEqual(f.at(signed(r)),[evaluate(term,r),evaluate(term,r)])
}
assert.deepEqual(bounds([[1],[1]],[1,0])('Clash'),[[0,1]])
assert.throws(()=>bounds([[null]],[0]),/manquant/)
assert.throws(()=>bounds([[1]],[undefined]),/étiquette/)
console.log({tables:3**8,monotone,single,open})
