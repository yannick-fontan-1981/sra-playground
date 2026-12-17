import assert from 'node:assert/strict'
import {contextual} from './contextuel.mjs'
import {machines} from './machines.mjs'
import {follow,vocabulary} from './apprentissage.mjs'
import {fit} from './histoires.mjs'
import {witness} from './expressions.mjs'

// Comparer indépendamment toutes les lectures avec préfixes et suffixes
// de longueur au plus n-1. Toute séparation d'états a un témoin de cette taille.
const words=['',...vocabulary(2)]
let tests=0,falseOutput=0,falseFuture=0,merged=0
for(const n of [1,2,3])for(const m of machines(n)){
  const q=contextual(m),contexts=words.filter(w=>w.length<n)
  const read=w=>m.observations[follow(m,0,w)]
  const signatures=words.map(w=>contexts.map(p=>contexts.map(t=>read(p+w+t)).join('')))
  const effects=words.map(q.effect)
  for(const [i,u] of words.entries())for(let j=0;j<i;j++){
    const v=words[j],equal=signatures[i].every((s,k)=>s===signatures[j][k])
    assert.equal(effects[i]===effects[j],equal)
    if(n<=2||tests%127===0)assert.equal(q.certify(u,v),equal)
    assert.equal(q.compose(effects[i],effects[j]),q.effect(u+v))
    const example=q.distinguish(u,v)
    assert.equal(!example,equal)
    if(example){
      const {prefix:p,suffix:t}=example
      assert.notEqual(read(p+u+t),read(p+v+t))
      if(read(u)===read(v))falseOutput++
      if(signatures[i][0]===signatures[j][0])falseFuture++
    }else merged++
    tests++
  }
}
assert.deepEqual([tests,falseOutput,falseFuture,merged],[123858,23404,13020,64982])
console.log({tests,falseOutput,falseFuture,merged})

// N02 et Z03. Le mot est accepté si le dernier des deux supports touchés
// était x. Un observateur intermédiaire distingue xy de yy.
const last={observations:[0,1],transitions:[{x:1,y:0},{x:1,y:0}]}
const end=contextual(last),all=contextual(last,{trace:true})
assert.equal(end.effect('xy'),end.effect('yy'))
assert.notEqual(all.effect('xy'),all.effect('yy'))
assert.equal(all.compose(all.effect('x'),all.effect('y')),all.effect('xy'))
assert.throws(()=>end.effect('z'),/commande/)
const f=end.programs(5)
const flatten=t=>t.args.length?t.args.map(flatten).join(''):t.op.name
for(const n of f.nodes.values()){
  for(const i of [0n,n.ways-1n]){
    const term=flatten(witness(n,i))
    assert.equal(term.length,n.cost+1)
    assert.equal(end.effect(term),n.values[0])
  }
}
assert.equal(f.nodes.size,12)
console.log({trees:f.trees,classes:f.nodes.size,edges:f.edges})

// Une propriété du passé est apprise sur un flux qui visite toutes les
// transitions. Rejouer des mots inédits sur la machine, sans relire le monde.
for(const accepts of [w=>Number(w.endsWith('x')),w=>w.split('x').length%2]){
  const training='xyxyxxyy'
  const data=[...training].map((a,i)=>[a,accepts(training.slice(0,i+1))])
  const r=fit(accepts(''),data,500)
  assert.equal(r.size,2)
  assert.equal(r.models.length,1)
  const model=r.models[0]
  for(const word of vocabulary(7))assert.equal(model.observations[follow(model,0,word)],accepts(word))
  assert.equal(contextual(model).states.length,2)
}

// Un cycle et une transposition adjacente engendrent toutes les permutations.
// Les nombres vérifiés sont ceux de la clôture des effets, sans borne de mot.
let factorial=1
for(let n=2;n<=6;n++){
  factorial*=n
  const ids=Array.from({length:n},(_,i)=>i)
  const q=contextual({observations:ids.map(i=>Number(i===0)),
    transitions:ids.map(i=>({x:(i+1)%n,y:i<2?1-i:i}))})
  const effects=new Set([q.effect('')])
  for(const t of effects)for(const a of ['x','y'])effects.add(q.compose(t,q.effect(a)))
  assert.equal(effects.size,factorial)
  assert(q.certify('x'.repeat(n),'yy'))
  assert(!q.certify('x',''))
}
assert.throws(()=>all.certify('x','y'),/finale/)
