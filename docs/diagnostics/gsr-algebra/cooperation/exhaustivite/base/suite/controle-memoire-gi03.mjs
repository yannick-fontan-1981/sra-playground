import assert from 'node:assert/strict'
import {changes,recall,repair} from './memoire-gi03.mjs'
import {seq,rows,event,history} from './juge-gi03.mjs'

const versions=[['v'],['l','v'],['r','v'],['m','l','r']].map(([id,...parents])=>({id,parents}))
const events=versions.flatMap(({id:version},revision)=>['a','b'].map(scope=>
  event(scope+version,{},{scope,version,revision,claims:['p']})))
let indexes=0
for(const {id:head} of versions)for(const asOf of seq(5))for(const scopes of [[],['a'],['b'],['a','b']]){
  const {p}=history(events,{versions,head,asOf,scopes})
  rows(p,'Index',events.filter(e=>scopes.includes(e.scope)&&e.revision<=asOf&&
    ['v',head,'m'===head?'l':'','m'===head?'r':''].includes(e.version))
    .map(e=>[e.scope,'local','p',e.id,e.version,e.revision]))
  indexes++
}

// Toutes les relations de deux occurrences vers trois, y compris la relation vide.
const Old=[[0],[1]],New=[[2],[3],[4]],edges=Old.flatMap(([x])=>New.map(([y])=>[x,y]))
for(let m=0;m<64;m++){
  const Link=edges.filter((_,i)=>m>>i&1)
  const p=changes(history([event('e',{Old,New,Link})]))
  for(const [col,vs,zero,many] of [[0,Old,'Gone','Split'],[1,New,'Born','Merge']]){
    const count=x=>Link.filter(pair=>pair[col]===x).length
    for(const [k,test] of [[zero,n=>!n],[many,n=>n>1]])
      rows(p,k,vs.filter(([x])=>test(count(x))).map(([x])=>['e',x]))
  }
}
const graph=changes(history([event('a',{Old,New,Link:edges,Group:[[0,'g'],[1,'g'],[1,'h']],
  Member:[[0,'g','x'],[1,'g','h'],[1,'h','y']]}),
  event('b',{Old:New,New:[[5]],Link:[[3,5]]})]))
rows(graph,'Joined',[['a','g','h'],['a','g','y']])
rows(graph,'Left',[['a','g','x']])
rows(graph,'Persists',[['a','g']])
rows(graph,'From',[...edges,[0,5],[1,5],[3,5]].map(r=>['a',...r]))

const trial=(id,t,a,b,more={},meta={})=>event(id,{Origin:[['foreign']],Step:[[t,a,b]],
  Need:[['right','push']],...more},meta)
const query={context:[['right','push']],want:[[0,1]],ask:['open'],exclude:['home']}
let segments=0
for(let mask=0;mask<32;mask++)for(let allowed=0;allowed<16;allowed++){
  const xs=seq(5).map(i=>mask>>i&1)
  const steps=seq(4).map(i=>trial(String(i),i,xs[i],xs[i+1],{
    Follow:i?[[String(i-1)]]:[],Label:xs[i+1]?[['open']]:[],
    Need:[['right',allowed>>i&1?'push':'pull']]}))
  const p=recall(history(steps),query)
  const hits=[],focus=[]
  for(let i=0;i<4;i++)for(let j=i;j<4;j++){
    if(j>i&&xs[j+1])focus.push([String(i),String(j)])
    if(xs[i]===0&&xs[j+1]===1&&seq(j-i+1).every(t=>allowed>>(i+t)&1))hits.push([i,j])
  }
  rows(p,'Focus',focus)
  rows(p,'Hit',hits.map(r=>r.map(String)))
  rows(p,'Best',hits.filter(([i,j])=>!hits.some(([x,y])=>x>=i&&y<=j&&(x>i||y<j))).map(r=>r.map(String)))
  segments++
}
const tries=[trial('mine',0,0,1,{Origin:[['home']]}),trial('copy',0,0,1,{Copy:[['mine']]}),
  trial('again',0,0,1,{Copy:[['copy']]}),trial('bad',1,0,0,{Failed:[[1,'blocked']]}),
  trial('ok',2,0,1),trial('missing',0,0,1,{Copy:[['later']]}),trial('later',3,0,1,{},{revision:4})]
const p=recall(history(tries,{asOf:3}),query)
rows(p,'Recall',[['ok'],['bad']])
rows(p,'Failure',[['bad','bad',0,'blocked']])
rows(p,'Best',[['ok','ok']])
rows(recall(history(tries),{...query,ban:[['a','local']]}),'Recall',[])
rows(recall(history(tries),{...query,context:[]}),'Recall',[])
assert.throws(()=>history([tries[0],tries[0]]))

assert.throws(()=>changes(history([event('a',{Old,New})])),/incomplet/)
// Plusieurs actions nécessaires. L'étape centrale ne doit pas disparaître.
const chain=[trial('start',0,0,2),trial('middle',1,2,3,{Follow:[['start']]}),
  trial('end',2,3,1,{Follow:[['middle']]})]
rows(recall(history(chain),query),'Part',chain.map(({id})=>['start','end',id]))
rows(recall(history([chain[0],chain[2]]),query),'Hit',[])
const duplicate=trial('elsewhere',0,0,1,{},{scope:'b'})
rows(recall(history([...tries,duplicate],{scopes:['a','b']}),{...query,ban:[['a','local']]}),
  'Best',[['elsewhere','elsewhere']])
let debts=0
for(const delivery of [-1,1,2,3])for(const notice of [-1,1,3,4])for(const covered of [-1,1,2,4]){
  const at=t=>t<0?[]:[['d',t]]
  const r=repair(history([event('e',{Due:at(2),Delivered:at(delivery),Notice:at(notice),Covered:at(covered)})]))
  const fault=delivery>2||delivery<0&&covered>=2
  for(const [k,b] of [['Obligation',fault],['Paid',fault&&notice>2],['Pending',fault&&notice<=2&&covered===4],
    ['Unknown',delivery<0&&!fault]])rows(r,k,b?[['a','d']]:[])
  debts++
}
console.log(JSON.stringify({indexes,lineages:64,segments,debts}))
