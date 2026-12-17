// Alternatives au point fixe et contrôles des dérivations relationnelles.
import assert from 'node:assert/strict'
import {atom,eq,and,not,implies,all,some,least,model} from './noyau.mjs'
const range=n=>Array.from({length:n},(_,i)=>i)
const D=range(2)
const rows=mask=>D.flatMap(x=>D.filter(y=>mask&(1<<(2*x+y))).map(y=>[x,y]))
const rel=mask=>({arity:2,rows:rows(mask)})
const unary=mask=>({arity:1,rows:D.filter(x=>mask&(1<<x)).map(x=>[x])})
const P=atom('P','x'),Q=atom('Q','x')
const M=atom('R','x','y'),N=atom('R','z','y')
const isInj=all('x',all('z',all('y',implies(and(M,N),eq('x','z')))))
const noCommon=and(and(some('x',P),some('x',Q)),not(some('x',and(P,Q))))
const yesOnly=and(P,not(Q)), noOnly=and(Q,not(P))
const both=and(P,Q), neither=and(not(P),not(Q))
const supports=all('x',implies(P,Q))
const equal=and(supports,all('x',implies(Q,P)))
let simple=0,images=0
for (const a of range(4)) for(const b of range(4)) {
  const check=model(D,{P:unary(a),Q:unary(b)})
  assert.equal(check(noCommon),!!a && !!b && !(a&b))
  assert.equal(check(equal),a===b)
  assert.equal(check(some('x',and(P,not(Q)))),!!(a&~b))
  assert.equal(check(supports),(a&b)===a)
  for (const x of D) {
    const env=new Map([['x',x]])
    const verdict=[neither,yesOnly,noOnly,both].map(f=>check(f,env))
    assert.equal(verdict.filter(Boolean).length,1)
    assert.equal(verdict.indexOf(true),((a>>x)&1)+2*((b>>x)&1))
    simple++
  }
}
const forward=some('x',and(P,M))
const prior=some('y',and(M,atom('P','y')))
for (const m of range(16)) for(const a of range(4)) {
  const check=model(D,{P:unary(a),R:rel(m)})
  const r=rows(m)
  assert.equal(check(isInj),new Set(r.map(([,y])=>y)).size===r.length)
  for(const v of D) {
    assert.equal(check(forward,new Map([['y',v]])),r.some(([x,y])=>y===v && (a&(1<<x))))
    assert.equal(check(prior,new Map([['x',v]])),r.some(([x,y])=>x===v && (a&(1<<y))))
    images++
  }
}
// Compatibilité d'une fonction à trois points avec le quotient {0,1} / {2}.
const set=range(3)
const same=(x,y)=>Number(x===2)===Number(y===2)
const classes=set.flatMap(x=>set.filter(y=>same(x,y)).map(y=>[x,y]))
const condition=all('x',all('y',all('u',all('v',implies(
  and(atom('C','x','y'),and(atom('F','x','u'),atom('F','y','v'))),atom('C','u','v'))))))
let quotient=0
for (const i of set) for(const j of set) for(const k of set) {
  const check=model(set,{C:{arity:2,rows:classes},F:{arity:2,rows:[[0,i],[1,j],[2,k]]}})
  assert.equal(check(condition),same(i,j))
  quotient++
}
// Explorer toutes les fonctions de P({0,1}) dans lui-même, puis ne conserver
// que les monotones. Recalculer μ par intersection de TOUS les préfixés.
const masks=range(4)
const subset=(a,b)=>(a&b)===a
const encode=s=>[...s].reduce((a,v)=>a|(1<<v),0)
const decode=m=>D.filter(v=>m&(1<<v))
let monotone=0
for(const code of range(256)) {
  const op=m=> (code>>(2*m))&3
  if(!masks.every(a=>masks.every(b=>!subset(a,b)||subset(op(a),op(b))))) continue
  const prefixed=masks.filter(m=>subset(op(m),m))
  const byEnumeration=prefixed.reduce((a,b)=>a&b,3)
  const byIteration=encode(least(D,S=>decode(op(encode(S)))))
  assert.equal(byIteration,byEnumeration)
  assert.equal(op(byIteration),byIteration)
  const dual=m=>3^op(3^m)
  const greatest=3^encode(least(D,S=>decode(dual(encode(S)))))
  assert.equal(greatest,masks.filter(m=>subset(m,op(m))).reduce((a,b)=>a|b,0))
  monotone++
}
assert.equal(monotone,36)
export const checks={simple,images,quotient,monotone}
if (process.argv.includes('--bilan')) console.log(checks)
