import assert from 'node:assert/strict'
import {transfer,guarantees} from './plans-ga03.mjs'
import {exchange} from './echange-ga03.mjs'
import {seq,rows} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'

const unit={id:'1',delta:[-1,1]},pair={id:'2',min:2,delta:[-2,2]}
const options=[unit,pair,{...unit,id:'u',max:1},{id:'bad',delta:[-2,2]},
  {id:'loss',delta:[-1,0]},{id:'reverse',delta:[1,-1]}]
for(const mask of seq(64)){
  const moves=options.filter((_,i)=>mask>>i&1)
  const {proof}=transfer({weights:[1,1],moves})
  // Pour ces entrées les gardes se stabilisent dès 2.
  const ok=[1,2,3].every(n=>moves.some(({min=1,max=Infinity,delta:[a,b]})=>
    min<=n&&n<=max&&n+a>=0&&a<0&&b===-a))
  rows(proof,'Universal',ok?[[]]:[])
}
rows(transfer({weights:[3,2,1],moves:[{id:'a',delta:[-1,1,1]}]}).proof,'Universal',[[]])
const gap=transfer({weights:[1,1],moves:[{...unit,max:1000000},{...pair,min:1000002}]})
const [[pos]]=gap.proof('Gap');ratio(gap.points[pos],1000001,1)
assert.throws(()=>transfer({weights:[1,1],moves:[{...unit,min:3,max:2}]}))
const atoms=['p','q'],goals=atoms
let contracts=0
for(const mask of seq(16))for(const bits of seq(4)){
  const base=atoms.filter((_,i)=>bits>>i&1)
  const rules=seq(4).filter(i=>mask>>i&1).map(i=>({head:atoms[i%2],body:[atoms[1-i%2]],delay:i>>1}))
  const z=guarantees({atoms,goals,rules,base})
  // Tous les modèles (présent,suivant) des règles, sans calcul de point fixe.
  let possible=seq(4).filter(j=>(j&bits)===bits),ok=true
  for(let t=0;t<=4;t++){
    const next=new Set()
    for(const j of possible)for(const k of seq(4)){
      const holds=(s,x)=>s>>atoms.indexOf(x)&1
      if(rules.every(r=>!holds(j,r.body[0])||holds(r.delay?k:j,r.head))){
        if(j!==3)ok=false
        next.add(k)
      }
    }
    possible=[...next]
  }
  assert.equal(z.status,ok?'proved':'refuted');contracts++
}
assert.equal(guarantees({atoms,goals,base:atoms,rules:[]},1).status,'interrupted')
let intervals=0
for(const width of seq(4))for(const mask of seq(1<<(width+1)))for(const domain of ['integer','real']){
  const points=seq(width+1)
  const applications=[['y','f','x'],...points.map(j=>['a'+j,'f',j])]
  const apart=points.filter(j=>mask>>j&1).map(j=>['y','a'+j])
  const z=exchange({domain,width,applications,apart})
  const expected=points.filter(i=>!(mask>>i&1)).map(i=>[i])
  if(width&&domain==='real')expected.push(['fresh'])
  rows(z.proof,'Feasible',expected)
  rows(z.proof,'Incompatible',expected.length?[]:[[]])
  if(domain==='real'&&width)ratio(z.representatives.find(([i])=>i==='fresh')[1],1,2)
  intervals++
}
const problem={domain:'integer',width:1,applications:[['x','f','x'],['y','f',0],['z','g',1]],
  same:[['x','z']],apart:[['z','y']]}
rows(exchange(problem).proof,'Feasible',[[1]])
assert.equal(exchange(problem,1).status,'interrupted')
console.log(JSON.stringify({plans:64,contracts,intervals}))
