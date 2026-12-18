import assert from 'node:assert/strict'
import {linearProgram} from './dualite-ga02.mjs'
import {mixed} from './combinaison-ga02.mjs'
import {ratio} from './juge-ga01.mjs'

const stats={optimal:0,infeasible:0,unbounded:0,mixed:0}
// Juge indépendant sur données entières, par substitution avec dénominateur commun.
const read=s=>s.startsWith('-')?-BigInt('0b'+s.slice(1)):BigInt('0b'+s)
function vector(v){
  const d=v.reduce((a,[,b])=>a*read(b),1n)
  assert(d>0n)
  return [v.map(([a,b])=>read(a)*(d/read(b))),d]
}
const dot=(a,x)=>a.reduce((s,v,i)=>s+BigInt(v)*x[i],0n)
function verify(A,b,c){
  const z=linearProgram({A,b,c})
  assert(Object.hasOwn(stats,z.status))
  stats[z.status]++
  const check=(v,ray=false)=>{
    const [x,d]=vector(v)
    assert.equal(x.length,c.length)
    assert(x.every(u=>u>=0n))
    A.forEach((a,i)=>assert(dot(a,x)<=(ray?0n:BigInt(b[i])*d)))
    return [dot(c,x),d]
  }
  if(z.status==='unbounded'){
    check(z.point);assert(check(z.ray,true)[0]>0n)
  }else{
    const [y,e]=vector(z.dual),bad=z.status==='infeasible'
    assert.equal(y.length,b.length)
    assert(y.every(u=>u>=0n))
    c.forEach((v,j)=>assert(dot(A.map(row=>row[j]),y)>=(bad?0n:BigInt(v)*e)))
    if(bad){
      assert(dot(b,y)<0n);ratio(z.bound,dot(b,y),e)
    }else{
      const [p,d]=check(z.point)
      assert.equal(p*e,d*dot(b,y));ratio(z.value,p,d)
    }
  }
  return z
}
const sample={A:[[1,1],[1,0]],b:[4,2],c:[3,2]}
const z=verify(sample.A,sample.b,sample.c)
ratio(z.value,10,1)
for(let i=0;i<2;i++){ratio(z.point[i],2,1);ratio(z.dual[i],2-i,1)}
assert.equal(linearProgram(sample,0).status,'interrupted')
for(const a of [-1,0,2])for(const b of [-2,0,3])for(const c of [-1,0,1])verify([[a]],[b],[c])
verify([[-1,1],[1,-1]],[-2,1],[1,-1])
verify([[-1,1],[1,-1]],[-2,3],[2,-1])
verify([[2,1],[1,2]],[4,4],[1,1])
verify([[1,1,1],[-1,1,0]],[3,0],[1,2,3])
verify([],[],[-1,0])
ratio(linearProgram({A:[[['1','11']]],b:[1],c:[1]}).value,3,1)

const problem={sorts:[['id',['a','b']],['int',[0,1]]],
  variables:[['u','id'],['v','id'],['x','int'],['y','int']],
  tables:[{scope:['u','x'],rows:[['a',1],['b',0]]}],
  applications:[['f',['u'],'x'],['f',['v'],'y']],cost:[['x',1],['y',-2]]}
for(const mode of ['same','distinct','free'])for(const op of ['Lower','Exact','AtMost']){
  const expected=[]
  for(const u of ['a','b'])for(const v of ['a','b'])for(const x of [0,1])for(const y of [0,1]){
    if(mode==='same'&&u!==v||mode==='distinct'&&u===v||x!==+(u==='a')||u===v&&x!==y)continue
    if(op==='Lower'?x<y:op==='Exact'?x===y:x<=y)expected.push([u,v,x,y])
  }
  const r=mixed({...problem,...(mode==='free'?{}:{[mode]:[['u','v']]}),tests:[[[['x',1],['y',-1]],op,0]]})
  const unpack=ids=>ids.map(([h])=>problem.variables.map(([k])=>r.values.find(([j,v])=>j===h&&v===k)[2])).sort()
  assert.deepEqual(unpack(r.proof('Feasible')),expected.sort())
  const score=([,,x,y])=>x-2*y
  assert.deepEqual(unpack(r.opt.proof('Optimal')),expected.filter(a=>score(a)===Math.min(...expected.map(score))))
  stats.mixed++
}
assert.equal(mixed(problem,1).status,'interrupted')
assert.throws(()=>mixed({...problem,same:[['x','u']]}))
assert.throws(()=>mixed({...problem,applications:[['f',['u'],'x'],['f',['x'],'y']]}))
console.log(JSON.stringify(stats))
