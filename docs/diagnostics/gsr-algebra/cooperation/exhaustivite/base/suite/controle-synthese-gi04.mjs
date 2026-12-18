import assert from 'node:assert/strict'
import {synthesize} from './synthese-gi04.mjs'
const eq=(p,k,r)=>assert.deepEqual(p(k).sort(),r.sort(),k)
const cube=[[0,0],[1,0],[0,1],[1,1]]
const binary=(mask,id='gate')=>({id,arity:2,table:cube.map(([a,b],i)=>[a,b,mask>>i&1])})
const request=(op,target,horizon)=>({arity:2,operations:[binary(op)],horizon,
  examples:cube.map((args,i)=>({args,value:target>>i&1,kind:i%3?'check':'seed'}))})
// Juge direct par décomposition des tailles, sans mots rembourrés.
function judge(op,limit){
  const all=[[],[{bits:10,id:0},{bits:12,id:1}]]
  for(let n=2;n<=limit;n++){
    const list=[]
    for(let i=1;i<n-1;i++)for(const l of all[i])for(const r of all[n-i-1]){
      let bits=0
      for(let q=0;q<4;q++){
        const row=(l.bits>>q&1)+2*(r.bits>>q&1)
        bits|=(op>>row&1)<<q
      }
      list.push({bits,id:l.id+r.id*3**i+2*3**(n-1)})
    }
    all.push(list.sort((a,b)=>a.id-b.id))
  }
  return all.flat()
}
let runs=0,repairs=0
function verify(op,target,horizon){
  const {proof,loop}=synthesize(request(op,target,horizon))
  const trees=judge(op,horizon)
  const compatible=trees.filter(t=>(t.bits&9)===(target&9))
  assert.deepEqual(proof('Compatible').map(([h])=>h).sort(),compatible.map(t=>t.id).sort())
  const attempts=[],feedback=[],solved=[]
  let mask=9
  for(const {bits,id} of compatible){
    if((bits^target)&mask)continue
    attempts.push(id)
    if(bits===target){solved.push(id);break}
    const c=(bits^target)&2?1:2
    feedback.push([id,c]);mask|=1<<c
  }
  assert.deepEqual(loop('Attempt').map(([h])=>h),attempts)
  assert.deepEqual(loop('Feedback'),feedback)
  assert.deepEqual(loop('Solved').map(([h])=>h),solved)
  eq(loop,'Exhausted',solved.length?[]:[[]])
  repairs+=feedback.length;runs++
  return {proof,loop}
}
for(let op=0;op<16;op++)for(const t of [0,6,8,15])verify(op,t,3)
const nand=verify(7,8,7)
assert.equal(nand.loop('Solved')[0][1],7)
assert.equal(nand.loop('Feedback').length,2)
const op={id:'plus',arity:2,table:[]}
for(const x of [0,1,17,6])for(const y of [0,1,17,6])op.table.push([x,y,x+y])
const examples=Array.from({length:8},(_,i)=>({args:[i&1,i>>1&1,i>>2&1],kind:'seed',value:(i&1)+(i>>2&1)}))
examples.push({args:[17,40,6],kind:'query'})
const r=synthesize({arity:3,operations:[op],examples,horizon:3}).proof
eq(r,'Required',[[0],[2]]);eq(r,'Possible',[[8,23]])
assert.equal(r('Compatible').length,2)
const amb=synthesize({arity:2,operations:[],horizon:1,examples:[
  {args:[0,0],value:0,kind:'seed'},{args:[0,1],kind:'query'}]}).proof
eq(amb,'Ask',[[1]]);eq(amb,'Required',[])
const partial=synthesize({arity:1,horizon:2,operations:[{id:'inc',arity:1,table:[[1,2],[2,3]]}],
  examples:[{args:[0],kind:'seed',value:null},{args:[1],kind:'check',value:2},{args:[2],kind:'query'}]})
eq(partial.proof,'Possible',[[2,3]]);eq(partial.loop,'Solved',[[2,2]])
eq(synthesize({arity:0,operations:[{id:'k',arity:0,table:[[9]]}],examples:[],horizon:1}).loop,'Solved',[[0,1]])
// Sans projection, le premier symbole peut être une opération unaire.
// La constante seule doit rester distincte de son application.
const closed=synthesize({arity:0,operations:[{id:'u',arity:1,table:[[0,1]]},
  {id:'c',arity:0,table:[[0]]}],horizon:2,examples:[{args:[],kind:'check',value:1}]})
eq(closed.proof,'Tree',[[3,1],[1,2]])
eq(closed.loop,'Feedback',[[3,0]])
eq(closed.loop,'Solved',[[1,2]])
assert.equal(synthesize(request(7,8,7),100).status,'interrupted')
console.log(JSON.stringify({runs,repairs,nand:nand.loop('Feedback'),programs:r('Compatible').length,required:r('Required')}))
