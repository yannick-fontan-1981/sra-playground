import assert from 'node:assert/strict'
import {reify} from './citation-gi07.mjs'
import {forget} from './citations.mjs'
const x={variable:'x'},y={variable:'y'},P=(...args)=>['P',...args],f=t=>['f',t]
const ground=['a','b',f('a'),f('b')]
function match(t,u,env){
  if(typeof t==='string')return t===u
  if(Array.isArray(t))return Array.isArray(u)&&t[0]===u[0]&&t.length===u.length&&
    t.slice(1).every((child,i)=>match(child,u[i+1],env))
  const key=t.variable
  if(!env.has(key))env.set(key,u)
  return JSON.stringify(env.get(key))===JSON.stringify(u)
}
function apply(t,env){
  if(typeof t==='string')return t
  if(Array.isArray(t))return [t[0],...t.slice(1).map(c=>apply(c,env))]
  return env.get(t.variable)
}
function read(p){
  const visit=(a,i)=>{
    const [, ,code]=p('Label').find(([b,j])=>a===b&&i===j)
    const [symbol,n]=JSON.parse(code)
    if(!n)return symbol
    const edges=p('Arc').filter(([b,j])=>b===a&&j===i).sort((u,v)=>u[2]-v[2])
    assert.equal(edges.length,n)
    return [symbol,...edges.map(([,,,g,h])=>visit(g,h))]
  }
  return visit(...p('Root')[0])
}
let attempts=0,applications=0
for(const args of [[x,y,x],[x,f(y),'a'],[f(x),f(x),y],['a',x,'b']]){
  const facts=ground.flatMap(a=>ground.flatMap(b=>ground.map(c=>P(a,b,c))))
  const head=args.includes(y)||args[1]?.[1]===y?['Q',f(y),x,y]:x
  const rule={premise:P(...args),head,swap:[0,2]}
  const original=structuredClone(rule)
  const idle=reify(rule,facts)
  assert.equal(idle.results.length,0)
  assert.equal(idle.syntax('Version').length,2)
  const active=reify(rule,facts,[0,1])
  assert.equal(active.results.length,2*facts.length)
  for(const {version:k,fact:i,proof:p} of active.results){
    const env=new Map()
    const expected=match(k?P(args[2],args[1],args[0]):original.premise,facts[i],env)
    assert.equal(p('Root').length,+expected)
    attempts++
    if(expected){assert.deepEqual(read(p),apply(head,env));applications++}
    else assert.deepEqual(p('Arc'),[])
  }
  assert.deepEqual(rule,original)
}
assert.throws(()=>reify({premise:P(x,x),head:y,swap:[0,1]},[],[]),/invalide/)
const z={variable:'z'},t=['and',['imp',x,y],['imp',y,z]]
const p=forget(t,'y')
for(const a of [false,true])for(const c of [false,true]){
  function evalNode(b,i){
    const node=k=>evalNode(b,p('Child').find(([s,j,l])=>b===s&&i===j&&k===l)[3])
    const op=p('Op').find(([s,j])=>s===b&&i===j)
    if(op)return JSON.parse(op[2])[0]==='and'?node(0)&&node(1):!node(0)||node(1)
    const value=p('Value').find(([s,j])=>s===b&&i===j)
    if(value)return !!value[2]
    return p('Name').find(([s,j])=>s===b&&i===j)[2]==='x'?a:c
  }
  assert.equal([0,1].some(b=>evalNode(b,p('Either')[0][0])),!a||c)
}
console.log(JSON.stringify({attempts,applications,projections:4}))
