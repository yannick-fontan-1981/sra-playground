import assert from 'node:assert/strict'
import {atom,eq,bar,nand,not,and,or,implies,some,all,unique,compose,model,least,product} from './noyau.mjs'
import {report} from '../passe-3/invention.mjs'
const range=n=>Array.from({length:n},(_,i)=>i)
const pairs=D=>D.flatMap(x=>D.map(y=>[x,y]))
const maskRows=(rows,mask)=>rows.filter((_,i)=>mask&(1<<i))
const env=values=>new Map(Object.entries(values))
const rel=(arity,rows)=>({arity,rows})
const bits=range(2)
const models=pairs(bits).map(([p,q])=>model(bits,{P:rel(0,p?[[]]:[]),Q:rel(0,q?[[]]:[])}))
const functions=new Map()
const add=p=>functions.set(models.map(v=>+v(p)).join(''),p)
add(atom('P'))
add(atom('Q'))
while (functions.size<16) {
  const old=new Map(functions)
  for(const p of old.values()) for(const q of old.values()) {
    const r=nand(p,q)
    const code=models.map(v=>+v(r)).join('')
    if(!functions.has(code)) functions.set(code,r)
  }
  assert(functions.size>old.size)
}
assert.equal(functions.size,report.sizes['1110'])
assert.throws(()=>model([],{}),/domaine/)
const val=model(bits,{P:rel(1,[[1]])})
assert.throws(()=>val(atom('P','x')),/variable libre/)
assert.throws(()=>val(or(eq('x','x'),atom('Z','x')),env({x:0})),/signature/)
assert.throws(()=>model(bits,{P:rel(1,[[2]])})(some('x',atom('P','x'))),/tuple/)
assert.throws(()=>val({tag:'ET',args:[]}),/constructeur/)
const p=atom('P','x')
assert(val(not(p),env({x:0})))
assert(!val(bar('x',p,p))) // capturer x change la réponse
assert(val(and(some('x',p),not(p)),env({x:0}))) // portée restaurée
assert(!val(eq('x','y'),env({x:0,y:1})))
assert(model([0,'0'],{})(not(eq('x','y')),env({x:0,y:'0'})))

let unary=0,composition=0,graphs=0,decisions=0,blocked=0,policies=0,restored=0,achievable=0,blind=0
for(const n of [1,2,3]) {
  const D=range(n)
  for(const a of range(2**n)) for(const b of range(2**n)) {
    const evaluate=model(D,{P:rel(1,maskRows(D.map(x=>[x]),a)),Q:rel(1,maskRows(D.map(x=>[x]),b))})
    const q=atom('Q','x')
    assert.equal(evaluate(bar('x',p,q)),(a&b)===0)
    assert.equal(evaluate(all('x',implies(p,q))),(a&b)===a)
    assert.equal(evaluate(some('x',p)),!!a)
    assert.equal(evaluate(unique(x=>atom('P',x))),a!==0 && (a&(a-1))===0)
    for (const x of D) {
      assert.equal(evaluate(and(p,not(q)),env({x})),!!(a&~b&(1<<x)))
      assert.equal(evaluate(or(p,q),env({x})),!!((a|b)&(1<<x)))
    }
    unary++
  }
}
const edge=(x,y)=>atom('R',x,y)
const next=(x,y)=>atom('S',x,y)
const path=compose(edge,next)('x','z')
const residual=all('x',implies(edge('x','y'),next('x','z')))
for(const a of range(16)) for(const b of range(16)) {
  const r=maskRows(pairs(bits),a),s=maskRows(pairs(bits),b)
  const evalAB=model(bits,{R:rel(2,r),S:rel(2,s)})
  for(const [x,z] of pairs(bits)) {
    const direct=r.some(([i,j])=>i===x&&s.some(([k,l])=>k===j&&l===z))
    assert.equal(evalAB(path,env({x,z})),direct)
    assert.equal(evalAB(residual,env({y:x,z})),r.filter(([,j])=>j===x)
      .every(([i])=>s.some(([k,l])=>k===i&&l===z)))
    composition++
  }
}
// Une relation de transition peut proposer zéro, un ou plusieurs résultats par (monde,action).
const T=atom('T','w','a','s')
const safe=and(some('s',T),all('s',implies(T,atom('G','s'))))
const uniform=some('a',all('w',safe))
const separate=all('w',some('a',safe))
// Une observation disponible avant le choix, fiable et sans coût.
// Pour chaque réponse possible, une commande commune aux mondes qui la donnent.
const classPolicy=all('o',some('a',all('w',implies(atom('Obs','w','o'),safe))))
const populated=some('w',atom('Possible','w'))
const nonVacuous=and(populated,some('a',all('w',implies(atom('Possible','w'),safe))))
assert(!model(bits,{T:rel(3,[]),G:rel(1,[[1]]),Possible:rel(1,[])})(nonVacuous))
const triples=pairs(bits).flatMap(([w,a])=>bits.map(s=>[w,a,s]))
for(const mask of range(256)) {
  const rows=maskRows(triples,mask)
  const evaluate=model(bits,{T:rel(3,rows),G:rel(1,[[1]])})
  const acceptable=(w,a)=>((mask>>(4*w+2*a))&3)===2
  const shared=bits.some(a=>bits.every(w=>acceptable(w,a)))
  const each=bits.every(w=>bits.some(a=>acceptable(w,a)))
  assert.equal(evaluate(uniform),shared)
  assert.equal(evaluate(separate),each)
  for(const [w,a] of pairs(bits)) assert.equal(evaluate(safe,env({w,a})),acceptable(w,a))
  if(each&&!shared) blocked++
  if(each) achievable++
  if(shared) blind++
  for (const obs of pairs(bits)) {
    const seen=model(bits,{T:rel(3,rows),G:rel(1,[[1]]),Obs:rel(2,bits.map(w=>[w,obs[w]]))})
    const found=seen(classPolicy)
    // Témoin indépendant par énumération des quatre politiques binaires.
    assert.equal(found,pairs(bits).some(policy=>bits.every(w=>acceptable(w,policy[obs[w]]))))
    assert.equal(found,obs[0]===obs[1]?shared:each)
    if(found&&!shared) restored++
    policies++
  }
  decisions++
}
assert.deepEqual([blind,achievable,blocked,policies,restored],[31,49,18,1024,36])
const neq=(a,b)=>not(eq(a,b))
const impossible=some('x',some('y',some('z',and(neq('x','y'),and(neq('y','z'),neq('z','x'))))))
assert(!model(bits,{})(impossible))
assert(model(range(3),{})(impossible))

// μ + préimage. Témoin indépendant par parcours depuis chaque sommet, but compris.
for(const n of [1,2,3]) {
  const D=range(n)
  const before=some('y',and(edge('x','y'),atom('W','y')))
  for(const mask of range(2**(n*n))) {
    const rows=maskRows(pairs(D),mask)
    for(const goal of D) {
      const reach=least(D,W=>{
        const evaluate=model(D,{R:rel(2,rows),W:rel(1,[...W].map(y=>[y]))})
        return [goal,...D.filter(x=>evaluate(before,env({x})))]
      })
      for(const start of D) {
        const seen=new Set([start])
        for(const i of seen) for(const [x,y] of rows) if(i===x) seen.add(y)
        assert.equal(reach.has(start),seen.has(goal))
      }
    }
    graphs++
  }
}
assert.throws(()=>least([0],s=>s.size?[]:[0]),/décroissante/)
assert.throws(()=>least([0],()=>[1]),/support/)

// Reconstituer la table qualitative de la passe 3 par requête, sans appeler son inducteur.
const D=range(3)
const labels=['m','k','v']
const cmp=(x,y)=>labels[1+Math.sign(x-y)]
const order=model(D,Object.fromEntries(labels.map(l=>[l,rel(2,pairs(D).filter(([x,y])=>cmp(x,y)===l))])))
for(const [a,b] of pairs(labels)) {
  const answers=labels.filter(c=>order(some('x',some('y',some('z',
    and(atom(a,'x','y'),and(atom(b,'y','z'),atom(c,'x','z'))))))))
  assert.deepEqual(answers.sort(),report.rules[JSON.stringify([a,b])])
}
// Une forme de composition, trois algèbres de valeurs.
const count={zero:0,plus:(a,b)=>a+b,times:(a,b)=>a*b}
const cost={zero:Infinity,plus:Math.min,times:count.plus}
const bool={zero:false,plus:(a,b)=>a||b,times:(a,b)=>a&&b}
assert.deepEqual(product([[true,true]],[[true],[true]],bool),[[true]])
assert.deepEqual(product([[1,1]],[[1],[1]],count),[[2]])
assert.deepEqual(product([[2,5]],[[3],[1]],cost),[[5]])
assert.deepEqual(product([[0.25,0.75]],[[0.5],[1]],count),[[0.875]])
assert.throws(()=>product([[2]],[[1],[2]],count),/dimensions/)
export const results={fonctions:functions.size,unary,composition,graphs,decisions,blind,achievable,blocked,policies,restored,order:9}
if (process.argv.includes('--bilan')) console.log(results)
