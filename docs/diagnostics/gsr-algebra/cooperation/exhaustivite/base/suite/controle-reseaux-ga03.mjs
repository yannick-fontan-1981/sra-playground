import assert from 'node:assert/strict'
import {seq,rows} from './juge-gi03.mjs'
import {network,invariant,reductions} from './reseaux-ga03.mjs'
import {normalize} from './mots-ga03.mjs'

let translations=0,systems=0,lemmas=0
for(const mask of seq(16)){
  const colors=seq(4).map(i=>mask>>i&1),grid=[colors.slice(0,2),colors.slice(2)]
  for(const law of [[],[[4]],[[8,'same']],[[4,1],[8,0]],[[8],[4,'same'],[4,0]]]){
    const p=network(grid,law)
    const pairs=[]
    for(const x of seq(4)){
      let frontier=[x]
      for(const [mode,t] of law)frontier=seq(4).filter(y=>frontier.some(u=>{
        const distance=Math.abs(y%2-u%2)+Math.abs((y>>1)-(u>>1))
        return distance>0&&(distance===1||mode===8)&&(t===undefined||colors[y]===(t==='same'?colors[u]:t))
      }))
      for(const y of frontier)pairs.push([x,y])
    }
    rows(p,'Result',pairs);translations++
  }
}
for(const mask of seq(512)){
  const ids=['a','b','c']
  const adj=seq(3).map(i=>seq(3).filter(j=>mask>>(3*i+j)&1))
  const edges=adj.flatMap((js,i)=>js.map(j=>[ids[i],ids[j]]))
  const p=reductions(ids,edges)
  const reach=adj.map((_,i)=>{
    const seen=new Set([i])
    for(const j of seen)for(const k of adj[j])seen.add(k)
    return [...seen]
  })
  const confluent=xs=>xs.every(i=>xs.every(j=>reach[i].some(k=>reach[j].includes(k))))
  const terminating=adj.every((js,i)=>js.every(j=>!reach[j].includes(i)))
  rows(p,'Termination',terminating?[[]]:[])
  rows(p,'LocalConfluence',adj.every(confluent)?[[]]:[])
  rows(p,'Confluence',reach.every(confluent)?[[]]:[])
  rows(p,'Normal',reach.flatMap((js,i)=>js.filter(j=>!adj[j].length).map(j=>[ids[i],ids[j]])))
  systems++
  if(mask%8===0){
    const spec={size:3,initial:[0],actions:['a'],safe:[0,1],responses:adj.map((js,i)=>[i,'a',js])}
    const z=invariant(spec)
    assert.deepEqual(z.lemma.sort(),reach[0].sort())
    rows(z.check,'Verified',reach[0].includes(2)?[]:[[]])
    rows(invariant(spec,[0]).check,'Verified',adj[0].some(j=>j!==0)?[]:[[]])
    lemmas++
  }
}
const branch=[['a','b'],['a','c']],terms=['a','b','c','d']
rows(reductions(terms,branch),'Confluence',[])
rows(reductions(terms,[...branch,['b','d'],['c','d']]),'Confluence',[[]])
const loop=reductions(terms,[['a','b'],['b','a'],['a','c'],['b','d']])
rows(loop,'LocalConfluence',[[]]);rows(loop,'Confluence',[]);rows(loop,'Termination',[])
rows(invariant({size:1,initial:[0],actions:['a'],safe:[0],responses:[]}).check,'Verified',[])

const spec={states:['s','t','u'],alphabet:['a','b','c'],labels:[0,0,1],
  delta:[['t','s','s'],['s','u','t'],['u','u','u']],
  rules:[[['a'],[]],[['a','a'],[]],[['c'],[]]],word:['a','a','c']}
// Les trois sorties après a concordent avec le mot vide, le suffixe b sépare s et t.
const z=normalize(spec)
rows(z.proof,'Safe',[[1],[2]])
assert.deepEqual(z.normal,[[]])
assert.equal(normalize(spec,1).status,'interrupted')
assert.throws(()=>normalize({...spec,rules:[[['a'],['b']]]}))
const split=normalize({...spec,labels:[1,1,1],word:['a','b','c'],rules:[[['a','b'],['a']],[['b','c'],['b']]]})
assert.deepEqual(split.normal.sort(),[['a'],['a','c']])
rows(split.graph,'Confluence',[])
console.log(JSON.stringify({translations,systems,lemmas,words:2}))
