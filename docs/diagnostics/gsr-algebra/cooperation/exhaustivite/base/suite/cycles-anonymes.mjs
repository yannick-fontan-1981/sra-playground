// B48. Le cycle fournit l'adjacence sans départ ni sens de parcours.
import assert from 'node:assert/strict'
import {program} from './strates.mjs'
import {digits,readWords} from './numeration.mjs'
import {range} from './reductions.mjs'

const cycles=program([[
  'Id x x,Point x',
  'Reach x y,Near x y',
  'Reach x z,Reach x y,Near y z',
  'Some,Point x'
],[
  'Two x,Near x y,Near x z,!Id y z',
  'Bad,Near x x',
  'Bad,Near x y,!Point x',
  'Bad,Near x y,!Near y x',
  'Bad,Point x,Point y,!Reach x y',
  'Bad,Near x y,Near x z,Near x t,!Id y z,!Id z t,!Id y t'
],[
  'Invalid,Bad',
  'Invalid,Point x,!Two x',
  'Invalid,!Some'
],[
  'First a b a,Near a b,!Invalid',
  'Step a b a b,First a b a',
  'Step a b y z,Step a b x y,Near y z,!Id x z,!Id a z',
  'Last a b y,Step a b x y,Near y a,!Id x a'
],digits('a b')])

function ring(n,prefix){
  const name=i=>prefix+(n-i)
  const Point=range(n).map(i=>[name(i)])
  const Near=range(n).flatMap(i=>{
    const x=name(i),y=name((i+1)%n)
    return [[x,y],[y,x]]
  })
  return {Point:Point.reverse(),Near:Near.reverse()}
}
const sizes=[...range(12).map(i=>i+3),17,31,32,33]
let frames=0
for(const n of sizes){
  const facts=cycles(ring(n,'v'))
  assert.deepEqual(facts('Invalid'),[])
  const result=readWords(facts,[])
  assert.equal(result.length,2*n)
  for(const [,word] of result)assert.equal(word,n.toString(2))
  frames+=result.length
}
const a=ring(4,'a'),b=ring(3,'b')
for(const bad of [
  {Point:[],Near:[]},
  {Point:a.Point,Near:a.Near.slice(1)},
  {Point:a.Point,Near:[...a.Near,['a1','a3'],['a3','a1']]},
  {Point:[...a.Point,...b.Point],Near:[...a.Near,...b.Near]}
]){
  const facts=cycles(bad)
  assert.deepEqual(facts('Invalid'),[[]])
  assert.deepEqual(readWords(facts,[]),[])
}
console.log({cycles:sizes.length,frames,rejected:4})
