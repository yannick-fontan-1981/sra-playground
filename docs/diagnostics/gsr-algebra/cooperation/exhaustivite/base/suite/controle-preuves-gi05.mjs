import assert from 'node:assert/strict'
import {seq,rows,event,history} from './juge-gi03.mjs'
import {derive,revise} from './preuves-gi05.mjs'

const facts=['a','b','c']
const set=m=>facts.filter((x,i)=>m>>i&1)
let systems=0
for(let code=0;code<512;code++){
  const masks=seq(3).map(i=>code>>(3*i)&7)
  // Chaque conjonction non vide est une règle. Zéro code l'absence de règle.
  const rules=facts.flatMap((x,i)=>masks[i]?[[x,x,set(masks[i])]]:[])
  for(let seed=0;seed<8;seed++){
    const sols=seq(8).filter(v=>masks.every((m,i)=>
      Boolean(v>>i&1)===Boolean((seed>>i&1)||m&&(v&m)===m)))
    const low=Math.min(...sols),high=Math.max(...sols)
    const p=derive({facts,rules},{Train:set(seed).map(x=>[x,x]),Support:set(seed).map(x=>[x,x])})
    rows(p,'True',set(low).map(x=>[x]))
    rows(p,'Unfounded',set(high&~low).map(x=>[x]))
    // Chemins simples des dépendances dans les deux sous-graphes productifs.
    const leaves=[],cycles=[]
    function paths(start,x,mask,seen=[]){
      const m=masks[facts.indexOf(x)]
      if(!m||(mask&m)!==m)return
      for(const y of set(m)){
        if(y===start&&mask===high&&!set(low).includes(start))cycles.push(start)
        if(seen.includes(y))continue
        if(mask===low&&set(seed).includes(y))leaves.push([start,y])
        paths(start,y,mask,[...seen,y])
      }
    }
    for(const x of set(high))paths(x,x,high,[x])
    for(const x of set(low)){
      if(set(seed).includes(x))leaves.push([x,x])
      paths(x,x,low,[x])
    }
    rows(p,'Circular',[...new Set(cycles)].map(x=>[x]))
    rows(p,'Leaf',[...new Set(leaves.map(x=>x.join('')))].map(s=>[...s]))
    systems++
  }
}

const theory={facts:[...facts,'left','right','final'],rules:[
  ['joint','left',['a','b']],['solo','right',['c']],['one','final',['left']],['two','final',['right']],
  ['feedback','left',['final','a']]],compare:[['left','right']]}
const records=facts.map(x=>event(x,{},{artifact:{raw:true,game:'u',family:'v',uses:[],claims:[x]}}))
const view=history(records)
for(let m=0;m<8;m++){
  const p=revise(view,{withdraw:set(7^m)},theory)
  const l=(m&3)===3||Boolean(m&1&&m&4),r=!!(m&4)
  assert.equal(p('True').some(([x])=>x==='final'),l||r)
  rows(p,'Decisive',l===r?[]:l?[['left','right']]:[['right','left']])
}
const p=revise(view,{withdraw:['c']},theory)
rows(p,'ExtraLeaf',[['left','right','a'],['left','right','b']])
rows(p,'ExtraBlock',[['right','left','solo','c']])
rows(p,'ExtraRule',['joint','feedback','one'].map(r=>['left','right',r]))
const args={facts,rules:[],arguments:[['a','can','yes'],['b','can','no'],['c','can','yes']],
  higher:[['b','a']]}
rows(revise(view,{withdraw:['b','c']},args),'Verdict',[['can','yes']])
rows(revise(view,{withdraw:['c']},args),'Verdict',[['can','no']])
rows(revise(view,{},args),'Conflict',[['can']])
rows(revise(view,{},{...args,higher:[['a','b'],['b','a']]}),'Invalid',[[]])
rows(derive({facts,rules:[['axiom','a',[]]]},{Train:[],Support:[]}),'True',[['a']])
console.log(JSON.stringify({systems,retractions:8,priorities:4}))
