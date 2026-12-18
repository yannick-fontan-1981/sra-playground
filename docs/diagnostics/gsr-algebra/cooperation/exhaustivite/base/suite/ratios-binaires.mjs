// B41. Compiler des rapports de sommes pondérées en un circuit B40.
// Un terme est [signe, poids, valeur]. Un dénominateur est une liste
// d'entiers naturels à additionner. Tous les mots sont en base deux.
import assert from 'node:assert/strict'
import {evaluate} from './binaire.mjs'
import {program} from './strates.mjs'

const conclude=program([[
  'Undefined q,Query q a b r,Equal a',
  'Undefined q,Query q a b r,Equal b',
  'Valid q r,Query q a b r,More a,More b',
  'LT q,Valid q r,Less r',
  'EQ q,Valid q r,Equal r',
  'GT q,Valid q r,More r'
]])

export function signs(order){
  const facts={Equal:[],Less:[],More:[]}
  for(const [q,relation] of order) facts[relation].push([q])
  return facts
}

export function binaryCircuit(){
  const Input=[],Add=[],Mul=[],Ask=[],width=[],ids=new Map()
  function node(op,a,b){
    const k=JSON.stringify([op,a,b])
    if(ids.has(k))return ids.get(k)
    const g=width.length
    ids.set(k,g)
    if(op==='word'){
      assert(typeof a==='string'&&/^[01]+$/.test(a))
      Input.push([g,a])
      width.push(a.length)
    }else{
      const product=op==='mul'
      const gates=product?Mul:Add
      gates.push([g,a,b])
      width.push(product?width[a]+width[b]:1+Math.max(width[a],width[b]))
    }
    return g
  }
  const word=x=>node('word',x),zero=word('0')
  const plus=(a,b)=>node('add',a,b),times=(a,b)=>node('mul',a,b)
  function sum(gs){
    if(!gs.length)return zero
    if(gs.length===1)return gs[0]
    const mid=Math.floor(gs.length/2)
    return plus(sum(gs.slice(0,mid)),sum(gs.slice(mid)))
  }
  function ask(x,y){
    const q=Ask.length
    Ask.push([q,x,y])
    return q
  }
  function run(){
    const bits=width.reduce((a,b)=>Math.max(a,b))
    return {bits,...evaluate(bits,{Input,Add,Mul,Ask})}
  }
  return {word,zero,plus,times,sum,ask,run}
}

export function compareRatios(fractions,queries){
  const {word,zero,plus,times,sum,ask,run}=binaryCircuit(),Query=[]
  const parts=fractions.map(({terms,den})=>{
    const pos=[],neg=[]
    for(const [sign,w,x] of terms){
      assert(sign==='+'||sign==='-')
      const list=sign==='+'?pos:neg
      list.push(times(word(w),word(x)))
    }
    const d=sum(den.map(word))
    return {p:sum(pos),m:sum(neg),d,test:ask(d,zero)}
  })
  for(const [q,[i,j]] of queries.entries()){
    const a=parts[i],b=parts[j]
    const l=plus(times(a.p,b.d),times(b.m,a.d))
    const r=plus(times(b.p,a.d),times(a.m,b.d))
    Query.push([q,a.test,b.test,ask(l,r)])
  }
  const {order,cells,bits}=run()
  const result=conclude({Query,...signs(order)}),answers=new Map()
  for(const op of ['LT','EQ','GT','Undefined'])for(const [q] of result(op)){
    assert(!answers.has(q))
    answers.set(q,op)
  }
  assert.equal(answers.size,queries.length)
  return {answers:queries.map((_,q)=>answers.get(q)),bits,cells}
}
