import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {weighted,ratios} from './ponderation.mjs'
import {comparison} from './comparateur.mjs'
import {words} from '../../passe-3/invention.mjs'

const Weight=[],Value=[],reference=[],xs=words(range(4),4)
for(const [c,[w,x,v,y]] of xs.entries()){
  for(const [t,[m,n]] of [[w,x],[v,y]].entries()){
    for(const j of range(m))Weight.push([c,t,t+'-'+j],[c,t,t+'-'+j])
    for(const j of range(n))Value.push([c,t,j],[c,t,j])
  }
  reference.push(w*x+v*y)
}
const pairs=weighted(Weight,Value)
const le=comparison(pairs,pairs,2)
for(const i of xs.keys())for(const j of xs.keys())
  assert.equal(le([i],[j]),reference[i]<=reference[j])
assert.throws(()=>weighted([[0,0,0],[0,1,0]],[]),/partagé/)

const Ask=[],Pos=[],Neg=[],Den=[],values=[]
for(const a of range(7).map(i=>i-3))for(const b of range(5)){
  const i=values.length
  values.push([a,b])
  for(const j of range(Math.abs(a)))(a<0?Neg:Pos).push([i,(a<0?'-':'+')+j])
  for(const j of range(b))Den.push([i,j])
}
const expected={LE:[],GE:[],undefined:[]}
for(const [i,[a,b]] of values.entries())for(const [j,[c,d]] of values.entries()){
  const k=Ask.length
  Ask.push([k,i,j])
  if(!b||!d)expected.undefined.push([k])
  else{
    if(a*d<=b*c)expected.LE.push([k])
    if(a*d>=b*c)expected.GE.push([k])
  }
}
const actual=ratios({Ask,Pos,Neg,Den})
for(const k of Object.keys(expected))assert.deepEqual(actual[k].sort(),expected[k].sort())
assert.throws(()=>ratios({Ask,Pos,Neg:[Pos[0]],Den}),/signes/)

// C≤ unaire ne voit pas le franchissement de |B| = 2|A|.
let profiles=0
for(let k=1;k<=32;k++){
  const n=2*k+2
  for(const u of [-1,0,1])for(const v of [-1,0,1])for(let c=-2*k;c<=2*k;c++){
    assert.equal(u*n+v*(2*n-1)+c<=0,u*n+v*(2*n+1)+c<=0)
    profiles++
  }
}
console.log({sums:xs.length**2,ratios:Ask.length,undefined:actual.undefined.length,profiles})
