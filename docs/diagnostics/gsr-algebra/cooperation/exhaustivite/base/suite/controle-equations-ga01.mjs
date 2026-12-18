import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {ratio,bin} from './juge-ga01.mjs'
import {recurrence,dimensions} from './equations-ga01.mjs'
import {variations} from './variations-ga01.mjs'

const x=['lag',1],inc={when:[[x,'Less',3]],value:['add',x,1]},reset={when:[[x,'Equal',3]],value:0}
const run=branches=>recurrence({initial:[0],steps:9,branches})
run([inc,reset]).trace.forEach((v,i)=>ratio(v,i%4,1))
assert.equal(run([inc]).status,'hole')
assert.equal(run([inc,inc]).status,'overlap')
assert.throws(()=>recurrence({initial:[],steps:0,branches:[inc]}),/base/)
const fib=recurrence({initial:[0,1],steps:6,branches:[{when:[],value:['add',x,['lag',2]]}]})
fib.trace.forEach((v,i)=>ratio(v,[0,1,1,2,3,5,8,13][i],1))
const result=dimensions({inputs:[['L',[1,0]],['g',[1,-2]]],target:[0,1]})
assert.equal(result.status,'unique')
result.particular.forEach((v,i)=>ratio(v,1-2*i,2))
let matrices=0
// Rang et solutions par déterminants entiers, indépendamment du pivotage.
for(const mask of seq(16)){
  const [a,b,c,d]=seq(4).map(i=>mask>>i&1),det=a*d-b*c
  for(const [u,v] of [[0,0],[1,0],[1,1]]){
    const r=dimensions({inputs:[['x',[a,c]],['y',[b,d]]],target:[u,v]})
    const dx=u*d-b*v,dy=a*v-u*c,rank=det?2:a||b||c||d?1:0
    const bad=rank===0?u||v:rank===1&&(dx||dy)
    assert.equal(r.status,bad?'impossible':det?'unique':'family')
    if(!bad){
      assert.equal(r.kernel.length,2-rank)
      const read=x=>parseInt(x[0],2)/parseInt(x[1],2)
      for(const [i,vec] of [r.particular,...r.kernel].entries()){
        const [p,q]=vec.map(read)
        assert.equal(a*p+b*q+0,i?0:u);assert.equal(c*p+d*q+0,i?0:v)
        if(i)assert(p||q)
      }
      if(det){ratio(r.particular[0],dx,det);ratio(r.particular[1],dy,det)}
    }
    matrices++
  }
}
const units=['cm','m'].map(id=>({id,type:['quantity','length'],level:id}))
const m=v=>['m',v<0?'-':'+',bin(Math.abs(v)),'1'],cm=v=>['cm','+',bin(v),'1']
const spec={unit:'m',units,links:[['cm','m','1',bin(100)]],
  observations:[['a','u',0,m(1),m(1)],['b','u',1,cm(200),cm(300)],['c','u',2,m(1),m(1)],
    ['d','v',0,m(-1),m(1)],['e','v',1,m(0),m(2)]]}
const r=variations(spec)
rows(r.proof,'Rise',[['a','b']]);rows(r.proof,'Fall',[['b','c']])
rows(r.proof,'Exact',[['a','c']]);rows(r.proof,'Mixed',[['u']])
rows(r.proof,'Ambiguous',[['d','e']])
for(const [a,b,l,h] of r.ranges){
  const [lo,hi]=({ab:[1,2],bc:[-2,-1],ac:[0,0],de:[-1,3]})[a+b]
  ratio(l,lo,1);ratio(h,hi,1)
}
assert.equal(variations({...spec,links:[]}).status,'unavailable')
assert.equal(variations({...spec,links:[...spec.links,['m','cm','1','1']]}).status,'unavailable')
assert.throws(()=>variations({...spec,observations:[['a','u',1,m(2),m(1)]]}),/inversé/)
console.log(JSON.stringify({matrices,intervals:r.ranges.length,counterSteps:9}))
