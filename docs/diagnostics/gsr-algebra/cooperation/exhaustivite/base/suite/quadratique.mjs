// B95. E07 seul, sans adresse fraîche. L'ancre est une observation fournie.
// (i,i) inverse un bit, (i,j) avec i<j en inverse deux.
import {program} from './strates.mjs'
import {bits} from './coordonnees.mjs'

const design=program([[
  'Lt i j,Next i j',
  'Lt i k,Lt i j,Next j k',
  'Diff i j,Lt i j',
  'Diff j i,Lt i j',
  'Test i i,Anchor i x',
  'Test i j,Lt i j',
  'Flip i j i,Test i j',
  'Flip i j j,Test i j',
  'Set i j k y,Flip i j k,Anchor k x,One u,Xor x u y',
  'Set i j k x,Test i j,Anchor k x,Diff i k,Diff j k'
]])
const fit=program([[
  'Coef i i a,Read i i x,Base y,Xor x y a',
  'Coef i j a,Read i j x,Lt i j,Read i i y,Read j j z,Base b,Xor x y u,Xor z b v,Xor u v a',
  // Entrées relatives à l'ancre. Parcours ligne par ligne du triangle supérieur.
  'Bit i x,Query i v,Anchor i w,Xor v w x',
  'Part i j a,Coef i j a,Bit i u,Bit j u,One u',
  'Part i j z,Coef i j a,Bit i z,Zero z',
  'Part i j z,Coef i j a,Bit j z,Zero z',
  'Sum i i v,First i,Base b,Part i i a,Xor b a v',
  'Sum i k v,Sum i j w,Next j k,Part i k a,Xor w a v',
  'Sum k k v,Sum i j w,Last j,Next i k,Part k k a,Xor w a v',
  'Out v,Last j,Sum j j v'
]])

function vector(xs){
  if(!Array.isArray(xs)||!xs.length||![...xs].every(x=>x===0||x===1))throw Error('vecteur')
  return xs.map((x,i)=>[i,x])
}
export function quadratic(anchor,y,probe){
  const Anchor=vector(anchor),Next=Anchor.slice(1).map(([i])=>[i-1,i])
  const {One,Xor}=bits
  const f=design({Anchor,Next,One,Xor})
  const tests=new Map()
  for(const [i,j,k,v] of f('Set')){
    if(!tests.has(i))tests.set(i,new Map())
    const group=tests.get(i)
    if(!group.has(j))group.set(j,[])
    group.get(j)[k]=v
  }
  if(![0,1].includes(y))throw Error('ancre')
  const Read=f('Test').map(([i,j])=>{
    const v=probe(tests.get(i).get(j))
    if(![0,1].includes(v))throw Error('lecture')
    return [i,j,v]
  })
  const facts={...bits,Anchor,Next,First:[[0]],Last:[[Anchor.length-1]],Base:[[y]],Read,Lt:f('Lt')}
  const terms=fit({...facts,Query:Anchor})('Coef').filter(([, ,v])=>v===1)
  return {status:'conditionnel',terms,count:Read.length,predict(row){
    const Query=vector(row)
    if(Query.length!==Anchor.length)throw Error('largeur')
    return fit({...facts,Query})('Out')[0][0]
  }}
}
