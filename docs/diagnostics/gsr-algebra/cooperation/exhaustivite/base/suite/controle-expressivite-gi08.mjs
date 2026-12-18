import assert from 'node:assert/strict'
import {expressive} from './expressivite-gi08.mjs'

const seq=n=>Array.from({length:n},(_,i)=>i)
const bits=['0','1']
const ops=(id,arity,text)=>({id,arity,values:[...text]})
const binary=(id,text)=>ops(id,2,text)
const xor=[...'0110']
const code=JSON.stringify
const compare=(xs,ys)=>assert.deepEqual(xs.map(code).sort(),ys.map(code).sort())
function words(alphabet,n){
  if(!n)return [[]]
  return words(alphabet,n-1).flatMap(xs=>alphabet.map(a=>[a,...xs]))
}
function apply(op,args,domain,len){
  return seq(len).map(i=>op.values[args.reduceRight((k,a)=>k*domain.length+domain.indexOf(a[i]),0)])
}
// Juge extensionnel direct. Aucun nom de table ni d'application du moteur.
function oracle(domain,arity,operations){
  const inputs=words(domain,arity),len=inputs.length
  let set=new Map(),time=0
  for(;;){
    const next=new Map(set)
    const insert=t=>{if(!next.has(code(t)))next.set(code(t),{t,rank:time+1})}
    for(const i of seq(arity))insert(inputs.map(xs=>xs[i]))
    for(const op of operations)for(const children of words([...set.values()],op.arity))
      insert(apply(op,children.map(c=>c.t),domain,len))
    if(next.size===set.size)return {set,time}
    set=next
    time++
  }
}
let libraries=0,tables=0,proofs=0,comparisons=0
function verify(domain,arity,operations,target){
  const result=expressive({domain,arity,operations,target})
  assert.equal(result.status,'complete')
  const {library,algebra,proof,verdict}=result
  const inputs=words(domain,arity),universe=words(domain,inputs.length)
  const combos=new Map(algebra('Combo')),projections=new Map(algebra('Projection'))
  const args=new Map()
  for(const [e,j,t] of algebra('Arg')){
    if(!args.has(e))args.set(e,[])
    args.get(e)[j-1]=t
  }
  const smallest=[]
  const refs=new Map()
  const keys=seq(2**operations.length)
  for(const h of keys){
    const subset=operations.filter((_,i)=>h>>i&1)
    const {set,time}=oracle(domain,arity,subset)
    refs.set(h,set)
    compare(library('On').filter(([m])=>h===m),subset.map(o=>[h,o.id]))
    const reached=[],miss=[],rank=[],separators=[]
    for(const [t,row] of universe.entries()){
      const ref=set.get(code(row))
      if(!ref){miss.push([h,t]);continue}
      reached.push([h,t])
      rank.push([h,t,ref.rank])
      if(target)row.forEach((v,i)=>{if(target[i]!==v)separators.push([h,t,i+1])})
    }
    const expect=(p,k,xs)=>compare(p(k).filter(([m])=>m===h),xs)
    expect(proof,'Rank',rank)
    expect(proof,'Stable',[[h,time]])
    expect(proof,'Missing',miss)
    expect(verdict,'Counter',separators)
    expect(verdict,'Complete',miss.length?[]:[[h]])
    expect(verdict,'Certified',target&&!set.has(code(target))?[[h]]:[])
    if(target){
      const i=universe.findIndex(v=>code(v)===code(target))
      expect(verdict,'Found',set.has(code(target))?[[h,i]]:[])
      expect(verdict,'Impossible',set.has(code(target))?[]:[[h,i]])
    }
    if(!miss.length)smallest.push([h,subset.length])
    const seen=new Set()
    for(const [m,t,e,u] of proof('Proof')){
      if(m!==h)continue
      seen.add(t)
      if(projections.has(e)){
        assert.deepEqual(inputs.map(x=>x[projections.get(e)-1]),universe[t])
      }else{
        const op=subset.find(o=>o.id===combos.get(e)),children=args.get(e)??[]
        assert.equal(op.arity,children.length)
        for(const y of children)assert(set.get(code(universe[y])).rank<u)
        assert.deepEqual(apply(op,children.map(y=>universe[y]),domain,inputs.length),universe[t])
      }
      proofs++
    }
    assert.equal(seen.size,reached.length)
    comparisons+=set.size
    tables+=universe.length
    libraries++
  }
  const min=Math.min(...smallest.map(([,size])=>size))
  compare(verdict('Minimum'),smallest.filter(([,n])=>n===min).map(([h])=>[h]))
  return {sizes:keys.map(h=>refs.get(h).size),minimum:verdict('Minimum').flat().sort()}
}
for(const v of words(bits,4))verify(bits,2,[binary('op',v.join(''))],xor)
const basis=verify(bits,2,[binary('and','0001'),binary('or','0111'),ops('not',1,'10')],xor)
assert.deepEqual(basis.sizes,[2,3,3,4,4,16,16,16])
assert.deepEqual(basis.minimum,[5,6])
const nand=verify(bits,2,[binary('nand','1110')],xor)
assert.deepEqual(nand.sizes,[2,16])
const combined=verify(bits,2,[binary('and','0001'),ops('not',1,'10'),binary('nand','1110')],xor)
assert.deepEqual(combined.minimum,[4])
assert.equal(combined.sizes[3],16)
const ternary=verify([...'012'],1,[ops('cycle',1,'120'),ops('swap',1,'102'),ops('merge',1,'002')],[...'111'])
assert.equal(ternary.sizes.at(-1),27)
verify(bits,0,[],['0'])
verify(bits,0,[ops('one',0,'1'),ops('neg',1,'10')],['0'])
verify(['a'],2,[],['a'])
verify(bits,1,[ops('majority',3,'00010111')])
verify(bits,1,[ops('n',1,'10'),ops('same',1,'10'),ops('c',0,'0')],['1','1'])
const spec={domain:bits,arity:2,operations:[binary('op','0110')],target:xor}
for(const budget of [1,3,15,16,255])assert.deepEqual(expressive(spec,budget),{status:'interrupted'})
assert.equal(expressive(spec,256).status,'complete')
assert.throws(()=>expressive({...spec,operations:[binary('op','001')]}),/totale/)
assert.throws(()=>expressive({...spec,target:['0','1','2','1']}),/totale/)
console.log(JSON.stringify({libraries,tables,comparisons,proofs,basis,nand,combined,ternary}))
