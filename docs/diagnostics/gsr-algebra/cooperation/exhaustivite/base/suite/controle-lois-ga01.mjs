import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {ratio,bin} from './juge-ga01.mjs'
import {selection,bayes,repetitions} from './lois-ga01.mjs'

let updates=0
for(const a of seq(3))for(const b of seq(4)){
  const r=bayes([['A','10',bin(a),bin(2-a)],['B','1',bin(b),bin(3-b)]])
  const d=3*a+b
  if(d){
    ratio(r.posterior[0].slice(1),3*a,d)
    ratio(r.posterior[1].slice(1),b,d)
  }else {rows(r.proof,'Impossible',[[]]);assert.equal(r.posterior.length,0)}
  updates++
}
rows(bayes([['a','0','1','0']]).proof,'Empty',[[]])
assert.throws(()=>bayes([['a','1','0','0']]))
const bits=i=>[String(i&1),String(i>>1&1)]
let dependent=0
for(const m of seq(81)){
  const w=seq(4).map(i=>Math.floor(m/3**i)%3),t=w.reduce((x,y)=>x+y)
  const r=selection({rows:w.map((v,i)=>[bits(i),bin(v),i!==0]),query:bits(1)})
  const dep=w[0]*w[3]!==w[1]*w[2]
  rows(r.before.proof,'Dependent',dep?[[]]:[])
  if(t)ratio(r.before.actual[0],w[1],t)
  if(t&&!dep)ratio(r.before.predicted[0],w[1],t)
  else assert.deepEqual(r.before.predicted,[])
  if(t>w[0])ratio(r.after.actual[0],w[1],t-w[0])
  else rows(r.after.proof,'Empty',[[]])
  dependent+=+dep
}
const collider=selection({rows:seq(4).map(i=>[bits(i),'1',i!==0]),query:bits(2)})
rows(collider.proof,'Induced',[[]])
ratio(collider.before.actual[0],1,4);ratio(collider.after.actual[0],1,3)
const learned=selection({rows:seq(4).map(i=>[bits(i),'1',i!==0&&bits(i)[0]==='0']),query:bits(2)})
ratio(learned.after.actual[0],1,1)
const repeated=selection({rows:[[['a'],'1',true],[['b'],'1',true],[['a'],'1',true]],query:['a']})
ratio(repeated.before.predicted[0],2,3)
const parity=seq(4).map(i=>[...bits(i),String((i&1)^(i>>1))])
for(const skip of seq(3)){
  const pair=selection({rows:parity.map(x=>[x.filter((_,j)=>j!==skip),'1',true]),query:['1','1']})
  rows(pair.before.proof,'Independent',[[]])
}
const joint=selection({rows:parity.map(x=>[x,'1',true]),query:['1','1','1']})
rows(joint.before.proof,'Dependent',[[]]);ratio(joint.before.actual[0],0,1)
assert.deepEqual(joint.before.predicted,[])
const spec={signals:['0','1'],models:[['a','1',['1','0']],['b','1',['0','1']]],horizon:2}
assert.equal(repetitions(spec,3).status,'interrupted')
rows(repetitions({...spec,horizon:1}).proof,'Equivalent',[[]])
let words=0
for(const [u,v,x,y] of [[1,0,0,1],[1,1,2,2],[2,1,1,1]]){
  const r=repetitions({...spec,models:[['a','1',[bin(u),bin(v)]],['b','1',[bin(x),bin(y)]]]})
  rows(r.proof,'Distinct',u*y!==v*x?[[]]:[])
  for(const [h,l,f,d] of r.masses){
    const [a,b]=r.words.Digit.filter(([i])=>i===h).map(([,,s])=>+s)
    const p=[u,v],q=[x,y],m=u+v,n=x+y
    ratio([l,d],p[a]*p[b]*n*n+q[a]*q[b]*m*m,2*m*m*n*n)
    ratio([f,d],(p[a]*n+q[a]*m)*(p[b]*n+q[b]*m),4*m*m*n*n)
    words++
  }
}
console.log(JSON.stringify({updates,tables:81,dependent,words,parityPairs:3}))
