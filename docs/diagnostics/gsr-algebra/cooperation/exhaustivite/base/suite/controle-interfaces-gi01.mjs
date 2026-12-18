import assert from 'node:assert/strict'
import {coherence,hom,granularity} from './interfaces-gi01.mjs'

const actors=['x','y','z'],separate=[['a','b'],['a','c'],['b','c']]
const base={entities:actors,anchors:['k'],trigger:[{scope:['k'],rows:[['x'],['y']]}],
  roles:['a','b','c'],separate,requirements:['a','b','c'].map(v=>({scope:['k',v],
    rows:[['x','x'],['x','y'],['y','x'],['y','y'],['y','z']]}))}
const c=coherence(base).proof
assert.equal(c('Match').length,6)
assert.equal(c('Deficit').length,1)
assert(c('Witness').every(([,h,v,x])=>v!=='k'||x==='y'))
assert.equal(coherence({...base,separate:[]}).proof('Match').length,35)
assert.equal(coherence({...base,trigger:[{scope:['k'],rows:[]}]}).proof('Inactive').length,1)
assert.equal(coherence({entities:[],anchors:[],trigger:[],roles:['v'],requirements:[]}).proof('Deficit').length,1)
assert.equal(coherence(base,20).status,'interrupted')

const left=['a','b'],right=['x','y']
const pairs=xs=>xs.flatMap(x=>xs.map(y=>[x,y]))
const graph=(xs,m)=>pairs(xs).filter((_,i)=>m>>i&1)
let maps=0,checks=0
for(let i=0;i<16;i++)for(let j=0;j<16;j++){
  const s=graph(left,i),t=graph(right,j)
  const p=hom({left,right,source:s.map(e=>['p',...e]),target:t.map(e=>['q',...e]),symbols:[['p','q']],
    shared:[['a','x']]}).proof
  const expected=pairs(right).filter(([x,y])=>{
    const d={a:x,b:y}
    return x==='x'&&s.every(([a,b])=>t.some(([u,v])=>d[a]===u&&d[b]===v))
  })
  const got=p('Map').map(([h])=>{
    assert.equal(p('Via').filter(([k])=>k===h).length,s.length)
    return p('Send').filter(([k])=>k===h).sort().map(r=>r[2])
  })
  assert.deepEqual(got.sort(),expected.sort())
  maps+=got.length;checks++
}
const empty={left:[],right:[],source:[['p']],target:[['q']],symbols:[['p','q']]}
assert.equal(hom(empty).proof('Map').length,1)
assert.equal(hom({...empty,target:[]}).proof('Map').length,0)
assert.equal(hom({...empty,left}).proof('Map').length,0)

const items=['x','y','z'],labels=[0,0,1]
let merged=0
for(let m=0;m<27;m++){
  const next=items.map((_,i)=>Math.floor(m/3**i)%3),edges=items.map((x,i)=>[x,'step',items[next[i]]])
  const p=granularity({items,labels,edges}).proof
  const possible=labels[next[0]]===labels[next[1]]
  assert.equal(p('Least').length,1)
  assert.equal(p('Block').some(([,x,y])=>x==='x'&&y==='y'),possible)
  merged+=+possible
}
const scene={items,labels,edges:[['x','go','z'],['y','go','x']]}
assert.equal(granularity({...scene,must:[['x','y']]}).proof('Impossible').length,1)
assert.equal(granularity({...scene,columns:{attributes:[],rows:[[],[],[]]}}).proof('Impossible').length,1)
assert.equal(granularity({...scene,columns:{attributes:['bit'],rows:[[0],[1],[0]]}}).proof('Least').length,1)
console.log(JSON.stringify({checks,maps,merged,matches:c('Match').length}))
