// B17. Le contrôle de la machine est fixé avant les entrées.
import assert from 'node:assert/strict'
import {tape} from './piles.mjs'
import {words} from '../../passe-3/invention.mjs'
import {range} from './reductions.mjs'
import {product} from '../noyau.mjs'

// n cellules zéro à l'entrée. Émettre chaque mot puis l'incrémenter.
// Le séparateur / clôt un mot, y compris le mot vide.
const enumerate=tape('01',['emit','carry','return'],'emit',(q,r)=>{
  if(q==='emit')return r==='_'?['carry',r,-1,'/']:[q,r,1,r]
  if(q==='return')return r==='_'?['emit',r,1]:[q,r,-1]
  if(r==='_')return ['ok',r,0]
  return r==='1'?['carry','0',-1]:['return','1',-1]
})
let count=0
for(const n of range(11)){
  const result=enumerate('0'.repeat(n))
  assert.equal(result.state,'ok')
  const list=words(['0','1'],n).map(w=>w.join(''))
  assert.equal(result.out,list.join('/')+'/')
  count+=list.length
}
const partial=enumerate('000',5)
assert.equal(partial.state,'budget')
assert.notEqual(partial.out,enumerate('000').out)

// Pli de table, neutre zéro. Même instance pour toutes les longueurs.
const digits=['0','1','2']
let folds=0
for(const combine of [(a,b)=>(a+b)%3,(a,b)=>a||b]){
  const fold=tape('012',digits,'0',(q,r)=>r==='_'?['ok',r,0,q]:
    [String(combine(+q,+r)),r,1])
  for(const n of range(6))for(const w of words(digits,n)){
    const result=fold(w.join(''))
    assert.equal(result.state,'ok')
    assert.equal(+result.out,w.map(Number).reduce(combine,0))
    folds++
  }
}
// Chaque lettre code les deux bits à la même position, poids faible d'abord.
// Le contrôle fini ne connaît que la retenue. Pas d'addition native à l'exécution.
const adder=tape('abcd',['0','1'],'0',(q,r)=>{
  if(r==='_')return ['ok',r,0,q]
  const [carry,bit]=(q==='0'?['00','01','01','10']:['01','10','10','11'])['abcd'.indexOf(r)]
  return [carry,r,1,bit]
})
function add(a,b){
  const x=a.toString(2),y=b.toString(2)
  const columns=range(Math.max(x.length,y.length)).map(i=>
    'abcd'[2*Number(x.at(-1-i)??0)+Number(y.at(-1-i)??0)]).join('')
  const result=adder(columns)
  assert.equal(result.state,'ok')
  return BigInt('0b'+[...result.out].reverse().join(''))
}
let sums=0
for(const a of range(64))for(const b of range(64)){
  assert.equal(add(BigInt(a),BigInt(b)),BigInt(a+b))
  sums++
}
for(const n of [64n,257n,1024n]){
  const power=1n<<n
  assert.equal(add(power-1n,1n),power)
  sums++
}
// Composition externe de l'addition sur machine. Le parcours des positions
// et le décalage par concaténation restent à la charge de l'hôte.
function multiply(a,b){
  let acc=0n
  for(const digit of b.toString(2)){
    acc=BigInt('0b'+acc.toString(2)+'0')
    if(digit==='1')acc=add(acc,a)
  }
  return acc
}
const matrices=words([0n,1n,2n],4).map(([a,b,c,d])=>[[a,b],[c,d]])
for(const m of matrices){
  const onStacks=product(m,m,{zero:0n,plus:add,times:multiply})
  const oracle=product(m,m,{zero:0n,plus:(x,y)=>x+y,times:(x,y)=>x*y})
  assert.deepEqual(onStacks,oracle)
}
console.log({count,folds,sums,matrices:matrices.length})
export {enumerate,adder}
