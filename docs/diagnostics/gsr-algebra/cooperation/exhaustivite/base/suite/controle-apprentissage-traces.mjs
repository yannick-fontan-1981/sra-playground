import assert from 'node:assert/strict'
import {history,periods,strategies,memories as machines} from './apprentissage-traces.mjs'
const eq=(p,k,rows)=>assert.deepEqual(p(k).sort(),rows.sort(),k)
const keys=['L','R'],out=['0','1']
let prefixes=0,ambiguous=0,memories=0
for(let w=0;w<16;w++)for(const penalty of [0,1,2,6]){
  const obs=[0,1,0,1].map((x,j)=>[keys[x],out[w>>j&1]])
  const p=periods(keys,out,obs,penalty).proof
  const expected=[],prev=[]
  for(let n=1;n<=4;n++){
    const loss=keys.flatMap(()=>[Infinity,Infinity]),paths=[]
    for(let m=0;m<4**n;m++){
      let cost=0,h,prior
      for(let i=0;i<n;i++){
        prior=h;h=m>>(2*i)&3
        if(i&&prior!==h)cost+=penalty
        if(out[h>>(i%2)&1]!==obs[i][1])cost++
      }
      paths.push({cost,h,prior})
      loss[h]=Math.min(loss[h],cost)
    }
    const min=Math.min(...loss)
    if(loss.filter(c=>c===min).length>1)ambiguous++
    loss.forEach((c,h)=>{
      if(c===min)expected.push([n,h,c])
      if(n>1)for(const a of [0,1,2,3])if(paths.some(t=>t.h===h&&t.prior===a&&t.cost===c))
        prev.push([n,h,a])
    })
    prefixes++
  }
  eq(p,'Winner',expected);eq(p,'Prev',prev)
}
const drift=periods(['x'],out,[...'000111'].map(v=>['x',v]),1).proof
assert(drift('Change').some(t=>t.join()==='4,1,0'))
eq(periods(['x'],out,[...'00100'].map(v=>['x',v]),2).proof,'Winner',
  [[1,0,0],[2,0,0],[3,0,1],[4,0,1],[5,0,1]])
assert.equal(periods(keys,out,[],1,3).status,'interrupted')
const kinds=['visit','jump','noise']
for(let mask=0;mask<27;mask++){
  const events=[0,1,2].map(j=>[kinds[Math.floor(mask/3**j)%3],j+1])
  const r=history(kinds,0,events,[[2,1]])
  const matches=[]
  for(let h=0;h<8;h++){
    function last(i){
      return events.slice(0,i).reverse().find(([k])=>h>>kinds.indexOf(k)&1)?.[1]??0
    }
    for(let i=0;i<=3;i++)if(i<2||last(2)===1)matches.push([h,i,last(i)])
    memories++
  }
  eq(r.proof,'Compatible',matches)
}
eq(history(kinds,0,[['visit','A'],['noise','B'],['jump','C']],[[1,'A'],[2,'A'],[3,'A']]).proof,
  'Filter',[...Array.from({length:8},(_,h)=>kinds.flatMap((k,i)=>h>>i&1?[[0,h,k]]:[])).flat(),[1,1,'visit'],[1,3,'visit'],[1,3,'jump'],[1,5,'visit'],[1,5,'noise'],
    [1,7,'visit'],[1,7,'jump'],[1,7,'noise'],[2,1,'visit'],[2,3,'visit'],[2,3,'jump'],[3,1,'visit']])
assert.equal(history(kinds,0,[],[],4).status,'interrupted')
let automata=0
for(let w=0;w<8;w++){
  const letters=Array.from({length:3},(_,i)=>keys[w>>i&1])
  const p=machines(out,keys,letters,[[2,'1']]).proof
  const expected=[]
  for(let h=0;h<16;h++){
    let s=0
    expected.push([h,0,'0'])
    for(const [j,k] of letters.entries()){
      s=h>>(2*s+keys.indexOf(k))&1
      if(j===1&&!s)break
      expected.push([h,j+1,out[s]])
    }
    automata++
  }
  eq(p,'Compatible',expected)
}
let trials=0
for(let mask=0;mask<64;mask++){
  const rows=[0,1,2].map(j=>({family:['a','b','blind'][j],context:'x',actual:1,
    runs:[0,1].map(k=>[mask>>(j*2+k)&1,j===1&&k===0?3:1])}))
  const ms=['fast','slow'],run=rs=>strategies(ms,['x','unseen'],['blind'],rs,2)
  const {selection,audit}=run(rows)
  const scores=ms.map((_,k)=>rows.slice(0,2).filter(r=>r.runs[k][0]&&r.runs[k][1]<=2).length)
  const best=ms.filter((_,k)=>scores[k]===Math.max(...scores))
  eq(selection,'Selected',best.map(m=>['x',m]));eq(selection,'Abstain',[['unseen']])
  eq(audit,'Success',best.filter(m=>rows[2].runs[ms.indexOf(m)][0]).map(m=>[3,m]))
  eq(run(rows.slice(0,2)).selection,'Selected',selection('Selected'))
  trials++
}
console.log(JSON.stringify({prefixes,ambiguous,memories,automata,trials}))
