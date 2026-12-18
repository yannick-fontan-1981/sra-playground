// E21-15 et E12-06. Raffinement par chiffres certifiés.
import {program} from './strates.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'
import {calculus} from './calcul-ga02.mjs'
import {natural} from './echelle-ga06.mjs'
import {ratios} from './reperes-ga01.mjs'

const frontier=program([[
  'Fits i,Trial i q,!More q',
  'Below i,Next i j,Fits j'
],[
  'Best i,Fits i,!Below i'
]])
const trim=x=>x.replace(/^0+(?=.)/,'')
function digit(prefix,radix,n,d,scale){
  const c=binaryCircuit(),start=c.times(c.word(prefix),c.word(radix.toString(2)))
  const bound=c.times(c.word(n),c.times(c.word(scale),c.word(scale)))
  const Trial=[],Next=[],gates=[]
  for(let i=0;i<radix;i++){
    const value=c.plus(start,c.word(i.toString(2)))
    gates.push(value)
    Trial.push([i,c.ask(c.times(c.word(d),c.times(value,value)),bound)])
    if(i)Next.push([i-1,i])
  }
  const {order,output}=c.run(),{More}=signs(order)
  const [[i]]=frontier({Trial,Next,More})('Best')
  return {floor:trim(output.get(gates[i])),exact:order.get(Trial[i][1])==='Equal'}
}
function integerPart(n,d){
  let x={floor:'0',exact:false}
  for(let i=n.length-1;i>=0;i--)x=digit(x.floor,2,n,d+'00'.repeat(i),'1')
  return x
}
export function completeRoot(value,digits){
  natural(digits)
  const c=calculus(),x=c.natural(c.scalar(value)),[n,d]=c.solve().value(x)
  const b=binaryCircuit(),product=b.times(b.word(n),b.word(d))
  const test=integerPart(trim(b.run().output.get(product)),'1')
  const trace=[]
  let lower=integerPart(n,d),scale='1'
  for(let i=0;i<=digits;i++){
    const t=binaryCircuit(),next=t.times(t.word(scale),t.word('1010'))
    const upper=t.plus(t.word(lower.floor),t.word('1')),{output}=t.run()
    trace.push({lower:[lower.floor,scale],upper:[trim(output.get(upper)),scale],exact:lower.exact})
    if(i<digits){
      scale=trim(output.get(next))
      lower=digit(lower.floor,10,n,d,scale)
    }
  }
  return {rational:test.exact,value:test.exact?[test.floor,d]:null,trace}
}

// f(x)=offset + factor*x^(1/order), sur [0,1]. L'offset s'annule dans l'écart.
export function modulus({order,factor,epsilon}){
  if(!natural(order))throw Error('ordre')
  const c=calculus(),a=c.scalar(factor),e=c.positive(c.scalar(epsilon))
  const q=c.cmp(a,c.zero),p=c.cmp(c.scalar(order),c.one)
  const r=c.solve(),sign=r.order.get(q)
  if(sign==='Equal')return {delta:['1','1'],lipschitz:['0','1']}
  const abs=r.value(sign==='Less'?c.neg(a):a)
  const [ratio]=ratios([[r.value(e),abs]])
  const b=calculus(),v=b.scalar(ratio),check=b.cmp(v,b.one),power=b.power(v,order)
  const t=b.solve()
  return {delta:t.value(t.order.get(check)==='Less'?power:b.one),lipschitz:r.order.get(p)==='Equal'?abs:null}
}
