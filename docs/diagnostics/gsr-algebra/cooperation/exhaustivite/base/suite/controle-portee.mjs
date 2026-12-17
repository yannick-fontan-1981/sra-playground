import assert from 'node:assert/strict'
import {analyse} from './portee-termes.mjs'
const v=variable=>({variable}),bind=(name,body)=>({bind:name,body})
const R=(a,b)=>['R',a,b],x=v('x'),y=v('y')
const a=bind('y',R(x,y)),p=analyse(a,y)
assert.deepEqual(p('Binder'),[[0]])
assert.deepEqual(p('External'),[[4,'y']])
assert.deepEqual(p('Reference'),[[3,0]])
assert.deepEqual(p('Arc').find(([i,j])=>i===1&&j===0),[1,0,4])
assert(!analyse(a,bind('z',R(v('z'),v('z'))))('Alpha').length)
assert(analyse(a,bind('z',R(x,v('z'))))('Alpha').length)
assert(!analyse(bind('x',x),a)('Alpha').length)
assert.equal(analyse(x,a)('Result')[0][0],1)
const repeated=analyse(R(x,x),bind('x',x))
assert.equal(repeated('Binder').length,1)
assert.equal(repeated('Arc').filter(([i,k,c])=>c===3).length,2)
assert.deepEqual(repeated('Reference'),[[4,3]])
assert.equal(analyse(bind('x',x),y)('External').length,0)

// Juge par distance au lieur le plus proche, indépendante des adresses.
const names=['x','y','z']
const terms=names.flatMap(i=>names.flatMap(j=>names.map(k=>bind(i,bind(j,R(v(k),x))))))
function normal(t,stack=[]){
  if(Array.isArray(t))return [t[0],...t.slice(1).map(child=>normal(child,stack))]
  if('bind' in t)return ['bind',normal(t.body,[t.bind,...stack])]
  const d=stack.indexOf(t.variable)
  return d<0?t.variable:d
}
for(const l of terms)for(const r of terms)
  assert.equal(!!analyse(l,r)('Alpha').length,JSON.stringify(normal(l))===JSON.stringify(normal(r)))

// Deux lois peuvent faire appel au même prédicat avec son interface libre.
const concept=analyse(['and',a,['ok',y]],['and',bind('z',R(x,v('z'))),['ok',y]])
assert.equal(concept('Call').length,2)
assert.deepEqual(concept('Argument').map(([,name])=>name).sort(),['x','y'])
assert.equal(analyse(['and',x,y],['and',y,x])('Define').length,0)
assert.deepEqual(analyse(x,['imp',y,y])('Shared'),[])
assert.deepEqual(analyse(x,['not',x])('Shared'),[['x']])
assert.deepEqual(analyse(x,bind('x',x))('Shared'),[])
console.log({alpha:terms.length**2})
