import assert from 'node:assert/strict'
import {assign,victory,interpolate,cancellation} from './contraintes-gi04.mjs'
const eq=(p,k,r)=>assert.deepEqual(p(k).sort(),r.sort(),k)
const domain=['0','1'],cube=[['0','0'],['1','0'],['0','1'],['1','1']]
let substitutions=0,systems=0,interpolants=0
for(let m=0;m<16;m++)for(const injective of [true,false]){
  const rows=cube.filter((_,i)=>m>>i&1)
  const r=assign(['a','b'],domain,[{scope:['a','b'],rows},{scope:['b','a'],rows}],injective)
  const expected=cube.flatMap(([a,b],i)=>rows.some(([x,y])=>x===a&&y===b)&&
    rows.some(([x,y])=>x===b&&y===a)&&(!injective||a!==b)?[[i]]:[])
  eq(r.proof,'Solution',expected)
  eq(r.proof,'Value',expected.flatMap(([h])=>[['a',cube[h][0]],['b',cube[h][1]]].map(z=>[h,...z])))
  substitutions+=expected.length;systems++
}
eq(assign([],domain,[{scope:[],rows:[[]]}]).proof,'Solution',[[0]])
eq(assign(['a'],domain,[{scope:['a','a'],rows:[['0','1']]}]).proof,'Solution',[])
assert.equal(assign(['a','b'],domain,[],false,3).status,'interrupted')
const obs=[[['0','0'],0],[domain,1]]
const ask=extra=>victory(['a','b'],domain,[domain],[...obs,...extra]).proof
eq(ask([]),'Ask',[[1,-1,0],[1,0,-1]])
for(const b of [0,1])eq(ask([[['1','0'],b]]),'Live',[[b?-1:0]])
const perm=victory(['a','b','c'],['x','y','z'],[['x','y','z']],[]).proof
assert.equal(perm('Trial').length,6)
assert.equal(perm('Ask').length,10)
const input=variable=>({id:variable,variable,op:'input'})
const gate=(id,op,left,right)=>({id,op,left,right})
const neg=(id,child)=>({id,op:'not',child})
const theory=(variables,gates,output)=>({variables,gates:[...variables.map(input),...gates],output})
const l=theory(['p','q'],[neg('n','p'),gate('i','or','n','q'),gate('a','and','p','i')],'a')
const r=theory(['q','r'],[neg('n','q'),gate('i','or','n','r'),neg('z','r'),gate('a','and','i','z')],'a')
eq(interpolate(l,r).proof,'Term',[[3,'q',1]])
assert.equal(interpolate(l,r,2).status,'interrupted')
const constant=value=>theory([],[{id:'c',op:'const',value}],'c')
eq(interpolate(constant(1),constant(0)).proof,'Clause',[[0]])
eq(interpolate(constant(0),constant(1)).proof,'Clause',[])
eq(interpolate(constant(1),constant(1)).proof,'Compatible',[[0,0]])
function relation(mask,v){
  const gates=[neg('nx',v),neg('nq','q'),{id:'start',op:'const',value:0}]
  let out='start'
  for(let i=0;i<4;i++)if(mask>>i&1){
    gates.push(gate('t'+i,'and',i&1?v:'nx',i&2?'q':'nq'),gate('o'+i,'or',out,'t'+i))
    out='o'+i
  }
  return theory([v,'q'],gates,out)
}
for(let a=0;a<16;a++)for(let b=0;b<16;b++){
  const p=interpolate(relation(a,'p'),relation(b,'r')).proof
  const left=[0,1].filter(i=>a>>(i*2)&3),right=[0,1].filter(i=>b>>(i*2)&3)
  const ok=!left.some(i=>right.includes(i))
  eq(p,'Interpolant',ok?[[]]:[])
  if(ok){
    assert.deepEqual([...new Set(p('Term').map(([,x,y])=>{assert.equal(x,'q');return y}))].sort(),left)
    interpolants++
  }
}
const sets=[5,6,7,8,9].map(n=>{
  const inputs=Array.from({length:n},(_,i)=>String(i))
  return {id:String(n),inputs,operations:inputs.map(a=>[a,inputs.map(x=>a*x%n)])}
})
const k=cancellation(sets)
eq(k,'Guard',sets.flatMap(d=>d.operations.filter(([,v])=>new Set(v).size===v.length).map(([a])=>[d.id,a])))
assert(k('Refuted').some(row=>row.join()==='5,6,2,0,3'))
assert.throws(()=>cancellation([{id:'bad',inputs:['x'],operations:[['p',[]]]}]),/incomplète/)
console.log(JSON.stringify({systems,substitutions,permutations:perm('Trial').length,
  theoryPairs:256,interpolants,guards:k('Guard').length,collisions:k('Collision').length}))
