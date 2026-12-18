import assert from 'node:assert/strict'
import {rows} from './juge-gi03.mjs'
import {diagnose,abduce,solve,extensions} from './logique-gi01.mjs'
const variables=['x','y'],lit=(i,b)=>[variables[i],b]
const clauses=[...variables.flatMap(x=>[[[x,0]],[[x,1]]]),[lit(0,0),lit(1,0)],[lit(0,1),lit(1,1)]]
const range=n=>Array.from({length:n},(_,i)=>i)
const sat=(cs,q)=>cs.every(c=>c.some(([x,b])=>(q>>variables.indexOf(x)&1)===b))
const min=ms=>ms.filter(h=>!ms.some(k=>k!==h&&(k&h)===k)).map(h=>[h])
let systems=0,learned=0,cores=0,diagnostics=0
for(let m=0;m<64;m++){
  const cs=clauses.filter((_,j)=>m>>j&1)
  const models=range(4).filter(q=>sat(cs,q))
  const p=solve({variables,clauses:cs}).proof
  rows(p,'Model',models.map(q=>[1+(q&1)+3*(1+(q>>1))]))
  const matched=h=>models.filter(q=>[0,1].every(i=>{
    const b=Math.floor(h/3**i)%3
    return !b||b-1===(q>>i&1)
  }))
  const dead=range(9).filter(h=>!matched(h).length)
  const prime=dead.filter(h=>[1,3].every(d=>{
    const b=Math.floor(h/d)%3
    return !b||matched(h-b*d).length
  }))
  rows(p,'Dead',dead.map(h=>[h]))
  rows(p,'Pruned',dead.map(h=>[h]))
  rows(p,'Minimal',prime.map(h=>[h]))
  rows(p,'Learned',prime.flatMap(h=>variables.flatMap((v,i)=>{
    const b=Math.floor(h/3**i)%3
    return b?[[h,v,2-b]]:[]
  })))
  learned+=prime.length
  const groups=cs.map((c,i)=>({id:String(i),clauses:[c]}))
  const d=diagnose({variables,groups}).proof
  const masks=range(2**cs.length),ok=h=>range(4).some(q=>sat(cs.filter((_,j)=>h>>j&1),q))
  const a=min(masks.filter(h=>!ok(h))),b=min(masks.filter(h=>ok(masks.length-1-h)))
  rows(d,'Core',a);rows(d,'Diagnostic',b)
  for(const [c] of a)for(const [k] of b)assert(d('Hit').some(([x,y])=>x===k&&y===c))
  systems++;cores+=a.length;diagnostics+=b.length
}
const forbid={variables,clauses:[clauses[4]]}
const failed=solve({...forbid,assumptions:[lit(0,1),lit(1,1)]}).proof
rows(failed,'Reject',[[8,8]])
rows(solve({...forbid,assumptions:[lit(0,1)]}).proof,'Model',[[5]])
rows(solve({variables:[],clauses:[[]]}).proof,'Unsat',[[0]])
assert.equal(solve(forbid,8).status,'interrupted')
const spec={variables:['a','b','open'],base:[[['a',0],['open',1]],[['b',0],['open',1]],[['a',0],['b',0]]],
  observations:[[['open',1]]],candidates:[['a',1],['b',1]]}
const h=abduce(spec).proof
rows(h,'Explanation',[[1],[2]])
rows(h,'Explains',[[1],[2]]) // les deux causes ensemble sont incohérentes
assert.throws(()=>abduce({...spec,candidates:[['open',1]]}),/circulaire/)
// Quatre clauses conjointement impossibles, sans clause vide ni unitaire.
const square=range(4).map(i=>[lit(0,i&1),lit(1,i>>1)])
const root=solve({variables,clauses:square}).proof
rows(root,'Minimal',[[0]]);rows(root,'Unsat',[[0]])
assert(root('Split').some(([h])=>h===0))
const size=diagnose({variables:['a','b','c','d','e'],
  observations:[[['a',0],['b',0]],[['c',0],['d',0],['e',0]]],
  groups:[...'abcde'].map(x=>({id:x,clauses:[[[x,1]]]}))}).proof
rows(size,'Core',[[3],[28]])
assert.equal(size('Diagnostic').length,6)
assert.equal(diagnose({variables,groups:[]},3).status,'interrupted')
const effects=['one','two','three']
const common=diagnose({variables:['central',...effects],base:effects.map(e=>[['central',0],[e,0]]),
  observations:effects.map(e=>[[e,1]]),groups:[{id:'ok',clauses:[[['central',1]]]}]}).proof
rows(common,'Diagnostic',[[1]])
rows(diagnose({variables:[],base:[[]],groups:[]}).proof,'Core',[[0]])
const nodes=['a','b','c'],edges=nodes.flatMap(x=>nodes.map(y=>[x,y]))
let preferred=0
for(let mask=0;mask<512;mask++){
  const attacks=edges.filter((_,j)=>mask>>j&1)
  const p=extensions(nodes,attacks).proof
  const has=(h,x)=>h>>nodes.indexOf(x)&1
  const admissible=range(8).filter(h=>attacks.every(([x,y])=>!has(h,y)||
    !has(h,x)&&attacks.some(([z,t])=>t===x&&has(h,z))))
  const wanted=admissible.filter(h=>!admissible.some(k=>h!==k&&(h&k)===h))
  rows(p,'Preferred',wanted.map(h=>[h]))
  rows(p,'Credulous',nodes.filter(x=>wanted.some(h=>has(h,x))).map(x=>[x]))
  rows(p,'Skeptical',nodes.filter(x=>wanted.every(h=>has(h,x))).map(x=>[x]))
  preferred+=wanted.length
}
rows(extensions([],[]).proof,'Preferred',[[0]])
console.log(JSON.stringify({systems,learned,cores,diagnostics,attackGraphs:512,preferred}))
