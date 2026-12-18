import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {priorities,standardize} from './arbitrage-ga10.mjs'

const bin=x=>x.toString(2)
function check(r,a,n,d){
  const [,,v,w]=r.scores.find(([b])=>b===a)
  assert.equal(parseInt(v,2)*d,parseInt(w,2)*n)
}
const arms=['A','B'],pre=['easy','hard']
const stable=arms.flatMap(a=>pre.map(s=>[a,s]))
const spec={arms,pre,stable,comparable:true,target:pre.map(s=>[s,'1']),kind:'trials',
  rows:stable.map(([a,s],i)=>[a,s,...[[9,10],[20,100],[80,100],[1,10]][i].map(bin)])}
const paradox=standardize(spec)
check(paradox.raw,'A',29,110);check(paradox.raw,'B',81,110)
check(paradox.adjusted,'A',11,20);check(paradox.adjusted,'B',9,20)
rows(paradox.raw.proof,'Selected',[['B']]);rows(paradox.adjusted.proof,'Selected',[['A']])
for(const variant of [{pre:pre.slice(1)},{stable:stable.slice(1)},{comparable:false},
  {rows:spec.rows.slice(1)},{rows:[['A','easy','0','0'],...spec.rows.slice(1)]},
  {rows:[['A','easy','11','1'],...spec.rows.slice(1)]}]){
  rows(standardize({...spec,...variant}).adjusted.proof,'Selected',[])
}
rows(standardize({...spec,rows:spec.rows.slice(1)}).raw.proof,'Selected',[])
const effect={...spec,arms:['A'],kind:'effects',rows:[['A','easy','1','101'],['A','hard','100','101']]}
check(standardize(effect).adjusted,'A',1,2)
check(standardize({...effect,target:[['easy','11'],['hard','1']]}).adjusted,'A',7,20)
const negative={...effect,rows:[['A','easy','-1','11']],target:[['easy','1'],['hard','0']]}
check(standardize(negative).adjusted,'A',-1,3)
rows(standardize({...negative,target:pre.map(s=>[s,'0'])}).proof,'Empty',[[]])

let ranked=0
for(const mask of seq(8))for(const m of seq(16)){
  const holds=['u','v','w'].filter((_,i)=>mask>>i&1).map(y=>[y,'safe'])
  const levels=['win','score']
  const terms=arms.flatMap((a,i)=>levels.map((p,j)=>[a,p,[bin((m>>(i*2+j)&1)*(j?100:1)),'1']]))
  const r=priorities({options:arms,results:[['A','u'],['A','v'],['B','w']],hard:['safe'],holds,levels,terms})
  const legal=arms.filter((a,i)=>i?mask&4:(mask&3)===3)
  const value=a=>{const v=m>>(a==='A'?0:2);return 2*(v&1)+(v>>1&1)}
  rows(r.proof,'Selected',legal.filter(a=>legal.every(b=>value(a)>=value(b))).map(a=>[a]))
  ranked++
}
const tie=priorities({options:arms,results:[['A','u'],['B','w']],hard:[],holds:[],levels:['x'],
  terms:[['A','x',['-1','10']],['A','x',['1','10']]]})
rows(tie.proof,'Selected',[['A'],['B']])
console.log(JSON.stringify({ranked,blocked:6,pool:'B',standardized:'A',transport:'7/20'}))
