import assert from 'node:assert/strict'
import {stable,cuts,repair} from './retraits-plans.mjs'
const eq=(p,k,rows)=>assert.deepEqual(p(k).sort(),rows.sort(),k)
const atoms=['a','b']
const pool=atoms.flatMap(head=>[{head},...atoms.map(x=>({head,not:[x]})),
  {head,body:[head==='a'?'b':'a']}])
let models=0,programs=0
for(let mask=0;mask<256;mask++){
  const rules=pool.filter((_,i)=>mask>>i&1)
  const r=stable(atoms,rules),expected=[]
  for(let h=0;h<4;h++){
    const has=(m,x)=>m>>atoms.indexOf(x)&1
    // Définition alternative par minimalité des modèles du réduit.
    const model=m=>rules.every(({head,body=[],not=[]})=>not.some(x=>has(h,x))||
      body.some(x=>!has(m,x))||has(m,head))
    if(model(h)&&![0,1,2,3].some(k=>k!==h&&(k&h)===k&&model(k)))expected.push([h])
  }
  eq(r.verdict,'Model',expected)
  eq(r.verdict,'None',expected.length?[]:[[]])
  models+=expected.length;programs++
}
eq(stable([],[{}]).verdict,'None',[[]])
eq(stable(atoms,[{head:'a',not:['b']},{head:'b',not:['a']},{body:['b']}]).verdict,'Model',[[1]])
eq(stable([],[]).verdict,'Model',[[0]])
assert.equal(stable(atoms,[],3).status,'interrupted')
const v=['a','b','c']
let masks=0,minima=0
for(const directed of [true,false])for(const edges of [[],[['x','a','b'],['y','b','c']],
  [['x','a','b'],['y','b','c'],['z','c','a']],[['x','a','b'],['y','a','b']]]){
  const {proof:p}=cuts(v,edges,{directed})
  const items=[...v,...edges.map(e=>e[0])],lost=[],critical=[],components=[]
  for(let m=0;m<2**items.length;m++){
    const ok=x=>!(m>>items.indexOf(x)&1)
    const reach=x=>{
      const seen=new Set([x])
      for(const a of seen)for(const [e,i,j] of edges)if(ok(e)&&ok(i)&&ok(j)){
        if(a===i)seen.add(j)
        if(!directed&&a===j)seen.add(i)
      }
      return seen
    }
    for(const a of v.filter(ok))for(const b of v.filter(ok)){
      if(reach(a).has(b)&&reach(b).has(a))components.push([m,a,b])
      if(!reach(a).has(b))lost.push([m,a,b])
    }
    masks++
  }
  const minimal=lost.filter(([m,x,y])=>m&&!lost.some(([k,a,b])=>k!==m&&(k&m)===k&&x===a&&y===b))
  for(const [m,x,y] of minimal)if(!(m&(m-1)))critical.push([items[Math.log2(m)],x,y])
  eq(p,'Minimal',minimal);eq(p,'Component',components);eq(p,'Critical',critical)
  minima+=minimal.length
}
assert.equal(cuts(v,[],{budget:2}).status,'interrupted')
const spec={states:v,start:'a',goals:['c'],plan:[['go','b'],['go','c']]}
let routes=0
for(let m=0;m<64;m++)for(const budget of [0,1,2,3]){
  const arcs=v.flatMap((a,i)=>[['go',v[(i+1)%3]],['back',v[(i+2)%3]]]
    .filter((_,j)=>m>>(i*2+j)&1).map(([k,b])=>[a,k,b]))
  const p=repair({...spec,arcs,budget})
  const solutions=[]
  function visit(x,path){
    if(x==='c'){
      let i=0
      while(i<2&&path[i]?.[1]==='go')i++
      solutions.push({i,path});return
    }
    if(path.length<budget)for(const a of arcs)if(a[0]===x)visit(a[2],[...path,a])
  }
  visit('a',[])
  solutions.sort((a,b)=>b.i-a.i||a.path.length-b.path.length)
  const best=solutions[0],moves=new Set()
  eq(p,'Resume',best?[[best.i,v[best.i]]]:[])
  for(const {i,path} of solutions)if(i===best.i&&path.length===best.path.length)
    path.forEach((a,j)=>{if(j>=i)moves.add(JSON.stringify([j,...a]))})
  eq(p,'Choose',[...moves].map(s=>JSON.parse(s)))
  routes++
}
const broken={...spec,arcs:[['a','go','b'],['b','go','c',['key']],['a','jump','c']],budget:2}
const r=repair(broken)
eq(r,'Guard',[[1,'key']]);eq(r,'Resume',[[0,'a']]);eq(r,'Choose',[[0,'a','jump','c']])
eq(repair({...broken,budget:1}),'Limit',[[1]])
eq(repair({...broken,arcs:[['a','go','c']]}),'Effect',[[0,'b','c']])
eq(repair({...broken,plan:[]}),'WrongGoal',[[0,'a']])
eq(repair({...broken,holds:[['b','key']]}),'Keep',[[0,'go','b'],[1,'go','c']])
console.log(JSON.stringify({programs,models,masks,minima,routes}))
