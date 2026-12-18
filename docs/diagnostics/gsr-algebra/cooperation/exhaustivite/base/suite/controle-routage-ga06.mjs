import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {dispatch,norms} from './routage-ga06.mjs'

const inputs=['raw','pose'],question='plan'
const modules=[
  {id:'track',needs:['raw'],gives:['pose']},
  {id:'predict',needs:['pose'],gives:['plan']},
  {id:'loop',needs:['plan'],gives:['pose']}
]
const subsets=xs=>seq(2**xs.length).map(m=>xs.filter((_,i)=>m>>i&1))
const subset=(a,b)=>a.length<b.length&&a.every(x=>b.includes(x))
const key=(xs,ys)=>JSON.stringify([xs.slice().sort(),ys.slice().sort()])
let cases=0,routes=0
for(const known of subsets(inputs))for(const extra of subsets(inputs))for(const ops of subsets(modules)){
  const p=dispatch({known,question,inputs:extra,modules:ops}).proof
  const all=[]
  for(const xs of subsets(extra))for(const ys of subsets(ops)){
    const facts=new Set([...known,...xs])
    for(let i=0;i<ys.length;i++)for(const m of ys)
      if(m.needs.every(x=>facts.has(x)))for(const y of m.gives)facts.add(y)
    if(facts.has(question))all.push([xs,ys])
  }
  const minimal=all.filter(([x,y])=>!all.some(([a,b])=>subset(a,x)||a===x&&subset(b,y)))
  const expected=minimal.map(([x,y])=>key(x,y.map(m=>m.id))).sort()
  const got=p('Route').map(([h])=>key(p('Request').filter(([q])=>q===h).map(([,x])=>x),
    p('Use').filter(([q])=>q===h).map(([,x])=>x))).sort()
  assert.deepEqual(got,expected)
  assert.equal(!expected.length,!!p('Impossible').length)
  cases++;routes+=got.length
}
const request={known:['raw'],question,modules}
const p=dispatch(request).proof
assert.deepEqual(p('Call').map(([,a])=>a),['track'])
assert.deepEqual(p('Depends').map(([,a,x])=>[a,x]),[['predict','pose']])
assert.equal(dispatch(request,2).status,'interrupted')
const both=dispatch({known:['raw'],question,modules:[...modules,
  {id:'other',needs:['raw'],gives:['flag']},{id:'and',needs:['flag','pose'],gives:['plan']}]}).proof
assert.equal(both('Route').length,2)
assert.equal(dispatch({known:['plan'],question,modules:[]}).proof('Route').length,1)

let policies=0,choices=0
const options=['rush','wait']
for(const permit of subsets(options))for(const ban of subsets(options))
for(const safe of subsets(options))for(const kept of subsets(options)){
  const n=norms({options,results:options.map(a=>[a,a]),permit,ban,due:['promise'],hard:['safe'],
    holds:[...safe.map(a=>[a,'safe']),...kept.map(a=>[a,'promise'])],prefer:[['rush','wait']]})
  const expected=options.filter(a=>permit.includes(a)&&!ban.includes(a)&&kept.includes(a)&&safe.includes(a))
  rows(n,'Choose',expected.slice(0,1).map(a=>[a]))
  rows(n,'Conflict',permit.filter(a=>ban.includes(a)).map(a=>[a]))
  policies++;choices+=+!!expected.length
}
const less=norms({options:[...options,'fly'],results:[['rush','ok'],['rush','bad'],['wait','ok']],
  permit:[...options,'fly'],hard:['safe'],holds:[['ok','safe']],prefer:[['rush','wait']]})
rows(less,'Choose',[['wait']]);rows(less,'Unavailable',[['fly']])
rows(less,'Unsafe',[['rush','bad','safe']])
const cycle=norms({options,results:options.map(a=>[a,a]),permit:options,prefer:[options,options.slice().reverse()]})
rows(cycle,'InvalidOrder',[[]]);rows(cycle,'Choose',[])
console.log(JSON.stringify({cases,routes,policies,choices}))
