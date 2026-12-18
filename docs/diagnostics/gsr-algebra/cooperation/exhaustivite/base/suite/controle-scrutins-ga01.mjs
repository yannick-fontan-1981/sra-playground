import assert from 'node:assert/strict'
import {judgment,cascade} from './scrutins-ga01.mjs'
import {seq,rows} from './juge-gi03.mjs'
import {ratio,bin} from './juge-ga01.mjs'

const variables=['p','q','r'],clauses=[[['r',0],['p',1]],[['r',0],['q',1]],[['p',0],['q',0],['r',1]]]
const legal=[[0,0,0],[1,0,0],[0,1,0],[1,1,1]]
const vote=(ballots,priority,budget)=>judgment({variables,clauses,ballots,priority},budget)
let conflicts=0
for(const k of seq(64))for(const priority of [['p','q'],['r']]){
  const ballots=seq(3).map(i=>legal[k>>(2*i)&3])
  const want=seq(3).map(i=>+(ballots.reduce((s,r)=>s+r[i],0)>=2))
  const {proof,choice}=vote(ballots,priority)
  rows(proof,'Major',variables.map((x,i)=>[x,want[i]]))
  const cost=v=>v.reduce((s,x,i)=>s+(x===want[i]?0:priority.includes(variables[i])?4:1),0)
  const low=Math.min(...legal.map(cost))
  if(low)conflicts++
  rows(proof,'Incoherent',low?[[]]:[])
  rows(choice,'Chosen',legal.filter(v=>cost(v)===low).map(([a,b,c])=>[a+2*b+4*c]))
}
const example=legal.slice(1)
rows(vote(example,['r']).choice,'Chosen',[[1],[2]])
rows(vote(example,['p','q']).choice,'Chosen',[[7]])
assert.equal(vote([[1,1,0]],[]).status,'invalid')
assert.equal(vote(example,[],2).status,'interrupted')
assert.equal(vote([legal[0],legal[3]],[]).choice('Chosen').length,4)

const spec={states:['A','B'],signals:['a','b'],weights:[['11','1'],['1','11']],tie:'A'}
const run=(a,b,observations)=>cascade({...spec,prior:[bin(a),bin(b)],observations})
let histories=0
for(const [a,b] of [[9,1],[1,9],[1,1],[0,1],[1,3]])for(const k of seq(4)){
  const obs=seq(2).map(i=>spec.states[k>>i&1])
  const r=run(a,b,obs)
  let x=a,y=b,ok=true
  for(const [i,z] of obs.entries()){
    const {proof,posterior}=r.trace[i]
    const policy=[3*x>=y?'A':'B',x>=3*y?'A':'B']
    rows(proof,'Cascade',policy[0]===policy[1]?[[policy[0]]]:[])
    const m=+(policy[0]===z),n=+(policy[1]===z)
    x*=3*m+n;y*=m+3*n
    if(!(x+y)){ok=false;assert.equal(posterior.length,0);break}
    for(const [s,p,d] of posterior)ratio([p,d],s==='A'?x:y,x+y)
  }
  assert.equal(r.status,ok?'complete':'impossible')
  histories++
}
const zero=cascade({...spec,signals:['a','b','off'],weights:[['11','1','0'],['1','11','0']],
  prior:['1','1001'],observations:['B']})
rows(zero.trace[0].proof,'Cascade',[['B']])
console.log(JSON.stringify({votes:128,conflicts,histories}))
