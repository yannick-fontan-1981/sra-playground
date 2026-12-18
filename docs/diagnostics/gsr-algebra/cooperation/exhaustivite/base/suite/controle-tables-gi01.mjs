import assert from 'node:assert/strict'
import {rows} from './juge-gi03.mjs'
import {group,concepts,determinants,partition} from './tables-gi01.mjs'
const range=n=>Array.from({length:n},(_,i)=>i)
const input={pattern:[{var:50},null,{var:50},1],keys:[1],rows:[
  [0,'a',1,1],[1,'a',1,1],[1,'a',1,1],[2,'b',2,1],[3,null,3,1],[null,'c',null,1],[1,'b',1,0]
].map((cells,i)=>({cells,sources:['s'+i]}))}
const keys=group(input)
rows(keys,'Projection',[[1,1,'a'],[3,1,'b']])
rows(keys,'Member',[[1,1],[1,2],[3,3]])
rows(keys,'Evidence',[[1,1,'s1'],[1,2,'s2'],[3,3,'s3']])
rows(keys,'Incomplete',[[4]])
rows(group({...input,keys:[]}),'Group',[[1]])
rows(group({pattern:[],keys:[],rows:[{cells:[]},{cells:[]}]}),'Group',[[0]])
rows(group({pattern:[],keys:[],rows:[]}),'Group',[])
let contexts=0,closed=0,seeds=0
for(let n=0;n<=3;n++)for(let m=0;m<=2;m++)for(let table=0;table<2**(n*m);table++){
  const data=range(n).map(i=>range(m).map(a=>!!(table>>(i*m+a)&1)))
  const attrs=h=>range(m).filter(a=>h>>a&1)
  const extent=h=>range(n).filter(i=>attrs(h).every(a=>data[i][a]))
  const closure=h=>range(m).filter(a=>extent(h).every(i=>data[i][a]))
  const fixed=range(2**m).filter(h=>closure(h).length===attrs(h).length)
  for(let h=0;h<2**m;h++){
    const c=concepts({rows:data,attributeCount:m,seed:attrs(h)})
    assert.deepEqual(c.closure.closed,closure(h));assert.deepEqual(c.closure.extent,extent(h))
    seeds++
    if(h)continue
    const lattice=c.lattice
    const at=range(lattice.count).map(i=>lattice.keys.filter(([j])=>i===j).reduce((v,[,a])=>v|1<<a,0))
    assert.deepEqual([...at].sort(),fixed.sort())
    rows(k=>lattice[k],'order',at.flatMap((x,i)=>at.flatMap((y,j)=>(x&y)===x?[[i,j]]:[])))
    rows(k=>lattice[k],'objects',at.flatMap((x,i)=>extent(x).map(j=>[i,j])))
    contexts++;closed+=fixed.length
  }
}
const contranominal={attributeCount:4,seed:[],rows:range(4).map(i=>range(4).map(j=>i!==j))}
assert.equal(concepts(contranominal,16).lattice.count,16)
assert.equal(concepts(contranominal,15).status,'interrupted')
const cube=range(8).map(m=>range(3).map(i=>m>>i&1))
let determinantsChecked=0
for(let f=0;f<256;f++){
  const target=range(8).map(i=>f>>i&1)
  const p=determinants({rows:cube,attributes:['a','b','c'],target}).proof
  const expected=range(8).filter(m=>target.every((x,i)=>target.every((y,j)=>x===y||((i^j)&m))))
  rows(p,'Determinant',expected.map(m=>[m]))
  rows(p,'Minimal',expected.filter(m=>!expected.some(k=>m!==k&&(k&m)===k)).map(m=>[m]))
  determinantsChecked+=8
}
const partial=determinants({rows:[[1],[null]],attributes:['a'],target:[0,1]}).proof
rows(partial,'Unknown',[[1]]);rows(partial,'Refuted',[[0]])
const items=['a','b','c']
const eq=partition({items,must:[['a','b'],['b','c']],apart:[['a','c']]}).proof
rows(eq,'Impossible',[[]])
rows(partition({items:[]}).proof,'Least',[[0]])
const features={labels:[0,0,0],attributes:['u','v'],rows:[[0,0],[1,1],[0,1]]}
const p=partition({items,features,apart:[['a','b']]}).proof
rows(p,'Minimal',[[1],[2]]);rows(p,'Incomparable',[[]])
const fixed=partition({items,features,edges:[['a','go','c'],['c','go','a']]}).proof
rows(fixed,'Least',[[1]])
assert(fixed('Gap').length)
assert.equal(partition({items},26).status,'interrupted')
let valid=0
for(let m=0;m<27;m++){
  const next=range(3).map(i=>Math.floor(m/3**i)%3)
  const r=partition({items,edges:next.map((j,i)=>[items[i],'go',items[j]])})
  const parts=[[0,0,0],[0,1,0],[0,0,2],[0,1,1],[0,1,2]]
  const good=parts.filter(a=>a.every((x,i)=>a.every((y,j)=>x!==y||a[next[i]]===a[next[j]])))
  rows(r.proof,'Valid',good.map(([x,y,z])=>[x+3*y+9*z]))
  valid+=good.length
}
console.log(JSON.stringify({contexts,seeds,closed,determinantsChecked,partitions:valid}))
