// B15. Comparer la fonction à chaque entrée, pas seulement son point fixe.
import assert from 'node:assert/strict'
import {graphQueries} from './graphes-extremes.mjs'
import {least} from '../noyau.mjs'
import {saturate,truth,masks,le,bits,merge,range} from './reductions.mjs'
const universe=range(3)
function compile(f){
  const base=[],rules=[]
  for(const x of masks)for(const i of bits(f(x))){
    if(masks.some(y=>x!==y&&le(y,x)&&le(1<<i,f(y))))continue
    const premises=bits(x)
    if(!premises.length){base.push('o'+i);continue}
    let head=premises.shift()
    for(const arg of premises){
      const pair='p'+rules.length
      rules.push([pair,head,arg])
      head=pair
    }
    rules.push(['o'+i,head])
  }
  return {base,rules}
}
let unary=0,pairs=0,checked=0,dual=0
for(const a of truth)for(const b of truth)for(const c of truth){
  const f=x=>((a>>x)&1)+2*((b>>x)&1)+4*((c>>x)&1)
  const {base,rules}=compile(f)
  const additive=masks.every(x=>masks.every(y=>f(x|y)===(f(x)|f(y))))
  assert.equal(additive,rules.every(r=>r.length===2))
  if(additive)unary++
  else pairs++
  for(const x of masks){
    const out=saturate([...base,...bits(x)],rules)
    assert.equal(merge(universe.filter(i=>out.has('o'+i))),f(x))
    checked++
  }
  const greatest=7^merge(least(universe,s=>bits(7^f(7^merge(s)))))
  const ref=masks.filter(x=>le(x,f(x))).reduce((u,v)=>u|v,0)
  assert.equal(greatest,ref)
  dual++
}
assert.deepEqual([unary,pairs,checked,dual],[729,7271,64000,8000])

// Graphe à deux sommets. Les extrêmes sont aussi calculés par inspection
// de toutes les parties. Pour la bisimulation le support a quatre paires.
const V=[0,1], subsets=[0,1,2,3], has=(m,i)=>Boolean(m&(1<<i))
let recurrences=0
function fixed(n,f,greatest=false){
  const full=(1<<n)-1, comp=x=>greatest?full^x:x
  const atoms=range(n),sets=range(full+1)
  const table=sets.map(f)
  assert(sets.every(i=>sets.every(j=>!le(i,j)||le(table[i],table[j]))))
  const answer=comp(merge(least(atoms,s=>atoms.filter(i=>has(comp(table[comp(merge(s))]),i)))))
  const solutions=sets.filter(x=>table[x]===x)
  assert.equal(answer,greatest?solutions.at(-1):solutions[0])
  recurrences++
  return answer
}
const pick=(n,test)=>merge(range(n).filter(test))
for(const graph of range(16))for(const label of subsets){
  const next=i=>V.filter(j=>has(graph,2*i+j))
  const prev=i=>V.filter(j=>next(j).includes(i))
  const pre=x=>pick(2,i=>next(i).some(j=>has(x,j)))
  const all=x=>pick(2,i=>next(i).every(j=>has(x,j)))
  const reachable=fixed(2,x=>label|pre(x))
  const safe=fixed(2,x=>(3^label)&all(x),true)
  assert.equal(safe,3^reachable)
  const must=fixed(2,x=>label|pick(2,i=>next(i).length&&has(all(x),i)))
  const defence=fixed(2,x=>pick(2,i=>prev(i).every(j=>prev(j).some(k=>has(x,k)))))
  const sim=(i,j,x)=>next(i).every(s=>next(j).some(t=>has(x,2*s+t)))
  const relation=fixed(4,x=>pick(4,k=>{
    const i=k>>1,j=k&1
    return has(label,i)===has(label,j)&&sim(i,j,x)&&sim(j,i,x)
  }),true)
  const actual=graphQueries(V.map(next),V.map(i=>Number(has(label,i))))
  for(const [key,mask] of Object.entries({reach:reachable,safe,must,defence,bisim:relation}))
    assert.deepEqual(actual[key],range(key==='bisim'?4:2).map(i=>Number(has(mask,i))),key)
  assert(has(relation,0)&&has(relation,3)&&has(relation,1)===has(relation,2))
}
assert.equal(recurrences,320)
// E4-06. Une boucle et un cycle de longueur deux.
const cycle=[[0],[2],[1]]
assert.deepEqual(graphQueries(cycle,[0,0,0]).bisim,Array(9).fill(1))
assert.deepEqual(graphQueries(cycle,[0,0,1]).bisim,[1,0,0,0,1,0,0,0,1])
// E2-06. Une branche permet de différer indéfiniment le but.
const branch=graphQueries([[0,1],[1]],[0,1])
assert.deepEqual(branch.reach,[1,1])
assert.deepEqual(branch.must,[0,1])
// E4-01. La défense fondée change quand le premier attaquant disparaît.
assert.deepEqual(graphQueries([[1],[2],[]],[0,0,0]).defence,[1,0,1])
assert.deepEqual(graphQueries([[1],[]],[0,0]).defence,[1,0])
assert.throws(()=>least([0],s=>s.size?[]:[0]),/décroissante/)
console.log({unary,pairs,checked,dual,recurrences})
