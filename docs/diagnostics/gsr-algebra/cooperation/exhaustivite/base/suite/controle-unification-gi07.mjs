import assert from 'node:assert/strict'
import {unifyPositive} from './unification-gi07.mjs'
import {generalizeOpen,generalize,pattern,matchClosed} from './generalise.mjs'
import {unifyTerms} from './termes.mjs'
import {unfold} from './depliage.mjs'

const x={variable:'x'},y={variable:'y'},R=(a,b)=>['R',a,b],f=a=>['f',a]
const leaves=['a','b',x,y]
const terms=[...leaves,...leaves.map(f),...leaves.flatMap(a=>leaves.map(b=>R(a,b))),
  R(x,f(x)),R(f(y),y),['R',x],['R',x,y,x]]
const key=JSON.stringify

// Juge indépendant par élimination d'équations avec test d'occurrence.
function oracle(a,b,shared){
  const subst=new Map()
  function term(t,s){
    if(Array.isArray(t))return [t[0],...t.slice(1).map(x=>term(x,s))]
    return typeof t==='string'?[t]:s+t.variable
  }
  function apply(t){
    if(Array.isArray(t))return [t[0],...t.slice(1).map(apply)]
    return subst.has(t)?apply(subst.get(t)):t
  }
  const occurs=(x,t)=>Array.isArray(t)?t.slice(1).some(v=>occurs(x,v)):x===t
  const eq=[[term(a,'L'),term(b,shared?'L':'R')]]
  while(eq.length){
    let [u,v]=eq.pop().map(apply)
    if(u===v)continue
    if(Array.isArray(u)&&Array.isArray(v)){
      if(u.length!==v.length||u[0]!==v[0])return false
      for(let i=1;i<u.length;i++)eq.push([u[i],v[i]])
    }else{
      if(Array.isArray(u))[u,v]=[v,u]
      if(occurs(u,v))return false
      subst.set(u,v)
    }
  }
  return true
}
function expected(a,b,holes=new Map()){
  if(typeof a==='string'&&a===b)return a
  if(Array.isArray(a)&&Array.isArray(b)&&a[0]===b[0]&&a.length===b.length)
    return [a[0],...a.slice(1).map((x,i)=>expected(x,b[i+1],holes))]
  const k=key([a,b])
  if(!holes.has(k))holes.set(k,holes.size)
  return {variable:holes.get(k)}
}
function normalize(t,vars=new Map()){
  if(typeof t==='string')return t
  if(Array.isArray(t))return [t[0],...t.slice(1).map(x=>normalize(x,vars))]
  if(!vars.has(t.variable))vars.set(t.variable,vars.size)
  return {variable:vars.get(t.variable)}
}
const ground=t=>typeof t==='string'||Array.isArray(t)&&t.slice(1).every(ground)
let pairs=0,success=0,cycles=0,replays=0
for(const a of terms)for(const b of terms){
  for(const shared of [true,false]){
    const s=unifyPositive(a,b,{shared})
    assert.equal(s.matched,oracle(a,b,shared),key([a,b,shared]))
    assert.equal(s.proof('Stable').length,1)
    if(!shared){
      const ref=unifyTerms(a,b)
      assert.equal(s.matched,ref.matched)
      for(const k of ['labels','bindings','edges'])assert.deepEqual(s[k].map(key).sort(),ref[k].map(key).sort())
    }
    if(s.matched){
      const rigid=new Set(s.labels.map(([i])=>i))
      const residual=new Set(s.bindings.map(([,,i])=>i).filter(i=>!rigid.has(i)))
      assert.deepEqual(new Set(s.free.flat()),residual)
      success++
      assert.equal(s.roots[0][1],s.roots[1][1])
    }else{
      assert.equal(s.bindings.length+s.labels.length+s.edges.length,0)
      if(s.cycles.length)cycles++
    }
  }
  const g=generalizeOpen(a,b)
  const addresses=[...g.keep,...g.holes].map(([x,y])=>key([x,y]))
  assert.equal(new Set(addresses).size,addresses.length)
  assert.deepEqual(normalize(pattern(g)),expected(a,b))
  if(ground(b)){
    assert.equal(matchClosed(a,b).matched,oracle(a,b,false))
    replays++
  }
  pairs++
}
const g=generalize(R('a','a'),R('b','b'))
assert.equal(g.keep.length,1)
assert.equal(g.holes.length,2)
assert.deepEqual(g.holes[0].slice(2),g.holes[1].slice(2))
const s=unifyPositive(['T',x,y],['T',R(y,y),'a'],{shared:true})
assert.equal(unfold(s,0,'x',3).occurrences.length,3)
assert.equal(unfold(s,0,'x',2).status,'interrompu')
assert(!unifyPositive(x,f(x),{shared:true}).matched)
assert.throws(()=>unifyPositive({bind:'x',body:x},x),/libre/)
const z={variable:'z'},triple=(a,b,c)=>['T',a,b,c]
const delayed=unifyPositive(triple(x,y,z),triple(y,z,f(x)),{shared:true})
assert(!delayed.matched&&delayed.cycles.length)
const chain=unifyPositive(triple(x,y,z),triple(y,z,'a'),{shared:true})
assert(chain.matched&&new Set(chain.bindings.map(row=>row[2])).size===1)
const open=unifyPositive(x,R(y,y),{shared:true})
const tree=unfold(open,0,'x',3)
assert.equal(tree.occurrences.length,3)
assert.equal(new Set(tree.occurrences.map(([,i])=>i)).size,2)
for(let n=0;n<=4;n++){
  const vs=Array.from({length:n+1},(_,i)=>({variable:String(i)}))
  const dag=unifyPositive(['T',...vs],['T',...vs.slice(1).map(v=>R(v,v)),'a'],{shared:true})
  const size=2**(n+1)-1
  assert.equal(unfold(dag,0,'0',size).occurrences.length,size)
  if(n)assert.equal(unfold(dag,0,'0',size-1).status,'interrompu')
}
console.log(JSON.stringify({unifications:2*pairs,success,cycles,generalizations:pairs,replays}))
