// B264. Le juge produit ses réponses par parité, mots binaires et ensembles.
// Les comparaisons finies contrôlent les témoins, pas le quantificateur universel.
import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {graphProof} from './chemins-gi02.mjs'
import {consequences} from './regles-gi02.mjs'
import {machine} from './piles.mjs'
import {lamp} from './limites-ga03.mjs'
import {bundle} from './representation.mjs'
import {compile} from './compilateur-b23.mjs'
import {build} from './requetes.mjs'

const stats={graphs:0,orderPairs:0,widths:0,tuples:0,prefixes:0,tables:0,extensions:0,losses:0}
const pairs=rows=>new Set(rows.map(row=>JSON.stringify(row)))
// R02. Même départ, sommet final distingué, une seule action. Inclure les puits.
for(let size=1;size<=33;size++){
  const states=range(size),responses=states.map(x=>[x,'go',x+2<size?[x+2]:[]])
  const proof=graphProof({size,allowed:states,initial:[0],goals:[size-1],
    safe:states,actions:['go'],responses})
  assert.deepEqual(pairs(proof('Reached')),pairs(states.filter(x=>x%2===0).map(x=>[0,x])))
  stats.graphs++
}
// Types de coupes des ordres purs. Au rang suivant, comparer tous les
// couples de types gauche/droite réalisables en marquant une position.
let types=range(34).map(()=>0)
for(let rank=1;rank<=5;rank++){
  const ids=new Map()
  types=types.map((_,n)=>{
    const cuts=range(n).map(i=>[types[i],types[n-1-i]].join('/'))
    const key=[...new Set(cuts)].sort().join(',')
    if(!ids.has(key))ids.set(key,ids.size)
    return ids.get(key)
  })
  for(let a=0;a<types.length;a++)for(let b=a;b<types.length;b++){
    assert.equal(types[a]===types[b],a===b||a>=2**rank-1)
    stats.orderPairs++
  }
  assert.equal(types[32],types[33])
}

// Fiche E07. Contrôler chaque position de chaque tuple, pas seulement le nombre.
for(let n=0;n<=8;n++){
  const vars=range(n).map(i=>({var:String(i)}))
  const spec={domain:['a','b'],rules:[{head:['d','a']},{head:['d','b']},
    {head:['t',...vars],body:vars.map(v=>['d',v])}]}
  const {status,proof}=consequences(spec,{positive:true})
  assert.equal(status,'complete')
  const keys=proof('Answer').filter(([,,p])=>p==='t').map(([r,a])=>JSON.stringify([r,a]))
  const tuples=new Map(keys.map(k=>[k,[]]))
  assert.equal(tuples.size,2**n)
  for(const [r,a,i,x] of proof('Value')){
    const row=tuples.get(JSON.stringify([r,a]))
    if(!row)continue
    assert(i>=1&&i<=n&&row[i-1]===undefined)
    row[i-1]=x
  }
  const expected=range(2**n).map(k=>range(n).map(i=>k>>i&1?'b':'a'))
  assert.deepEqual(pairs([...tuples.values()]),pairs(expected))
  stats.widths++
  stats.tuples+=tuples.size
}

// E7-10. Le même préfixe sans verdict peut précéder les deux terminaux ou diverger.
for(const end of ['ok','non','loop']){
  const states=range(6).map(i=>'q'+i)
  const run=machine('a',states,states[0],q=>[states[states.indexOf(q)+1]??(end==='loop'?q:end),'',''])
  const observer=lamp(run,'')
  for(const limit of [0,1,5,6,10]){
    assert.equal(observer.prefix(limit).status,limit>=6&&end!=='loop'?'reached':'unknown')
    stats.prefixes++
  }
}

// G03. Exécuter les deux codages de B259 sur les mêmes tables. Les absences
// ne sont fournies qu'au second. Les clés sont permutées entre les deux essais.
const p=compile(build().G03),id='G03'
const ordinary=bundle([[id,p.layers]]),dual=bundle([[id,p.positiveLayers]])
for(let n=1;n<=3;n++){
  const elements=range(n),masks=range(2**n),rows=k=>elements.filter(i=>(k>>i)&1).map(i=>[i])
  const cases=masks.flatMap(a=>masks.map(b=>({a,b})))
  const keys=cases.map((_,i)=>i%2?String(i>>1):i>>1)
  const inputs=cases.map(({a,b})=>({Domain:rows(-1),rA:rows(a),rB:rows(b)}))
  const left=ordinary(inputs.map((input,i)=>({id,context:keys[i],input})))
  const right=dual(cases.map(({a,b},i)=>({id,context:keys.at(-1-i),input:{...inputs[i],
    First:[[0]],Last:[[n-1]],Succ:elements.slice(1).map(x=>[x-1,x]),nA:rows(~a),nB:rows(~b)}})))
  assert(!left.interrupted&&!right.interrupted)
  const differences=cases.map(({a,b},i)=>{
    for(const [j,mask] of [a&~b,a&b].entries()){
      const name=p.outputs[j].name
      assert.deepEqual(pairs(left.read(id,keys[i],name)),pairs(rows(mask)))
      assert.deepEqual(pairs(right.read(id,keys.at(-1-i),name)),pairs(rows(mask)))
    }
    stats.tables++
    return pairs(left.read(id,keys[i],p.outputs[0].name))
  })
  cases.forEach(({a,b},i)=>{
    for(const x of elements)if(!(b>>x&1)){
      const j=i+2**x
      assert.deepEqual(cases[j],{a,b:b|1<<x})
      const lost=[...differences[i]].filter(t=>!differences[j].has(t))
      assert.deepEqual(lost,a>>x&1?[JSON.stringify([x])]:[])
      stats.extensions++
      stats.losses+=lost.length
    }
  })
}
console.log(JSON.stringify(stats))
