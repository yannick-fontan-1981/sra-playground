import assert from 'node:assert/strict'
import {search,announcement,announcements as announced} from './modeles-gi03.mjs'
import {seq,rows,event,history} from './juge-gi03.mjs'

const nodes=seq(3),abc=['x','y','z'],cost=[2,1,1]
const save=(id,q,m,front,back)=>event(id,{Snapshot:[[m,q]],
  Forward:front.map(x=>[x]),Reverse:back.map(x=>[x])})
const entry=nodes.map(i=>event(abc[i],{Entry:[['m','q',i,cost[i]]]}))
let machines=0,fronts=0
for(let n=0;n<27;n++)for(let mask=0;mask<8;mask++){
  const delta=nodes.map(i=>Math.floor(n/3**i)%3),obs=nodes.map(i=>String(mask>>i&1))
  const spec={size:3,actions:['a'],responses:delta.map((y,x)=>[x,'a',[y]]),initial:[0],observations:obs}
  const {proof:p}=search(history(entry),spec,'m','q')
  // Énumérer toutes les observations du suffixe jusqu'à répétition de la paire.
  function equal(x,y){
    const seen=new Set()
    while(!seen.has(x*3+y)){
      if(obs[x]!==obs[y])return false
      seen.add(x*3+y)
      x=delta[x];y=delta[y]
    }
    return true
  }
  const dom=[],keep=[]
  for(const i of nodes){
    const same=nodes.filter(j=>equal(i,j))
    const better=same.filter(j=>cost[j]<cost[i])
    if(!better.length)keep.push([abc[i],same[0]])
    for(const j of better)dom.push([abc[j],abc[i]])
  }
  rows(p,'Keep',keep)
  rows(p,'Dominates',dom)
  machines++
}
for(let m=0;m<512;m++){
  const edges=nodes.map(i=>nodes.filter(j=>m>>(i*3+j)&1))
  const spec={size:3,actions:['a'],responses:edges.map((ys,x)=>[x,'a',ys]),initial:[0],observations:abc}
  const front=nodes.filter(i=>m>>i&1),back=nodes.filter(i=>m>>(3+i)&1)
  const archive=history([save('s','q','m',front,back),save('old','q','n',[0],[0]),
    save('other','p','m',[0],[0]),save('two','q','m',[0],[2])])
  const {proof:p}=search(archive,spec,'m','q')
  const meet=[],connect=[],disjoint=[]
  for(const [id,xs,ys] of [['s',front,back],['two',[0],[2]]]){
    for(const x of xs)for(const y of ys){
      if(x===y)meet.push([id,x])
      if(x===y||edges[x].includes(y)||edges[x].some(u=>edges[u].includes(y)))connect.push([id,x,y])
    }
    if(!connect.some(([k])=>k===id))disjoint.push([id])
  }
  rows(p,'Disjoint',disjoint)
  rows(p,'Meet',meet)
  rows(p,'Connect',connect)
  if(!m)assert.equal(search(archive,{...spec,responses:[]},'m','q').status,'unknown')
  fronts+=2
}

const signals=['000','001','010','011','012']
const moore=['and','p',['not',['K','a','p']]]
const formulas=['p',moore,['not',moore],['K','b',moore],['or',['K','a','p'],['K','b',['not','p']]],
  ['and','p',['not',['K','a',['K','b','p']]]],['everyone','p'],['common','p']]
let announcements=0
for(const a of signals)for(const b of signals)for(let mask=0;mask<8;mask++)for(const formula of formulas){
  const signals={a,b}
  const truth=(f,x,worlds)=>{
    if(f==='p')return !!(mask>>x&1)
    const [op,u,v]=f,val=g=>truth(g,x,worlds)
    if(op==='and')return val(u)&&val(v)
    if(op==='or')return val(u)||val(v)
    if(op==='not')return !val(u)
    const see=(x,y)=>a[x]===a[y]||b[x]===b[y]
    if(op==='K')return worlds.every(y=>signals[u][x]!==signals[u][y]||truth(v,y,worlds))
    return worlds.every(y=>!(see(x,y)||op==='common'&&worlds.some(z=>see(x,z)&&see(z,y)))||truth(u,y,worlds))
  }
  const keep=nodes.filter(x=>truth(formula,x,nodes))
  const spec={size:3,agents:[['a',[...a]],['b',[...b]]],atoms:['p'],facts:nodes.filter(x=>mask>>x&1).map(x=>['p',x]),formula}
  const r=announcement(spec)
  rows(r.proof,'After',keep.map(x=>[x,+truth(formula,x,keep)]))
  rows(r.prior,'Refused',nodes.filter(x=>!keep.includes(x)).map(x=>[x]))
  announcements++
}
const tiny={size:2,agents:[['a',['x','x']]],atoms:['p'],facts:[['p',0]],formula:moore}
rows(announcement(tiny).proof,'Changed',[[0]])
rows(announcement(tiny,false).proof,'After',[[0,1],[1,0]])
const pending=event('public',{},{announcement:tiny,revision:3})
assert.equal(announced(history([pending],{asOf:2})).size,0)
rows(announced(history([pending])).get('public').proof,'Changed',[[0]])
const simple={size:3,observations:['v','v','v'],initial:[0],actions:[],responses:[],goals:[0]}
rows(search(history(entry),simple,'m','q').proof,'Keep',[['x',0],['y',1],['z',1]])
assert.throws(()=>search(history([event('s',{Snapshot:[['m','q']],Forward:[]})]),simple,'m','q'),/incomplet/)
assert.throws(()=>search(history([save('s','q','m',[9],[])]),simple,'m','q'),/hors modèle/)
console.log(JSON.stringify({machines,fronts,announcements}))
