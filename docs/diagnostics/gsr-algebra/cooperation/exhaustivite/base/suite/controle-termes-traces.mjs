import assert from 'node:assert/strict'
import {terms,records} from './termes-versions.mjs'
import {explain,replay} from './demonstrations.mjs'
const eq=(p,k,rows)=>assert.deepEqual(p(k).sort(),rows.sort(),k)
const signature=[['a',[],'obj'],['b',[],'obj'],['2',[],'name'],['two',[],'num'],['truth',[],'bool'],
  ['p',['obj','obj'],'bool'],['not',['bool'],'bool'],['f',['obj'],'obj'],['q',['obj'],'obj']]
const trees=['a','b','2','two',{variable:'a'},['p','a','b'],['p','b','a'],['p','a'],
  ['p','a','2'],'truth',['f','a'],['f','b'],['q','a'],['q','b'],['q','a']]
const opts={signature,trees,variables:[['a','obj']],opaque:['q']}
const t=terms(opts)
eq(t,'Invalid',[[7],[8]])
eq(t,'Atom',[[5,'p',2],[6,'p',2],[9,'truth',0]])
assert(!t('Equal').some(([i,j])=>i!==j&&i!==12&&i!==14))
eq(terms({...opts,equal:[[2,3]]}),'Rejected',[[2,3]])
const u=terms({...opts,equal:[[0,1]]})
for(const [i,j,ok] of [[5,6,true],[10,11,true],[12,13,false],[12,14,true],[0,4,false]])
  assert.equal(u('Equal').some(([x,y])=>x===i&&y===j),ok)
const flat=['a','b',['f','a'],['f','b'],['f',['f','a']],['f',['f','b']]]
// Fermeture par fusion de classes à la place de la saturation relationnelle.
let congruences=0
for(let mask=0;mask<64;mask++){
  const equal=[[0,1],[0,2],[1,3],[2,3],[2,5],[4,5]].filter((_,j)=>mask>>j&1)
  const cls=flat.map((_,i)=>i)
  const join=(x,y)=>{const a=cls[x],b=cls[y];cls.forEach((v,i)=>{if(v===a)cls[i]=b})}
  equal.forEach(([x,y])=>join(x,y))
  for(let n=0;n<6;n++)for(let i=0;i<4;i++)for(let j=0;j<i;j++)if(cls[i]===cls[j])join(i+2,j+2)
  eq(terms({trees:flat,signature,equal}),'Equal',cls.flatMap((a,i)=>cls.flatMap((b,j)=>a===b?[[i,j]]:[])))
  congruences++
}
const archive={ticks:[0,1,2,3],asOf:2,versions:[{id:'v',parents:[]},{id:'fork',parents:[]}],head:'v',scope:'s'}
const events=[0,1,2,3,1].map((revision,i)=>({id:String(i),version:i===4?'fork':'v',scope:'s',
  revision,term:i===2?'truth':['not',['p','a','b']],quote:i!==2,refs:i===2?['1','3']:[]}))
const map=signature.map(([f])=>[f,'_'+f])
const target={to:'w',decl:signature.map(([f,...r])=>['_'+f,...r]),map}
const run=options=>records({...archive,events,signature},{...target,...options})
const p=run({})
eq(p,'Fail',[]);eq(p,'Follow',[['1','2']]);eq(p,'Assert',[['2',8]])
eq(p,'Total',[[0,2],[1,2],[2,0]])
assert.equal(p('Object').length,3)
const labels=new Map(p('Fun'))
eq(p,'Back',p('Move').map(([e,v,w,x,g])=>{
  assert.equal(g,'_'+labels.get(x));return [e,w,v,x,labels.get(x)]
}))
assert.equal(p('Move').length,9)
for(const options of [{map:map.slice(1)},{map:[...map,['a','_b']]},
  {map:map.map(([f,g])=>[f,f==='a'?'_b':f==='b'?'_two':f==='two'?'_a':g])}]){
  const r=run(options);eq(r,'Fail',[[]]);eq(r,'Move',[])
}

const x={var:'x'},y={var:'y'},z={var:'z'}
const path={head:['r',x,z],body:[['e',x,y],['e',y,z]]}
const domain=['a','b','c']
const journal={...archive,events:events.map((e,i)=>({...e,domain,
  facts:[['e','a','b'],...(i===1?[['e','b','c']]:[])]}))}
const versions=[{id:'old',rules:[]},{id:'new',rules:[path]}]
const out=replay(journal,versions)
assert.equal(out.runs.length,6)
for(const {version,id,proof} of out.runs){
  const rs=proof('Answer').filter(([, ,p])=>p==='r')
  assert.equal(rs.length,Number(id==='1'&&version==='new'))
  for(const [k,h] of rs)assert.deepEqual(proof('Value').filter(([a,b])=>a===k&&b===h).sort().map(r=>r.at(-1)),['a','c'])
}
assert.equal(replay(journal,versions,2).status,'interrupted')
const steps=[
  {id:'1',atom:['e','a','b']},{id:'2',atom:['e','b','a']},{id:'noise',atom:['e','b','c']},
  {id:'3',atom:['r','a','a'],rule:path,uses:['1','2']},
  {id:'4',atom:['goal','a'],rule:{head:['goal',x],body:[['r',x,'a']]},uses:['3']}]
const demo={steps,domain,goal:'4'},d=explain(demo).proof
eq(d,'Premise',[['1'],['2']]);eq(d,'Constant',[['2',2,'a']])
assert(d('Parameter').some(([s,i,t,j])=>s==='1'&&i===2&&t==='2'&&j===1))
assert(!d('Parameter').some(([s,i,t,j])=>s==='1'&&i===1&&t==='2'&&j===2))
eq(explain({...demo,steps:steps.filter(s=>s.id!=='1')}).proof,'Invalid',[['4']])
eq(explain({...demo,steps:steps.map(s=>s.id==='2'?{...s,atom:['e','c','a']}:s)}).proof,'Invalid',[['4']])
eq(explain({domain,goal:'x',steps:[{id:'x',atom:['p'],rule:{head:['p'],body:[['p']]},uses:['x']}]}).proof,'Invalid',[['x']])
assert.equal(explain(demo,1).status,'interrupted')
console.log(JSON.stringify({congruences,migrated:p('Move').length,episodes:out.runs.length,used:d('Premise').length}))
