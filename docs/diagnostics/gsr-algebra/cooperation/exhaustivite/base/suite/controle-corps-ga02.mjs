// B147. Juge par énumération directe, sans pivot.
import assert from 'node:assert/strict'
import {field} from './corps-ga02.mjs'
import {range} from './reductions.mjs'

const stats={matrices:0,systems:0,impossible:0,complexes:0,broken:0,queries:0}
function prime(p){
  const elements=range(p).map(String)
  const table=fn=>range(p).map(i=>range(p).map(j=>String(fn(i,j)%p)))
  return {elements,zero:'0',one:'1',add:table((i,j)=>i+j),mul:table((i,j)=>i*j)}
}
const vectors=(p,n)=>range(p**n).map(i=>range(n).map(j=>Math.floor(i/p**j)%p))
const text=A=>A.map(r=>r.map(String))
const transpose=(a,n)=>range(n).map(i=>a.map(row=>row[i]))
const dot=(a,x,p)=>a.reduce((s,v,i)=>s+v*x[i],0)%p
const times=(a,x,p)=>a.map(row=>dot(row,x,p))
const equal=(x,y)=>x.every((v,i)=>v===y[i])
const matches=(rows,i)=>rows.filter(([j])=>j===i)
function vector(rows,n){
  assert.equal(rows.length,n)
  const out=[]
  for(const [j,x] of rows)out[j]=Number(x)
  assert.equal(out.length,n)
  assert.equal(Object.keys(out).length,n)
  return out
}
function test(p,m,n,matrices){
  const f=field(prime(p)),ys=vectors(p,m),xs=vectors(p,n)
  for(const A of matrices){
    const r=f.solve(n,text(A),text(transpose(ys,m)),ys.length)
    const basis=r('Free').map(([i])=>vector(matches(r('Kernel'),i).map(row=>row.slice(1)),n))
    assert.equal(r('Pivot').length+basis.length,n)
    const combinations=vectors(p,basis.length).map(x=>times(transpose(basis,n),x,p))
    for(const [h,y] of ys.entries()){
      const direct=xs.filter(x=>equal(times(A,x,p),y))
      assert.equal(!!matches(r('Solvable'),h).length,!!direct.length)
      assert.equal(!!matches(r('Impossible'),h).length,!direct.length)
      if(direct.length){
        const v=vector(matches(r('Particular'),h).map(t=>t.slice(1)),n)
        const family=combinations.map(w=>v.map((a,i)=>(a+w[i])%p))
        assert.deepEqual(family.sort(),direct.sort())
      }else{
        const cs=matches(r('Contradiction'),h)
        assert(cs.length)
        for(const [,i,v] of cs){
          const w=vector(matches(r('Witness'),h).filter(t=>t[1]===i).map(t=>t.slice(2)),m)
          assert(times(transpose(A,n),w,p).every(x=>x===0))
          assert(dot(w,y,p)!==0 && dot(w,y,p)===Number(v))
        }
        stats.impossible++
      }
      stats.systems++
    }
    stats.matrices++
  }
}
for(const [p,m,n] of [[2,2,3],[2,3,2],[3,2,2],[2,0,3],[2,2,0],[2,0,0]])
  test(p,m,n,vectors(p,m*n).map(v=>range(m).map(i=>v.slice(i*n,(i+1)*n))))
test(5,2,3,[[[0,2,1],[4,2,3]]])
// Bascules couplées en chaîne, toutes les cibles.
test(2,3,3,[[[1,1,0],[1,1,1],[0,1,1]]])
assert.throws(()=>field(prime(4)),/axiomes/)
assert.throws(()=>field({...prime(2),add:[['0']]}),/incomplète/)
assert.throws(()=>field(prime(2)).solve(2,[['0']],[['1']]),/incomplète/)

const f=field(prime(2)),xs=vectors(2,3)
function complex(D,b){
  const B=transpose(b,3)
  const run=()=>f.quotient(text(D),text(B),b.length,text(transpose(xs,3)),xs.length)
  const isCycle=x=>times(D,x,2).every(v=>!v)
  if(!b.every(isCycle)){
    assert.throws(run,/composition/)
    stats.broken++
    return
  }
  const {proof,noncycles}=run()
  const image=new Set(vectors(2,b.length).map(a=>times(B,a,2).join('')))
  const coords=[]
  const reps=proof('Representative'), dim=new Set(reps.map(([f])=>f)).size
  assert.equal(image.size,2**proof('Image').length)
  assert.equal(xs.filter(isCycle).length,image.size*2**dim)
  for(const [h,x] of xs.entries()){
    stats.queries++
    assert.equal(!!matches(noncycles,h).length,!isCycle(x))
    assert.equal(!!matches(proof('IsBoundary'),h).length,image.has(x.join('')))
    const rows=matches(proof('Coordinate'),h)
    if(!isCycle(x)){assert.equal(rows.length,0);continue}
    assert.equal(rows.length,dim)
    const a=vector(matches(proof('Decomposition'),h).map(t=>t.slice(1)),b.length)
    const rebuilt=times(B,a,2)
    for(const [,j,v] of rows){
      const rep=vector(matches(reps,j).map(t=>t.slice(1)),3)
      assert(isCycle(rep))
      rep.forEach((r,i)=>rebuilt[i]^=r*Number(v))
    }
    assert.deepEqual(rebuilt,x)
    coords[h]=rows.map(t=>t.slice(1)).sort().join()
    for(const [j,y] of xs.slice(0,h).entries())if(isCycle(y))
      assert.equal(coords[h]===coords[j],image.has(x.map((v,i)=>v^y[i]).join('')))
  }
  stats.complexes++
  return dim
}
for(const d of xs)for(const b of xs)complex([d],[b])
const triangle=[[1,0,1],[1,1,0],[0,1,1]]
assert.equal(complex(triangle,[]),1)
assert.equal(complex(triangle,[[1,1,1]]),0)
assert.equal(complex([],[[1,1,0],[1,1,0],[0,1,1]]),1)
// Extension F4 = F2[t]/(t²+t+1), éléments renommés. t²=t+1, t(t+1)=1.
const elements=['z','u','t','v']
const tab=a=>a.map(r=>[...r])
const extension=field({elements,zero:'z',one:'u',add:tab(['zutv','uzvt','tvzu','vtuz']),
  mul:tab(['zzzz','zutv','ztvu','zvut'])})
const answer=extension.solve(2,[['t','u'],['u','u']],[['z'],['u']])
assert.deepEqual(answer('Particular').sort(),[[0,0,'t'],[0,1,'v']])
console.log(JSON.stringify({...stats,extensionF4:true}))
