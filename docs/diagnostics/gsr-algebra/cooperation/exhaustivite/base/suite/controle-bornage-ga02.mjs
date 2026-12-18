import assert from 'node:assert/strict'
import {heuristic,interrogation} from './bornage-ga02.mjs'
import {ratio} from './juge-ga01.mjs'
import {seq,rows} from './juge-gi03.mjs'

const states=['s','a','t'],goals=['t'],all=[['s','a',1],['a','t',1],['s','t',4],['a','s',0]]
let graphs=0
for(const h of [[2,1,0],[3,0,0],[2,0,0],[0,0,1]])for(const mask of seq(16)){
  const edges=all.filter((_,i)=>mask>>i&1)
  const {proof,best}=heuristic({states,edges,goals,h})
  const dist=(s,seen=[])=>s==='t'?0:seen.includes(s)?Infinity:
    Math.min(...edges.filter(([u])=>s===u).map(([,v,w])=>w+dist(v,[...seen,s])))
  const value=x=>h[states.indexOf(x)]
  const over=states.filter(x=>value(x)>dist(x))
  const violation=seq(edges.length).filter(i=>{const [u,v,w]=edges[i];return value(u)>w+value(v)})
  rows(proof,'Over',over.map(x=>[x]));rows(proof,'Violation',violation.map(i=>[i]))
  rows(proof,'Admissible',over.length?[]:[[]]);rows(proof,'Consistent',violation.length||h[2]>0?[]:[[]])
  rows(proof,'Unreachable',states.filter(x=>!isFinite(dist(x))).map(x=>[x]))
  for(const [x,{distance,route}] of best){
    let u=x,total=0
    for(const i of route){assert.equal(u,edges[i][0]);u=edges[i][1];total+=edges[i][2]}
    assert.equal(u,'t');assert.equal(total,dist(x));ratio(distance,total,1)
  }
  graphs++
}
const problem={states,goals,edges:all,h:[1,1,0],path:{start:'s',edges:[2]}}
const {report}=heuristic(problem)
ratio(report.cost,4,1);ratio(report.gap,2,1);ratio(report.upperGap,3,1)
assert.equal(heuristic({...problem,h:[3,0,0]}).report.upperGap,null)
assert.throws(()=>heuristic({...problem,edges:[['s','t',-1]]}))
assert.throws(()=>heuristic({...problem,path:{start:'s',edges:[1]}}))

const H=seq(9),base={hypotheses:H.map(String),arity:2}
const bits=seq(4).map(j=>H.map(i=>i>>j&1)),single=H.map(j=>H.map(i=>+(i===j)))
function check(questions,depth){
  const {root,lower,nodes}=interrogation({...base,questions})
  assert.equal(lower,4);ratio(root.depth,depth,1)
  function walk(node,members){
    assert.deepEqual(node.members,members)
    if(members.length===1)return 0
    const q=node.choices[0],branches=node.branches.find(([i])=>i===q)[1]
    assert.equal(branches.length,2)
    const d=1+Math.max(...[0,1].map(v=>walk(nodes[branches.find(([a])=>a===v)[1]],members.filter(i=>questions[q][i]===v))))
    ratio(node.depth,d,1)
    return d
  }
  assert.equal(walk(root,H),depth)
  return nodes.length
}
assert.equal(interrogation(base).lower,4)
assert.equal(interrogation({...base,arity:3}).lower,2)
assert.equal(interrogation({...base,questions:bits.slice(1)}).status,'impossible')
assert.equal(interrogation({...base,questions:bits},1).status,'interrupted')
assert.throws(()=>interrogation({...base,questions:[H]}))
console.log(JSON.stringify({graphs,bitNodes:check(bits,4),singletonNodes:check(single,8)}))
