import assert from 'node:assert/strict'
import {range} from './reductions.mjs'
import {compareRatios} from './ratios-binaires.mjs'

const word=n=>n.toString(2)
const scalar=(n,d)=>({terms:[[n<0?'-':'+','1',word(n<0?-n:n)]],den:[word(d)]})
function judge(rows,queries){
  const {answers,bits,cells}=compareRatios(rows,queries)
  const values=rows.map(({terms,den})=>{
    const read=w=>BigInt('0b'+w)
    return [
      terms.reduce((n,[s,w,x])=>n+(s==='+'?1n:-1n)*read(w)*read(x),0n),
      den.reduce((n,w)=>n+read(w),0n)
    ]
  })
  for(const [q,[i,j]] of queries.entries()){
    const [a,b]=values[i],[c,d]=values[j]
    const sign=a*d-b*c
    assert.equal(answers[q],!b||!d?'Undefined':sign===0n?'EQ':sign>0n?'GT':'LT')
  }
  console.log({tests:queries.length,bits,cells})
  return answers
}
const all=xs=>xs.flatMap((_,i)=>xs.map((_,j)=>[i,j]))
const small=range(7).flatMap(i=>range(5).map(j=>scalar(i-3,j)))
judge(small,all(small))
const sums=[
  {terms:[['+','11','10'],['-','1','101'],['+','11','10']],den:['11','1','11']},
  {terms:[['-','11','10'],['+','1','11']],den:['11','1']},
  scalar(1,1),scalar(-3,4),{terms:[],den:[]},{terms:[],den:['1']},
  {terms:[['+','10','1'],['+','11','0']],den:['10','11']},scalar(2,5)
]
judge(sums,all(sums))
// Deux proportions strictement inférieures à 1 deviennent toutes deux 1.
const n=1n<<55n
assert.equal(Number(n-1n)/Number(n),Number(n-2n)/Number(n))
assert.deepEqual(judge([scalar(n-1n,n),scalar(n-2n,n)],[[0,1]]),['GT'])
