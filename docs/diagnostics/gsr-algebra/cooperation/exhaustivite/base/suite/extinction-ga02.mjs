// B222. E20-09. Les coefficients sont les masses entières relatives des tailles 0 à d.
import {binaryCircuit} from './ratios-binaires.mjs'
import {zero,one} from './rationnels-ga02.mjs'

const trim=x=>x.replace(/^0+(?=.)/,'')
export function extinction(weights,bits=8){
  if(!weights.length||!Number.isSafeInteger(bits)||bits<0)throw Error('support')
  const b=binaryCircuit(),w=weights.map(b.word),sum=b.sum(w)
  const moment=b.sum(w.map((x,i)=>b.times(x,b.word(i.toString(2)))))
  const valid=b.ask(sum,b.zero),dead=b.ask(w[0],b.zero),critical=b.ask(moment,sum)
  const r=b.run(),total=trim(r.output.get(sum))
  if(r.order.get(valid)==='Equal')throw Error('loi vide')
  const mean=r.order.get(critical),trace=[]
  const result={weights,total,mean,trace}
  const exact=value=>({...result,exact:value,interval:[value,value]})
  if(r.order.get(dead)==='Equal')return exact(zero)
  if(mean!=='More')return exact(one)
  if(w.length===3)return exact([weights[0],weights[2]])
  // Sur [0,1), le changement de signe de G(x)-x est unique.
  let lower='0',upper='1',den='1'
  for(let j=0;j<bits;j++){
    const c=binaryCircuit(),lo=c.word(lower),hi=c.word(upper),two=c.word('10')
    const num=c.plus(lo,hi),d=c.times(c.word(den),two)
    const left=c.times(lo,two),right=c.times(hi,two)
    const power=g=>{
      const a=[c.word('1')]
      for(let k=1;k<w.length;k++)a.push(c.times(a.at(-1),g))
      return a
    }
    const x=power(num),y=power(d)
    const value=c.sum(weights.map((a,i)=>c.times(c.word(a),c.times(x[i],y[w.length-1-i]))))
    const q=c.ask(value,c.times(c.word(total),c.times(num,y[w.length-2])))
    const {order,output}=c.run(),v=g=>trim(output.get(g)),sign=order.get(q)
    den=v(d)
    trace.push([v(num),den,sign])
    if(sign==='Equal')return exact([v(num),den])
    lower=v(sign==='More'?num:left);upper=v(sign==='More'?right:num)
  }
  return {...result,interval:[[lower,den],[upper,den]],root:'unique in (0,1)'}
}
