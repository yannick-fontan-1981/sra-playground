import assert from 'node:assert/strict'
import {seq,event,history,rows} from './juge-gi03.mjs'
import {calculate,causes} from './mecanismes-ga07.mjs'
import {identify,abstraction,transport} from './lois-ga07.mjs'

const copy=(x,p)=>({x,parents:[p],rows:[[0,0],[1,1]]})
const contexts=[0,1].map(U=>({id:String(U),values:{U}}))
const spec={contexts,models:['X','U'].map(p=>({id:p,laws:[copy('X','U'),copy('Y',p)]}))}
const {actual,proof}=causes(history([event('obs',{Evidence:[['X',0]]})]),spec,
  {target:'Y',queries:[{id:'do',set:{X:1}}]})
rows(proof,'Answer',[['U','0','do',0],['X','0','do',1]])
rows(proof,'Certain',[])
const p=identify(actual,{observed:['X','Y'],target:'Y'})
assert.equal(p('Equivalent').length,4)
rows(p,'Unidentified',[['U','do'],['X','do']])
assert.deepEqual(p('Mass').filter(([,q,v])=>q==='do'&&v===1).sort(),[['U','do',1,1,2],['X','do',1,2,2]])
// Les lois jointes diffèrent même quand toutes les marges coïncident.
const models=seq(16).map(m=>({id:String(m),laws:[copy('X','U'),{
  x:'Y',parents:['X','U'],rows:seq(4).map(i=>[i&1,i>>1,m>>i&1])}]}))
const run=calculate({models,contexts},{Scenario:[[0],[1]],Force:[[1,'X',1]]})
const q=identify(run,{observed:['X','Y'],target:'Y'})
const equiv=[],pairs=[]
for(let i=0;i<16;i++)for(let j=0;j<16;j++){
  const law=m=>[m&1,m>>3&1],post=m=>(m>>1&1)+(m>>3&1)
  if(String(law(i))===String(law(j))){
    equiv.push([String(i),String(j)])
    if(post(i)!==post(j))pairs.push([String(i),String(j),1,1])
  }
}
rows(q,'Equivalent',equiv)
assert.deepEqual(q('Counter').filter(([,b,h,v])=>h===1&&v===1).sort(),pairs.sort())
const uv=[{id:'a',values:{U:1,V:0}},{id:'b',values:{U:0,V:1}}]
const twice=(x,p)=>({x,parents:[p],rows:[[0,0],[1,2]]})
const total={x:'sum',parents:['x','y'],rows:seq(3).flatMap(x=>seq(3).map(y=>[x,y,x+y]))}
const sum=calculate({contexts:uv,models:[{id:'m',laws:[copy('x','U'),copy('y','V'),total]}]},
  {Scenario:[[0],[1],[2]],replace:[[1,twice('x','U')],[2,twice('x','U')],[2,twice('y','V')]]})
const a=abstraction(sum,'sum')
rows(a,'Compatible',[['m',0],['m',2]])
rows(a,'Macro',[['m',0,1,1],['m',2,1,2]])
assert.equal(a('Counter').length,2)
const strata=['a','b','c'],units=['a','b','b','c']
let certificates=0
for(const n of seq(27)){
  const source=strata.flatMap((s,i)=>{
    const v=Math.floor(n/3**i)%3
    return v?[[s,String(v-1)]]:[]
  })
  const t=transport({strata,units,source}).proof
  const laws=seq(8).filter(h=>source.every(([s,v])=>Number(v)===(h>>strata.indexOf(s)&1)))
  const expected=[]
  for(const h of laws)for(const k of laws)for(const [i,s] of strata.entries())
    if((h^k)>>i&1)expected.push([s,h,k])
  rows(t,'Counter',expected)
  rows(t,'Total',laws.map(h=>[h,(h&1)+2*(h>>1&1)+(h>>2&1),4]))
  certificates+=expected.length
}
// Deux réponses hors support peuvent s'annuler au niveau de l'ensemble.
const r={strata:['a','b'],units:['a','b'],source:[],constraints:[{scope:['a','b'],rows:[['1','0'],['0','1']]}]}
const t=transport(r).proof
rows(t,'Identified',[[1,2]]);assert.equal(t('Counter').length,4)
rows(transport({...r,source:[['a','1']],target:[['a','0']]}).proof,'Inconsistent',[[]])
assert.equal(transport(r,2).status,'interrupted')
console.log(JSON.stringify({equivalent:equiv.length,gaps:pairs.length,certificates}))
