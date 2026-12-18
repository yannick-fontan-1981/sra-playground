import assert from 'node:assert/strict'
import {rows} from './juge-gi03.mjs'
import {models,invent} from './mondes-gi01.mjs'
const pred=(p,...args)=>['pred',p,...args]
const A=pred('A','x'),B=pred('B','x'),both=['and',A,B]
const spec={signature:[['A',1],['B',1]],sentences:[['all','x',['not',both]]],
  query:{variable:'x',formula:both},max:2}
const p=models(spec).proof
rows(p,'EmptyClass',[[]])
assert.equal(p('Valid').length,13)
rows(models({...spec,sentences:[...spec.sentences,['some','x',both]]}).proof,'Unsat',[[]])
rows(models({...spec,query:{variable:'x',formula:A},max:1}).proof,'Witness',[[1,1,'0']])
const empty=models({signature:[['P',0]],sentences:[pred('P')],max:0})
rows(empty.proof,'Valid',[[0,1]])
assert.equal(models(spec,15).status,'interrupted')
const eq=['eq','x','y'],R=pred('R','x','y')
const forms=[
  [['all','x',['some','y',R]],(d,r)=>d.every(x=>d.some(y=>r(x,y)))],
  [['some','x',['all','y',['or',eq,R]]],(d,r)=>d.some(x=>d.every(y=>x===y||r(x,y)))],
  [['all','x',['all','y',['or',['not',R],pred('R','y','x')]]],(d,r)=>d.every(x=>d.every(y=>!r(x,y)||r(y,x)))],
  [['some','x',['all','x',pred('R','x','x')]],(d,r)=>d.length>0&&d.every(x=>r(x,x))]
]
let valuations=0,accepted=0
for(const [sentence,check] of forms){
  const {proof}=models({signature:[['R',2]],sentences:[sentence],max:2})
  const expected=[]
  for(let n=0;n<=2;n++)for(let m=0;m<2**(n*n);m++){
    valuations++
    if(check(Array.from({length:n},(_,i)=>i),(x,y)=>m>>(x+n*y)&1))expected.push([n,m])
  }
  rows(proof,'Valid',expected);accepted+=expected.length
}
assert.throws(()=>models({signature:[['A',1]],sentences:[A],max:1}),/libre/)
const zero={constant:'0'}
const op={domain:['0','1'],arity:2,variables:['x'],equations:[
  ['=',[zero,'x'],'x'],['=',['x',zero],'x'],['=',['x','x'],zero]]}
const result=invent(op)
rows(result.proof,'Solution',[[6]]);rows(result.proof,'Invented',[[6]])
rows(result.proof,'Cell',Array.from({length:16},(_,i)=>
  Array.from({length:4},(_,j)=>[i,j+1,String(i>>j&1)])).flat())
const old=invent({...op,base:[{id:'nand',arity:2,values:[...'1110']}]}).proof
rows(old,'Solution',[[6]]);rows(old,'NoNovel',[[]])
rows(invent({...op,equations:[['!=','x','x']]}).proof,'Impossible',[[]])
assert.equal(invent(op,15).status,'interrupted')
const assoc=invent({...op,variables:['x','y','z'],equations:[
  ['=',[['x','y'],'z'],['x',['y','z']]]]}).proof
const associative=[]
for(let m=0;m<16;m++){
  const f=(x,y)=>m>>(x+2*y)&1
  let ok=true
  for(const x of [0,1])for(const y of [0,1])for(const z of [0,1])
    if(f(f(x,y),z)!==f(x,f(y,z)))ok=false
  if(ok)associative.push([m])
}
rows(assoc,'Solution',associative)
console.log(JSON.stringify({valuations,accepted,emptyClassModels:p('Valid').length,
  invented:result.proof('Invented'),associative:associative.length}))
