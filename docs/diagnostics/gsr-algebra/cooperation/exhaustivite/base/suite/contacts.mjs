import assert from 'node:assert/strict'
import {maximum} from './appariement.mjs'
import {language} from './representations.mjs'
import {priorities,units} from './priorites.mjs'
import {range} from './reductions.mjs'

export function planner({n,flags},sort=priorities()){
  const A=range(n),all=(1n<<BigInt(n*n))-1n
  const cells=flags.map((_,i)=>[Math.floor(i/n),i%n])
  const cache=new Map()
  function max(mask){
    if(!cache.has(mask))cache.set(mask,maximum(A,cells.filter((_,i)=>mask&flags[i])))
    return cache.get(mask)
  }
  const size=m=>max(m).matching.length
  const common=h=>h.reduce((a,b)=>a&b)
  const union=h=>h.reduce((a,b)=>a|b)
  const gap=h=>size(union(h))-size(common(h))
  const values=new Map()
  function amount(h){
    const upper=union(h),lower=common(h),key=upper+'/'+lower
    if(!values.has(key))values.set(key,units(A,max(upper).matching,max(lower).matching))
    return values.get(key)
  }
  function witness(m){return max(m).matching.map(([i,j])=>i*n+j)}
  function rectangle(m){
    const {left,right}=max(m)
    const rows=A.filter(i=>!left.has(i))
    const cols=A.filter(j=>!right.has(j)).slice(0,n+1-rows.length)
    return rows.flatMap(i=>cols.map(j=>i*n+j))
  }
  function decide(yes,no){
    if(size(yes)===n)return {ok:true,proof:witness(yes)}
    if(size(all^no)<n)return {ok:false,proof:rectangle(all^no)}
  }
  function rank(h,yes,no,policy){
    const open=i=>!(flags[i]&(yes|no))
    function verify(reason,proof){
      return proof.filter(open).map(i=>({i,reason}))
    }
    if(!h.length)return verify('possible',witness(all^no))
    if(size(common(h))===n)return verify('commun',witness(common(h)))
    if(size(union(h))<n)return verify('obstacle',rectangle(union(h)))
    const candidates=[],parts=new Map()
    for(const [i,f] of flags.entries()){
      const a=h.filter(m=>m&f),b=h.filter(m=>!(m&f))
      if(!a.length||!b.length)continue
      const va=policy==='balance'?null:amount(a),vb=policy==='balance'?null:amount(b)
      candidates.push({i,a:a.map(String),b:b.map(String),va,vb})
      parts.set(i,{a,b})
    }
    const ids=sort(candidates,policy==='balance')
    // Restitution numérique B30 après décision, jamais lue par le tri.
    const before=gap(h)
    return ids.map(i=>{
      const {a,b}=parts.get(i)
      const gain=policy==='balance'?0:before*h.length-a.length*gap(a)-b.length*gap(b)
      return {i,reason:'séparer',score:gain/h.length,balance:a.length*b.length}
    })
  }
  return {rank,decide}
}

export function solve(rep,plan,probe,rules,trace=()=>{},policy){
  const {flags}=rep
  let yes=0n,no=0n,queries=0,reopened=false
  const valid=m=>(m&yes)===yes&&!(m&no)
  const project=fs=>[...new Set(fs.map(f=>f.apply(rep)))].filter(valid)
  let h=project(rules??language(rep))
  for(;;){
    const verdict=plan.decide(yes,no)
    if(verdict)return {...verdict,queries,reopened}
    if(!h.length&&rules?.length&&!reopened){
      reopened=true
      h=project(language(rep))
    }
    const scores=plan.rank(h,yes,no,policy)
    const {i}=scores[0],bit=flags[i]
    assert(!(bit&(yes|no)))
    trace(scores)
    if(probe(i))yes|=bit
    else no|=bit
    queries++
    h=h.filter(valid)
  }
}
