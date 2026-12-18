// G09 et E8-10. Circuits rationnels B147 et décisions relationnelles.
import {program} from './strates.mjs'
import {geometry} from './reperes-ga01.mjs'
import {different} from './termes.mjs'
import {names} from './archive.mjs'
import {zero,one} from './rationnels-ga02.mjs'

const select=program([[
  ...['Less','More','Equal'].map(k=>'Miss i,'+k+'Guard i q,!'+k+' q')
],[
  'Enabled i,Branch i,!Miss i','Any,Enabled i',
  'Overlap,Enabled i,Enabled j,Other i j'
],[
  'Hole,Ready,!Any'
]])
const pair=x=>Number.isSafeInteger(x)?[x.toString(2),'1']:x
export function recurrence({initial,steps,branches}){
  if(!Number.isSafeInteger(steps)||steps<0)throw Error('horizon')
  const trace=initial.map(pair),proofs=[],Branch=branches.map((_,i)=>[i]),Other=different(Branch.flat())
  trace.forEach(geometry().scalar)
  for(let t=0;t<=steps;t++){
    const c=geometry(),guards={LessGuard:[],MoreGuard:[],EqualGuard:[]}
    function expr(x){
      if(!Array.isArray(x))return c.scalar(x)
      const [op,a,b]=x
      if(op==='time'&&x.length===1)return c.scalar(trace.length)
      if(op==='lag'){
        if(x.length!==2||!Number.isSafeInteger(a)||a<1||a>trace.length)throw Error('base')
        return c.scalar(trace.at(-a))
      }
      if(x.length===3&&['add','sub','mul'].includes(op))return c[op](expr(a),expr(b))
      return c.scalar(x)
    }
    const values=branches.map(({when,value},i)=>{
      for(const [a,k,b] of when)guards[k+'Guard'].push([i,c.cmp(expr(a),expr(b))])
      return expr(value)
    })
    if(t===steps)break
    const r=c.solve(),p=select({Branch,Other,...guards,...r.tests,Ready:[[]]})
    proofs.push(p)
    if(p('Hole').length||p('Overlap').length)
      return {status:p('Hole').length?'hole':'overlap',trace,proofs}
    trace.push(r.value(values[p('Enabled')[0][0]]))
  }
  return {status:'complete',trace,proofs}
}

const choose=program([[
  'Nonzero i,Cell i q,!Equal q',
  'Available i,Nonzero i,!Used i',
  'Prior i,Available i,Available j,Before j i'
],[
  'Pivot i,Available i,!Prior i'
]])
const finish=program([[
  'Conflict i,Right i q,!Equal q,!Used i',
  'Free j,Column j,!Basic j'
]])
export function dimensions({inputs,target}){
  names(inputs.map(([id])=>id))
  const columns=inputs.map((_,j)=>j),rows=target.map((_,i)=>i)
  if(inputs.some(([,v])=>v.length!==target.length))throw Error('dimension')
  let matrix=target.map((t,i)=>[...inputs.map(([,v])=>v[i]),t].map(pair))
  const basis=new Map(),Used=[],proofs=[]
  const Before=rows.flatMap(i=>rows.slice(0,i).map(j=>[j,i]))
  for(const j of columns){
    const test=geometry(),Cell=matrix.map((v,i)=>[i,test.cmp(test.scalar(v[j]),test.zero)])
    const p=choose({Cell,Used,Before,Equal:test.solve().tests.Equal})
    proofs.push(p)
    if(!p('Pivot').length)continue
    const [[k]]=p('Pivot'),c=geometry(),inv=c.input(matrix[k][j],true)
    const pivot=matrix[k].map(x=>c.mul(c.scalar(x),inv))
    const gates=new Map([[k,pivot]])
    for(const [i] of p('Nonzero'))if(i!==k){
      const m=c.scalar(matrix[i][j])
      gates.set(i,matrix[i].map((x,l)=>c.sub(c.scalar(x),c.mul(m,pivot[l]))))
    }
    const r=c.solve()
    for(const [i,v] of gates)matrix[i]=v.map(r.value)
    basis.set(j,k);Used.push([k])
  }
  const c=geometry(),Right=matrix.map((v,i)=>[i,c.cmp(c.scalar(v.at(-1)),c.zero)])
  const proof=finish({Right,Used,Equal:c.solve().tests.Equal,Column:columns.map(j=>[j]),
    Basic:[...basis.keys()].map(j=>[j])})
  const result={matrix,basis,proof,proofs}
  if(proof('Conflict').length)return {...result,status:'impossible'}
  const particular=columns.map(j=>basis.has(j)?matrix[basis.get(j)].at(-1):zero)
  const d=geometry(),vectors=proof('Free').map(([f])=>columns.map(j=>basis.has(j)?
    d.neg(d.scalar(matrix[basis.get(j)][f])):j===f?d.one:d.zero))
  const r=d.solve(),kernel=vectors.map(v=>v.map(r.value))
  return {...result,status:kernel.length?'family':'unique',particular,kernel}
}
