import assert from 'node:assert/strict'
import {method,inert} from './methodes-ga03.mjs'
import {seq,rows} from './juge-gi03.mjs'

const variables=['p','q'],p=['p',1],q=['q',1]
const queries=[{id:'p or not p',goal:[[p,['p',0]]]},{id:'q or not q',goal:[[q,['q',0]]]},
  {id:'p',goal:[[p]]},{id:'ex falso',base:[[]],goal:[[]]},{id:'p implies q',base:[[p]],goal:[[q]]}]
const spec={variables,queries,closed:true}
const entails=({base=[],goal})=>seq(4).every(i=>{
  const truth=f=>f.every(c=>c.some(([x,b])=>(i>>variables.indexOf(x)&1)===b))
  return !truth(base)||truth(goal)
})
for(const mask of seq(32)){
  const answers=queries.filter((_,i)=>mask>>i&1).map(r=>r.id)
  const {proof}=method({...spec,answers})
  const wrong=queries.filter(r=>answers.includes(r.id)&&!entails(r)).map(r=>[r.id])
  const lost=queries.filter(r=>!answers.includes(r.id)&&entails(r)).map(r=>[r.id])
  rows(proof,'Sound',wrong.length?[]:[[]]);rows(proof,'Complete',lost.length?[]:[[]])
  rows(proof,'Unsound',wrong);rows(proof,'Omitted',lost)
}
const open=method({...spec,answers:[],closed:false}).proof
for(const name of ['Sound','Complete','Omitted'])rows(open,name,[])
assert.equal(method({...spec,answers:[]},1).status,'unknown')

const x={variable:'x'},y={variable:'y'},F=a=>['F',a],t='T'
const instance={axioms:[t],premises:[F(x)],conclusion:x}
for(const name of ['Admissible','Vacuous','NotDerivable'])rows(inert(instance).proof,name,[[]])
const pair=(x,y)=>['Pair',x,y]
const terms=[x,y,t,F(x),F(t),pair(x,x),pair(x,y)]
const samples=[t,F(t),pair(t,F(t)),{variable:'z'}]
let rules=0
for(const ax of [[t],[t,F(t),pair(t,F(t))]])for(const premise of terms)for(const conclusion of terms){
  const code=JSON.stringify,axioms=ax.map(v=>code(v)),enabled=[]
  for(const a of samples)for(const b of samples){
    const apply=v=>v===x?a:v===y?b:Array.isArray(v)?v.map(apply):v
    if(axioms.includes(code(apply(premise))))enabled.push(code(apply(conclusion)))
  }
  const {proof}=inert({axioms:ax,premises:[premise],conclusion})
  rows(proof,'Vacuous',enabled.length?[]:[[]])
  rows(proof,'Admissible',enabled.every(v=>axioms.includes(v))?[[]]:[])
  rows(proof,'Derivable',[...axioms,code(premise)].includes(code(conclusion))?[[]]:[])
  rules++
}
rows(inert({axioms:[t],premises:[],conclusion:t}).proof,'Derivable',[[]])
rows(inert({axioms:[t],premises:[x,F(x)],conclusion:y}).proof,'Vacuous',[[]])
assert.equal(inert(instance,1).status,'unknown')
assert.throws(()=>inert({...instance,axioms:[x]}))
console.log(JSON.stringify({methods:32,rules}))
