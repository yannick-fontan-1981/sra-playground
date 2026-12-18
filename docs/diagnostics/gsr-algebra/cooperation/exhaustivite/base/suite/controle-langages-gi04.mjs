import assert from 'node:assert/strict'
import {grammars,widen,refine} from './langages-gi04.mjs'
import {parse} from './derivations-gi04.mjs'
const eq=(p,k,r)=>assert.deepEqual(p(k).sort(),r.sort(),k)
const ext=widen([[0,0],[0,1],[1,0],[1,1],[0,1]],[0,1,null,0,1])
eq(ext.proof,'Upgrade',[[]]);eq(ext.proof,'Ask',[[2]])
eq(widen([[1],[1]],[1,0]).proof,'Inconsistent',[[0,1]])
eq(widen([[0],[1]],[0,1]).proof,'Upgrade',[])
let tests=0,queries=0
const words=['','x','y','xy','yx','xyy']
for(let m=0;m<8;m++){
  const samples=words.slice(0,3).map((w,i)=>[w,m>>i&1])
  const p=grammars({alphabet:['x','y'],states:2,samples,queries:words.slice(3)}).proof
  const minimal=m===0||m===7?1:2
  const models=[],possible=[new Set(),new Set(),new Set()]
  for(let delta=0;delta<16;delta++)for(let f=0;f<4;f++){
    function read(w){
      let state=0
      for(const k of w)state=delta>>(2*state+Number(k==='y'))&1
      return f>>state&1
    }
    if(minimal===1&&(delta&3))continue
    if(!samples.every(([w,b])=>read(w)===b))continue
    models.push([delta,f])
    words.slice(3).forEach((w,i)=>possible[i].add(read(w)))
  }
  eq(p,'Model',models)
  eq(p,'Outside',minimal===2?[[]]:[])
  eq(p,'Ask',possible.flatMap((s,i)=>s.size===2?[[i+3]]:[]))
  eq(p,'Certain',possible.flatMap((s,i)=>s.size===1?[[i+3,[...s][0]]]:[]))
  tests+=models.length;queries+=3
}
const samples=Array.from({length:7},(_,i)=>['x'.repeat(i),Number(i%3===0)])
const future=Array.from({length:12},(_,i)=>'x'.repeat(i+7))
const spec={alphabet:['x'],states:3,old:2,samples,queries:future}
const g=grammars(spec).proof
eq(g,'Outside',[[]]);eq(g,'Minimal',[['2']])
eq(g,'Certain',future.map((w,i)=>[7+i,Number(w.length%3===0)]))
for(const [h,m] of g('Model')){
  assert(g('Latent').some(([a,b,p,q])=>h===a&&m===b&&p===1&&q===2))
  const end=i=>g('End').find(([a,j])=>a===h&&j===i)[2]
  assert(g('Suffix').some(([a,b,x,y,k])=>a===h&&b===m&&x===end(1)&&y===end(2)&&k==='x'))
}
eq(grammars({...spec,states:2}).proof,'Exhausted',[[]])
assert.equal(grammars(spec,5).status,'interrupted')
const grammar={read:[['L','land'],['B','board'],['S','sail']],rules:[['L','B','S'],['L','L','L']]}
const edges=[[0,'board',1,['boat']],[1,'sail',2],[0,'land',2,['bridge']],[2,'land',2]]
let plans=0
for(let mask=0;mask<4;mask++){
  const facts=['boat','bridge'].flatMap((f,i)=>mask>>i&1?[[0,f]]:[])
  const {proof,forest}=refine(grammar,{edges,facts,task:'L',start:0,goals:[2],horizon:4})
  const expected=new Set()
  function visit(x,path){
    if(x===2&&parse(grammar,path,'L'))expected.add(path.length)
    if(path.length===4)return
    for(const [u,a,v,need=[]] of edges)if(x===u&&need.every(k=>facts.some(([z,f])=>z===x&&f===k)))visit(v,[...path,a])
  }
  visit(0,[])
  eq(proof,'Plan',[...expected].map(n=>['L',0,2,n]))
  for(const n of expected)assert.equal(forest.extract(['L',0,2,n]).length,n)
  plans+=expected.size
}
console.log(JSON.stringify({tests,queries,periodModels:g('Model').length,unseen:g('Certain').length,plans}))
