// B234. Z08. Polynômes par degrés croissants, [] représente le polynôme nul.
import {calculus} from './calcul-ga02.mjs'
import {compact} from './regions-ga02.mjs'
import {ratios} from './reperes-ga01.mjs'
import {one,zero} from './rationnels-ga02.mjs'
import {positions} from './termes.mjs'

function build(f){
  const c=calculus(),g=f(c),q=g.map(x=>c.cmp(x,c.zero)),r=c.solve()
  let n=g.length
  while(n&&r.order.get(q[n-1])==='Equal')n--
  return g.slice(0,n).map(r.value).map(compact)
}
function plus(a,b,minus=false){
  return build(c=>Array.from({length:Math.max(a.length,b.length)},(_,i)=>
    (minus?c.sub:c.add)(c.scalar(a[i]??zero),c.scalar(b[i]??zero))))
}
function times(a,b){
  if(!a.length||!b.length)return []
  return build(c=>{
    const out=Array(a.length+b.length-1).fill(c.zero)
    a.forEach((x,i)=>b.forEach((y,j)=>{
      out[i+j]=c.add(out[i+j],c.mul(c.scalar(x),c.scalar(y)))
    }))
    return out
  })
}
const scale=(a,d)=>ratios(a.map(x=>[x,d])).map(compact)
function divide(a,b){
  if(!b.length)throw Error('diviseur nul')
  const quotient=Array(Math.max(0,a.length-b.length+1)).fill(zero)
  while(a.length>=b.length){
    const k=a.length-b.length,[u]=scale([a.at(-1)],b.at(-1))
    quotient[k]=u
    a=plus(a,[...Array(k).fill(zero),...times([u],b)],true)
  }
  return {quotient,remainder:a}
}
function reduce(n,d){
  let a=n,b=d
  while(b.length)[a,b]=[b,divide(a,b).remainder]
  const p=divide(n,a).quotient,q=divide(d,a).quotient
  return {numerator:scale(p,q.at(-1)),denominator:scale(q,q.at(-1)),common:a}
}
// Syntaxe B107. Les constantes sont fournies par une interprétation rationnelle des symboles.
export function rational(expression,constants={}){
  const {Node,Fun,Edge,Root,Var,Bind}=positions(expression)
  if(Var.length||Bind.length)throw Error('expression')
  const children=new Map(Edge.map(([i])=>[i,[]]))
  for(const [i,k,j] of Edge)children.get(i)[k]=j
  const parts=new Map(),guards=[],operators=new Map(Fun)
  for(const [i] of Node.slice().reverse()){
    const [op,arity]=JSON.parse(operators.get(i))
    if(arity===0){
      if(op!=='x'&&!Object.hasOwn(constants,op))throw Error('constante')
      const n=op==='x'?[zero,one]:build(c=>[c.scalar(constants[op])])
      parts.set(i,[n,[one]])
      continue
    }
    if(arity!==2||!['+','-','*','/'].includes(op))throw Error('opérateur')
    const [[a,b],[u,v]]=children.get(i).map(j=>parts.get(j))
    if(op==='/'){
      guards.push({node:i,nonzero:u})
      parts.set(i,[times(a,v),times(b,u)])
    }else if(op==='*')parts.set(i,[times(a,u),times(b,v)])
    else parts.set(i,[plus(times(a,v),times(b,u),op==='-'),times(b,v)])
  }
  if(guards.some(g=>!g.nonzero.length))return {status:'empty',guards}
  const [n,d]=parts.get(Root[0][1])
  return {status:'complete',guards,...reduce(n,d)}
}
export function evaluate(form,x){
  if(form.status==='empty')return {status:'excluded'}
  const c=calculus(),arg=c.scalar(x)
  const value=a=>a.reduceRight((s,b)=>c.add(c.mul(s,arg),c.scalar(b)),c.zero)
  const checks=form.guards.map(g=>c.cmp(value(g.nonzero),c.zero))
  const n=value(form.numerator),d=value(form.denominator),r=c.solve()
  if(checks.some(q=>r.order.get(q)==='Equal'))return {status:'excluded'}
  return {status:'defined',value:compact(ratios([[r.value(n),r.value(d)]])[0])}
}
