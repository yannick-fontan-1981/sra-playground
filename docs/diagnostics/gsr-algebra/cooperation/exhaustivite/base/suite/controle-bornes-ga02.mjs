import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {outward,one,zero} from './rationnels-ga02.mjs'
import {interval,budget,unitCost} from './bornes-ga02.mjs'
import {inspect,shortage} from './conservation-ga02.mjs'

const stats={roundings:0,intervals:0,unsafe:0,budgets:0,graphs:0}
const word=n=>n.toString(2)
const q=(n,d=1)=>[word(n),word(d)]
const number=s=>s.startsWith('-')?-BigInt('0b'+s.slice(1)):BigInt('0b'+s)
function check(pair,n,d=1){
  const [a,b]=pair.map(number)
  assert(b>0n)
  assert.equal(a*BigInt(d),b*BigInt(n))
}
function rounded(a,b,k){
  const pair=outward(q(a,b),word(k))
  const n=BigInt(a)*BigInt(k), d=BigInt(b)
  check(pair[0],n/d-(n%d<0n?1n:0n),k)
  check(pair[1],n/d+(n%d>0n?1n:0n),k)
  stats.roundings++
  return pair
}
for(let a=-7;a<=7;a++)for(let b=1;b<=5;b++)for(const k of [1,2,3,10])rounded(a,b,k)
rounded(-(2n**65n+1n),7,1)
const thirds=rounded(1,3,100)
const thrice=interval(thirds,'*',[q(3),q(3)]).bounds
check(thrice[0],99,100)
check(thrice[1],102,100)
const choices=[[-3,-1],[-1,2],[0,0],[1,1],[1,3]]
for(const a of choices)for(const b of choices)for(const op of '+-*/'){
  const r=interval(a.map(x=>q(x,2)),op,b.map(x=>q(x,3)))
  if(op==='/'&&b[0]<=0&&b[1]>=0){
    assert.equal(r.status,'zero-in-divisor')
    stats.unsafe++
    continue
  }
  // Juge sur une grille intérieure et les extrémités. Petits entiers exacts.
  const ds=x=>range(2*(x[1]-x[0])+1).map(i=>2*x[0]+i)
  const values=ds(a).flatMap(x=>ds(b).map(y=>{
    if(op==='+')return [6*x+4*y,24]
    if(op==='-')return [6*x-4*y,24]
    if(op==='*')return [x*y,24]
    return [Math.sign(y)*6*x,4*Math.abs(y)]
  })).sort(([n,d],[m,f])=>n*f-m*d)
  check(r.bounds[0],...values[0])
  check(r.bounds[1],...values.at(-1))
  stats.intervals++
}
const price=unitCost([[q(6),word(4)],[q(9),word(6)]])
assert.equal(price.status,'unique')
check(price.bounds[0],3,2)
assert.equal(unitCost([[q(6),word(4)],[q(10),word(6)]]).status,'inconsistent')
assert.throws(()=>unitCost([[one,'0']]),/fraction/)
assert.throws(()=>outward(one,'0'),/grille/)
assert.throws(()=>interval([one,zero],'+',[one,one]),/inversées/)
assert.throws(()=>interval([['0','0'],zero],'+',[one,one]),/fraction/)

const risks=Array(3).fill(q(1,10))
check(budget('conditional',risks).bounds[3],729,1000)
check(budget('marginal',risks).bounds[3],7,10)
const e=budget('error',[[q(2),q(1,20)]],{initial:q(1,10),margin:q(1,5)})
check(e.bounds[1],1,4)
assert.deepEqual(e.proof('Certified'),[[0]])
assert.throws(()=>budget('conditional',[q(11,10)]),/domaine/)
assert.throws(()=>budget('error',[[q(-1),zero]]),/domaine/)
assert.throws(()=>budget('unknown',[]),/inconnue/)
for(const [a,b] of range(9).map(i=>[i%3,Math.floor(i/3)])){
  const steps=[q(a,2),q(b,2)]
  for(const mode of ['conditional','marginal']){
    const {bounds}=budget(mode,steps)
    check(bounds[0],1)
    check(bounds[1],2-a,2)
    check(bounds[2],mode==='conditional'?(2-a)*(2-b):2*Math.max(0,2-a-b),4)
    stats.budgets++
  }
  const {bounds,proof}=budget('error',[[q(a),q(b)],[q(b),q(a)]],{initial:one,margin:q(2)})
  const expected=[1,a+b,b*(a+b)+a]
  expected.forEach((v,i)=>check(bounds[i],v))
  assert.deepEqual(proof('Certified').map(([i])=>i).sort(),range(3).filter(i=>expected[i]<2))
  stats.budgets++
}

const states=['a','b','c'],agents=['x','y']
const rows=[[0,10],[1,1],[5,5]], totals=[10,2,10]
const input={states,agents,start:'a',closed:states,unit:'u',limits:[q(3,10),one],need:q(11,10),
  values:states.flatMap((s,i)=>agents.map((x,j)=>[s,x,q(rows[i][j],10)]))}
const arcs=states.flatMap(s=>states.filter(t=>s!==t).map(t=>[s,t]))
for(const mask of range(64)){
  const edges=arcs.filter((_,i)=>mask&(1<<i))
  const {proof,totals:actual}=inspect({...input,edges})
  const seen=new Set(['a'])
  for(const s of seen)for(const [a,b] of edges)if(a===s)seen.add(b)
  const sum=s=>totals[states.indexOf(s)]
  assert.equal(actual.length,seen.size)
  for(const [s,v] of actual)check(v,sum(s),10)
  const reachable=edges.filter(([s])=>seen.has(s))
  const up=reachable.every(([s,t])=>sum(s)<=sum(t))
  const down=reachable.every(([s,t])=>sum(s)>=sum(t))
  for(const [key,want] of Object.entries({Conserved:up&&down,Nonincreasing:down,Nondecreasing:up,
    Bounded:!seen.has('b'),Impossible:down}))
    assert.equal(!!proof(key).length,want,key)
  for(const s of states){
    assert.equal(proof('Agreement').flat().includes(s),seen.has(s)&&s!=='a')
    assert.equal(proof('Average').flat().includes(s),seen.has(s)&&s==='c')
  }
  stats.graphs++
}
const path={...input,edges:[['a','b'],['b','c']]}
for(const partial of [{...path,values:path.values.slice(1)},{...path,closed:['a']}]){
  const {plan,proof}=inspect(partial)
  assert(plan('Incomplete').length)
  for(const key of ['Conserved','Bounded','Impossible','Nondecreasing','Nonincreasing'])
    assert(!proof(key).length)
}
assert.throws(()=>inspect({...path,limits:[one,zero]}),/inversées/)
assert.throws(()=>inspect({...path,unit:null}),/incomplète/)
const spec={unit:'u',actions:['use','move'],initial:q(4),need:q(5),
  effects:[['use',q(2),one],['move',one,one]],closed:true}
assert(shortage(spec)('Impossible').length)
for(const other of [{closed:false},{need:q(4)},{effects:spec.effects.slice(1)},
  {effects:[['use',zero,one],['move',one,one]]}])
  assert(!shortage({...spec,...other})('Impossible').length)
assert.throws(()=>shortage({...spec,initial:q(-1)}),/négatif/)
console.log(JSON.stringify({...stats,stockChecks:6}))
