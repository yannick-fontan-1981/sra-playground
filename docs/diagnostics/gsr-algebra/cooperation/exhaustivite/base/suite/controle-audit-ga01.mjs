import assert from 'node:assert/strict'
import {seq,rows,history,event} from './juge-gi03.mjs'
import {bin,ratio} from './juge-ga01.mjs'
import {coverage,reliability} from './audit-ga01.mjs'

const run=(cases,unit=2,threshold=1)=>coverage({cases,unit:bin(unit),threshold:bin(threshold)})
const trial=(i,v,selected,p=1)=>({id:String(i),prediction:['hit'],label:v?'hit':'miss',selected,
  confidence:bin(p),mass:'1'})
let audits=0,lost=0
for(const m of seq(8))for(const s of seq(8)){
  const cases=seq(3).map(i=>trial(i,m>>i&1,!!(s>>i&1),i===2?2:1))
  const r=run(cases)
  const hits=cases.filter(x=>x.label==='hit')
  const selected=cases.filter(x=>x.selected)
  const after=hits.filter(x=>x.selected)
  const ok=hits.filter(x=>x.id!=='2').length===1&&hits.some(x=>x.id==='2')
  rows(r.proof,'Calibrated',ok?[[]]:[])
  if(selected.length)ratio(r.counts[1].slice(1),after.length,selected.length)
  else rows(r.proof,'Empty',[['selected']])
  const drop=hits.length>=2&&2*after.length<selected.length
  rows(r.proof,'Lost',drop?[[]]:[])
  audits++;lost+=+drop
}
const weighted=run([{...trial(0,true,true),mass:'11'},trial(1,false,true)])
rows(weighted.proof,'Above',[['all'],['selected'],['1']])
const rare=run(seq(100).map(i=>trial(i,i<90,i>=90,9)),10,9)
rows(rare.proof,'Calibrated',[[]]);rows(rare.proof,'Lost',[[]])
ratio(rare.counts[0].slice(1),90,100);ratio(rare.counts[1].slice(1),0,10)
assert.throws(()=>run([trial(0,1,false,3)]))
const doc=(id,family,uses=[])=>event(id,{},{artifact:{raw:!uses.length,game:id,family,uses,claims:[]}})
const view=history([doc('a','f'),doc('b','g'),doc('c','f'),doc('d','h',['a'])])
const samples=[['a',bin(1000),bin(1000)],['b','0','1']]
const calc=(samples,separate=[])=>reliability(view,{samples,separate})
const gap=calc(samples)
rows(gap.proof,'Unproven',[[]]);assert.deepEqual(gap.balanced,[])
const complete=calc(samples,[['a','b']])
ratio(complete.raw[0],1000,1001);ratio(complete.balanced[0],1,2)
const split=calc([...samples,['c','1','1'],['d','1','1']],[['a','b'],['c','b']])
ratio(split.balanced[0],1,2);assert.equal(split.rates.length,2)
for(const invalid of [['a','1','0'],['a','10','1'],['absent','1','1']]){
  const r=calc([invalid])
  rows(r.proof,'Invalid',[[]]);assert.deepEqual(r.balanced,[])
}
console.log(JSON.stringify({audits,lost,rare:'0/10',raw:'1000/1001',balanced:'1/2'}))
