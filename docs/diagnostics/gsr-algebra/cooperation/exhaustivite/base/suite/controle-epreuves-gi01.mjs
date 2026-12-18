import assert from 'node:assert/strict'
import {rows} from './juge-gi03.mjs'
import {experiments,reduce} from './epreuves-gi01.mjs'
const variables=['x','y','z','w']
const input=variables.map(variable=>({op:'input',id:variable,variable}))
const binary=(op,id,left,right)=>({op,id,left,right})
const neg=(id,child)=>({op:'not',id,child})
const system={gates:[...input,binary('and','both','w','z'),binary('or','one','z','w'),neg('none','one'),
  binary('or','equal','both','none'),binary('and','out','x','equal')],output:'out'}
const reference={gates:[...input,binary('or','out','x','y')],output:'out'}
const spec={variables,initial:['x','z','w'],system,reference,permutation:['y','x','z','w']}
const p=reduce(spec).proof
rows(p,'Reproduced',[[13]]);rows(p,'Minimal',[[1]])
for(const k of [5,9,12])assert(!p('Failure').some(([i])=>i===k))
rows(reduce({...spec,reference:system}).proof,'Minimal',[])
assert.equal(reduce(spec,15).status,'interrupted')
let reductions=0
for(let m=0;m<16;m++){
  const initial=variables.filter((_,i)=>m>>i&1)
  const r=reduce({...spec,initial}).proof
  const fail=k=>(k&3)===1||(k&3)===2
  const defect=k=>fail(k)&&((k>>2)===0||(k>>2)===3)
  const faults=Array.from({length:16},(_,i)=>i).filter(k=>defect(m)&&defect(k)&&(k&m)===k)
  const expected=faults.filter(k=>!faults.some(h=>h!==k&&(k&h)===h))
  rows(r,'Minimal',expected.map(k=>[k]))
  reductions+=expected.length
}
const states=['a','b','c','d'],actions=['move','read']
const transition=[['a','move',0,'c'],['b','move',0,'d'],['c','read',1,'a'],['d','read',0,'b']]
const setup={states,actions,left:'a',right:'b',horizon:3,moves:transition,past:[[['move',0]]]}
const s=experiments(setup).proof
assert.equal(s('Offer').length,1)
rows(s,'Prediction',[[s('Offer')[0][0],'a',1,'a','move',0,'c'],[s('Offer')[0][0],'a',2,'c','read',1,'a'],
  [s('Offer')[0][0],'b',1,'b','move',0,'d'],[s('Offer')[0][0],'b',2,'d','read',0,'b']])
rows(experiments({...setup,moves:[...transition,['a','move',1,'a']]}).proof,'None',[[]])
rows(experiments({...setup,moves:[...transition,['d','read',1,'b']]}).proof,'Offer',[])
rows(experiments({...setup,past:[[['move',0],['read',1]]]}).proof,'Rejected',[['b',0]])
assert.equal(experiments(setup,5).status,'interrupted')
// Comparer aux ensembles de traces complets, branche par branche.
let offers=0
for(let mask=0;mask<256;mask++){
  const moves=[...transition,...states.flatMap((x,i)=>actions.flatMap((a,j)=>
    mask>>(2*i+j)&1?[[x,a,i%2,states[(i+1)%4]]]:[]))]
  const r=experiments({...setup,moves,past:[]}).proof
  function outputs(x,word){
    let paths=[[x,'']]
    for(const a of word){
      const next=[]
      for(const [u,prefix] of paths){
        const arcs=moves.filter(([s,b])=>s===u&&b===a)
        if(!arcs.length)return null
        for(const [,,o,v] of arcs)next.push([v,prefix+o])
      }
      paths=next
    }
    return paths.map(t=>t[1])
  }
  const expected=[]
  for(let n=1;n<=3;n++)for(let i=0;i<2**n;i++){
    const w=Array.from({length:n},(_,j)=>actions[i>>j&1])
    const a=outputs('a',w),b=outputs('b',w)
    if(!a||!b||a.some(o=>b.includes(o)))continue
    const prefix=w.slice(0,-1)
    if(outputs('a',prefix).some(o=>outputs('b',prefix).includes(o)))expected.push([2**n-2+i])
  }
  rows(r,'Offer',expected)
  offers+=expected.length
}
console.log(JSON.stringify({reductions,nonMonotone:p('Minimal'),systems:256,offers}))
