// B6. Un même évaluateur de règles positives finies pour quatre tâches.
// Les données et les constructeurs élémentaires ne sont pas inventés ici.
import assert from 'node:assert/strict'
import { least } from '../noyau.mjs'
const range=n=>Array.from({length:n},(_,i)=>i)

export function saturate(initial,rules) {
  const base=new Set(initial)
  const carrier=new Set(base)
  for (const [head,...body] of rules) {
    assert(body.length===1 || body.length===2)
    carrier.add(head)
    for (const b of body) carrier.add(b)
  }
  return least(carrier,known=>{
    const out=new Set(base)
    for (const [h,...premises] of rules) if (premises.every(p=>known.has(p))) out.add(h)
    return out
  })
}

// Les fonctions monotones sur un support de trois éléments admettent
// trois composantes booléennes monotones, donc 20^3 possibilités.
// Comparer quatre constructions dont une sur tous les préfixés.
const masks=range(8), le=(a,b)=>(a&b)===a
const truth=range(256).filter(f=>masks.every(x=>masks.every(y=>
  !le(x,y)||((f>>x)&1)<=((f>>y)&1))))
assert.equal(truth.length,20)
const bits=m=>range(3).filter(i=>m&(1<<i))
const merge=xs=>[...xs].reduce((m,i)=>m|(1<<i),0)
export {truth,masks,le,bits,merge,range}
let functions=0
for(const a of truth) for(const b of truth) for(const c of truth) {
  const f=m=>((a>>m)&1)+2*((b>>m)&1)+4*((c>>m)&1)
  const unfolded=[0,1,2].reduce(m=>f(m),0)
  const iterate=merge(least(range(3),s=>bits(f(merge(s)))))
  const minimum=masks.filter(m=>le(f(m),m)).reduce((z,m)=>z&m,7)
  // Forme positive par seuils minimaux, y compris le fait vide.
  const base=[],rules=[]
  for(const x of masks) for(const h of bits(f(x))) {
    if(masks.some(y=>x!==y && le(y,x) && (f(y)&(1<<h)))) continue
    const p=bits(x)
    if(p.length===0) base.push(h)
    else if(p.length<=2) rules.push([h,...p])
    else rules.push(['pair',0,1],[h,'pair',2])
  }
  const derived=merge([...saturate(base,rules)].filter(v=>typeof v==='number'))
  assert.deepEqual([iterate,unfolded,derived],[minimum,minimum,minimum])
  functions++
}

// Pli ordonné. Table de transition sur résidus et une opération associative
// non commutative (première valeur non neutre). On vérifie aussi les zéros.
let folds=0
for(const [identity,op] of [[0,(x,y)=>(x+y)%3],[0,(x,y)=>x||y]]) {
  for(const n of range(6)) for(const k of range(3**n)) {
    const input=range(n).map(i=>Math.floor(k/3**i)%3)
    const rules=[]
    input.forEach((x,i)=>{for(const v of range(3)) rules.push([i+1+','+op(v,x),i+','+v])})
    const found=saturate(['0,'+identity],rules)
    assert.equal(found.size,n+1)
    assert(found.has(n+','+input.reduce(op,identity)))
    folds++
  }
}

// Énumération : le support inclut délibérément les codes de préfixes.
// La production du support est facturée, jamais assimilée au point fixe.
let lists=0
for (let n=0;n<=9;n++) {
  const rules=[]
  for(let i=1;i<2**n;i++) rules.push([2*i,i],[2*i+1,i])
  const output=[...saturate([1],rules)].filter(i=>i>=2**n).map(i=>i-2**n)
  assert.deepEqual(output,range(2**n))
  lists+=output.length
}

// Terme : la syntaxe des arbres est fournie. La valeur à chaque nœud
// est déduite à partir des enfants. Une seconde voie construit le code miroir.
const leaves=['a','b']
const trees=height=>{
  if(!height)return leaves
  const prior=trees(height-1)
  return leaves.concat(prior.flatMap(l=>prior.map(r=>[l,r])))
}
const direct=(t,a,b)=>t==='a'?a:t==='b'?b:1-direct(t[0],a,b)*direct(t[1],a,b)
const mirror=t=>typeof t==='string'?t:[mirror(t[1]),mirror(t[0])]
let terms=0
for(const tree of trees(2)) for(const x of [0,1]) for(const y of [0,1]) {
  const base=[],rules=[]
  function encode(t,path) {
    if(typeof t==='string') {
      base.push(path+':'+(t==='a'?x:y),'built:'+path)
      return
    }
    encode(t[0],path+'0')
    encode(t[1],path+'1')
    for(const l of [0,1]) for(const r of [0,1])
      rules.push([path+':'+(1-l*r),path+'0:'+l,path+'1:'+r])
    rules.push(['built:'+path,'built:'+path+'1','built:'+path+'0'])
  }
  encode(tree,'')
  const val=saturate(base,rules)
  assert(val.has(':'+direct(tree,x,y)) && val.has('built:'))
  assert(!val.has(':'+(1-direct(tree,x,y))))
  // Les adresses d'un miroir s'obtiennent en échangeant gauche et droite
  // à chaque niveau. Le lien entre adresses est inféré depuis la racine.
  const links=[]
  // Dans le tas binaire complet numéroté depuis 1, réserver toutes les
  // adresses de sortie jusqu'à la profondeur 2, sans choisir le bon chemin.
  function children(t,p) {
    if(typeof t==='string')return
    for(const d of [0,1]){
      for(const q of [1,2,3]) {
        const out=q.toString(2).slice(1)
        links.push([p+d+':'+out+(1-d),p+':'+out])
      }
      children(t[d],p+d)
    }
  }
  children(tree,'')
  const map=saturate([':'],links)
  function at(t,p){return [...p].reduce((s,d)=>s[Number(d)],t)}
  const expected=mirror(tree)
  assert.equal(map.size,1+links.length/3)
  for(const link of map) {
    const [p,q]=link.split(':')
    if(typeof at(tree,p)==='string')assert.equal(at(tree,p),at(expected,q))
  }
  terms++
}

// Trace : toute arête va d'un événement vers un parent de numéro inférieur.
// Les graphes non numérotés topologiquement se ramènent à ce cas si acycliques.
let histories=0
for(const n of range(6)) {
  const edges=range(n).flatMap(i=>range(i).map(j=>[i,j]))
  for(const mask of range(2**edges.length)){
    const links=edges.filter((_,k)=>mask&(1<<k))
    const rules=links.flatMap(([i,j])=>range(n).map(k=>[i+','+k,j+','+k]))
    const out=saturate(range(n).map(i=>i+','+i),rules)
    function ancestors(i) {
      return new Set([i,...links.filter(([v])=>v===i).flatMap(([,j])=>[...ancestors(j)])])
    }
    for(const i of range(n))for(const j of range(n))
      assert.equal(out.has(i+','+j),ancestors(i).has(j))
    histories++
  }
}
export const reductions={functions,folds,lists,terms,histories}
assert.deepEqual(reductions,{functions:8000,folds:728,lists:1023,terms:152,histories:1100})
if(process.argv.includes('--bilan'))console.log(reductions)
