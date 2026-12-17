// B31. Contrôle indépendant par toutes les permutations et complétions.
// Une observation vaut 0 (inconnue), + (présente), − (absente).
import assert from 'node:assert/strict'
import {planner} from './contacts.mjs'
import {range} from './reductions.mjs'
import {words} from '../../passe-3/invention.mjs'

for(const n of [1,2,3]){
  const D=range(n),bits=range(n*n).map(i=>1<<i)
  const flags=bits.map(b=>BigInt(b)),plan=planner({n,flags})
  const permutations=words(D,n).filter(w=>new Set(w).size===n)
    .map(p=>p.reduce((m,j,i)=>m|bits[i*n+j],0))
  const rectangles=[]
  for(let a=1;a<1<<n;a++)for(let b=1;b<1<<n;b++){
    const rows=D.filter(i=>a&(1<<i)),cols=D.filter(j=>b&(1<<j))
    if(rows.length+cols.length!==n+1)continue
    const mask=rows.flatMap(i=>cols.map(j=>bits[i*n+j])).reduce((x,y)=>x|y)
    rectangles.push({mask,cost:rows.length*cols.length})
  }
  const memo=new Map(),hist={}
  const full=2**bits.length-1
  function visit(p,q){
    const k=p*(full+1)+q
    if(memo.has(k))return memo.get(k)
    let possible=0,worst=Infinity
    for(const bit of bits){
      if((p|q)&bit)continue
      const yes=visit(p|bit,q),no=visit(p,q|bit)
      possible|=yes.possible|no.possible
      worst=Math.min(worst,1+Math.max(yes.worst,no.worst))
    }
    const blocks=rectangles.filter(r=>(q&r.mask)===r.mask)
    if((p|q)===full){
      const ok=permutations.some(m=>(p&m)===m)
      possible=ok?1:2
      const cost=ok?n:Math.min(...blocks.map(r=>r.cost))
      assert(cost>=n&&Number.isFinite(cost))
      hist[cost]=(hist[cost]??0)+1
    }
    const answer=plan.decide(BigInt(p),BigInt(q))
    assert.equal(answer?.ok,[undefined,true,false,undefined][possible])
    assert.equal(blocks.length>0,possible===2)
    if(answer){
      const proof=answer.proof.reduce((m,i)=>m|bits[i],0)
      assert(answer.ok?permutations.includes(proof)&&(proof&p)===proof:blocks.some(b=>b.mask===proof))
      worst=0
    }
    const result={possible,worst}
    memo.set(k,result)
    return result
  }
  const {worst}=visit(0,0)
  assert.equal(memo.size,3**(n*n))
  assert.equal(worst,n*n)
  console.log({n,observations:memo.size,worst,hist})
}
