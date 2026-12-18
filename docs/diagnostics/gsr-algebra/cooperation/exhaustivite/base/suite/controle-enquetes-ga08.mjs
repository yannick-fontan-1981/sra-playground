import assert from 'node:assert/strict'
import {rows,seq} from './juge-gi03.mjs'
import {investigate,learn} from './enquetes-ga08.mjs'

function room(bit){
  let ready=false
  return {mode:'live',session:'room',start:'closed',send(q){
    assert(!('predictions' in q))
    if(q.action==='prepare'){ready=true;return {...q,executed:q.action,reading:'ready'}}
    assert(ready&&q.action==='test')
    return {...q,executed:q.action,reading:bit}
  }}
}
const spec={states:['x','y','l','r'],initial:['x','y'],commands:[['prepare',1],['test',2]],
  moves:[['x','prepare','ready','l'],['y','prepare','ready','r'],['l','test',0,'l'],['r','test',1,'r']],
  answers:[['l','L'],['r','R']],limit:3}
const a=investigate(room(0),spec),b=investigate(room(1),spec)
rows(a.proof,'Conclusion',[['L']]);rows(b.proof,'Conclusion',[['R']])
assert.deepEqual(a.log.map(x=>x.action),['prepare','test'])
assert.deepEqual(a.log[0],b.log[0]);assert.deepEqual(a.log[1].predictions,b.log[1].predictions)
assert.equal(a.left,0)
rows(investigate(room(3),spec).proof,'Unexpected',[[]])
rows(investigate(room(0),{...spec,limit:2}).proof,'NoPolicy',[[]])
assert.equal(investigate(room(1),spec,2).status,'interrupted')
// Deux mondes indiscernables. La politique n'a pas besoin de les séparer si la réponse est commune.
const common=investigate(room(0),{...spec,answers:[['x','yes'],['y','yes']],limit:0})
rows(common.proof,'Conclusion',[['yes']]);assert.equal(common.log.length,0)
let guaranteed=0
for(const mask of seq(16))for(const limit of seq(3)){
  const moves=['x','y'].flatMap((x,i)=>[0,1].filter(z=>mask>>(2*i+z)&1).map(o=>[x,'ask',o,x]))
  const io={mode:'live',session:'tiny',start:'s',send(q){return {...q,executed:q.action,reading:0}}}
  const r=investigate(io,{states:['x','y'],initial:['x','y'],commands:[['ask',2]],
    answers:[['x','X'],['y','Y']],limit,moves})
  const expected=limit>=2&&(mask===6||mask===9)
  assert.equal(!!r.log.length,expected)
  assert.equal(!!r.proof('Conclusion').length,expected)
  guaranteed+=+expected
}

const cases=seq(4).map(i=>({id:String(i),args:[i&1,i>>1],cost:i===1?2:1}))
function lab(m){
  const sent=new Set()
  return {mode:'reset',session:'lab',start:'zero',send(q){
    assert(q.reset&&!sent.has(q.action))
    sent.add(q.action)
    const [x,y]=q.payload
    return {...q,executed:q.action,reading:m>>(x+2*y)&1}
  }}
}
const grammar={arity:2,horizon:4,operations:[
  {id:'not',arity:1,table:[[0,1],[1,0]]},
  ...[6,8,14].map(m=>({id:String(m),arity:2,table:cases.map(({args},i)=>[...args,m>>i&1])}))]}
const params={grammar,cases,limit:5}
let verified=0
for(const m of seq(16)){
  const r=learn(lab(m),params)
  const p=r.proof
  assert.equal(r.log.length,4)
  assert.equal(r.log[0].action,'0')
  assert.equal(r.left,0)
  const table=Object.fromEntries(grammar.operations.map(e=>[e.id,e]))
  for(const [h] of p('Verified')){
    const word=p('Definition').filter(([k])=>k===h).sort((u,v)=>u[1]-v[1]).map(([,i,x])=>x)
    for(const [i,{args}] of cases.entries()){
      const stack=[]
      for(const x of word){
        if(Number(x)<2)stack.push(args[x])
        else{
          const op=table[r.op.find(([a])=>a===x)[1]],xs=stack.splice(-op.arity)
          stack.push(op.table.find(row=>xs.every((v,j)=>row[j]===v)).at(-1))
        }
      }
      assert.deepEqual(stack,[m>>i&1])
    }
    verified++
  }
  assert(p('Verified').length>0)
}
const small={...params,grammar:{arity:2,horizon:1,operations:[]}}
const short=learn(lab(10),{...small,limit:1})
assert.equal(short.log[0].action,'2')
assert.equal(short.status,'budget')
rows(short.proof,'Identified',[[]]);rows(short.proof,'Verified',[])
rows(learn(lab(8),small).proof,'Outside',[[]])
assert.equal(learn(lab(8),params,10).status,'interrupted')
console.log(JSON.stringify({tiny:48,guaranteed,laws:16,verified}))
