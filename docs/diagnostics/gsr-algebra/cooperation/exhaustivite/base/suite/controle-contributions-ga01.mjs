import assert from 'node:assert/strict'
import {seq,rows,event,history} from './juge-gi03.mjs'
import {ratio} from './juge-ga01.mjs'
import {contributions} from './contributions-ga01.mjs'

const a=['A',1],b=['B',2],criteria=[['win',3],['safe',1]]
const run=(id,Method,extra={},seed='s')=>event(id,{Run:[['start','world',seed,8]],Method,...extra})
const test=events=>contributions(history(events),seq(7),criteria)
const criterion=n=>[['win',n>>1],['safe',n&1]]
for(const i of seq(4))for(const j of seq(4)){
  const r=test([run('x',[],{Criterion:criterion(i),Compare:[['y']]}),run('y',[],{Criterion:criterion(j)})])
  const k=(i>>1)-(j>>1),l=(i&1)-(j&1)
  assert.equal(r.parts.length,2)
  for(const [,,key,v] of r.parts)ratio(v,key==='win'?3*k:l,1)
  ratio(r.totals[0][2],3*k+l,1)
}
const first=run('x',[],{Criterion:criterion(1),Compare:[['y'],['z'],['u']]})
const incomplete=test([first,run('y',[],{Criterion:[['win',1]]}),
  run('z',[],{Run:[['start','world','s',7]]}),run('u',[],{Run:[['other','world','s',8]]})])
rows(incomplete.proof,'Missing',[['x','y','safe']])
rows(incomplete.proof,'Unavailable',[['x','z'],['x','u']])
assert.deepEqual(incomplete.totals,[])
assert.throws(()=>test([run('x',[],{Score:[[9,1]]})]),/échelle/)
assert.throws(()=>test([run('x',[],{Run:[['start','world','s',1]],Score:[[2,1]]})]),/budget/)
const arms=(seed,scores,decision=1,have=true)=>[[a,b],[b],[a],[]].map((ms,i)=>
  run(seed+i,ms,{Score:[[1,scores[i]]],Decision:[[i?0:decision]],
    ...(!i?{Call:[['A',1,3]],Need:[['A','ready']],Have:have?[['ready']]:[]}:{} )},seed))
let squares=0
for(const mask of seq(16)){
  const scores=seq(4).map(i=>mask>>i&1),[f,x,y,z]=scores
  const {base,proof}=test(arms('s',scores))
  const v=f+z-x-y
  const expected=[['A','B','s1','s2'],['B','A','s2','s1']]
  rows(proof,'Hidden',f===x&&f===y&&v?expected.map(([a,b,j,k])=>
    [a,b,'levels','s0',j,k,'s3',Math.sign(v),Math.abs(v)]):[])
  rows(proof,'Useful',f>x?[['s0','s1','A','levels',1]]:[])
  assert.equal(base('Interaction').length,4)
  squares++
}
const or=[1,1,1,0],and=[1,0,0,0]
const check=test([...arms('s',or),...arms('t',or),...arms('u',and)]).proof
for(const [k,v] of [['Reproduced',-1],['Mixed',1]]){
  const expected=[]
  for(const [m,n] of [[a,b],[b,a]])for(const i of ['s0','t0'])
    expected.push([...m,...n,'levels',...(v===1?['u0',i]:[i,i==='s0'?'t0':'s0',v])])
  rows(check,k,expected)
}
const inert=test(arms('x',and,0)).proof
rows(inert,'Unchanged',[['x0','x1','A']]);rows(inert,'Useful',[])
const blocked=test(arms('x',and,1,false)).proof
rows(blocked,'Blocked',[['x0','A','ready']]);rows(blocked,'Test',[]);rows(blocked,'Cross',[])
console.log(JSON.stringify({comparisons:16,squares,repeatedSeeds:3}))
