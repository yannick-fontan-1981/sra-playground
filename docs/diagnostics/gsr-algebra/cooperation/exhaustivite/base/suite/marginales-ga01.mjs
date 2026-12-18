// B213. E24-01. Couper l'enveloppe convexe par une égalité à la fois.
// Chaque générateur est un vecteur de masses non normalisées sur les mondes.
import {program} from './strates.mjs'
import {assign} from './contraintes-gi04.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'
import {geometry} from './reperes-ga01.mjs'
import {interrupted} from './logique-gi01.mjs'

const cut=program([[
  'Keep i,Test i q,Equal q',
  'Combine i j,Test i q,More q,Test j p,Less p',
  'Some,Keep i','Some,Combine i j'
],[
  'Obstruction,Ready,!Some'
]])
function section(vectors,indices,mass,total,budget){
  const c=geometry(),n=c.scalar([mass,'1']),d=c.scalar([total,'1'])
  const Test=[],delta=vectors.map((v,i)=>{
    const row=v.map(x=>c.scalar([x,'1']))
    const sum=xs=>xs.reduce(c.add,c.zero)
    const err=c.sub(c.mul(d,sum(indices.map(j=>row[j]))),c.mul(n,sum(row)))
    Test.push([i,c.cmp(err,c.zero)])
    return err
  })
  const r=c.solve(),proof=cut({Test,...r.tests,Ready:[[]]})
  if(proof('Obstruction').length)return {proof}
  if(proof('Keep').length+proof('Combine').length>budget)return interrupted
  const b=binaryCircuit()
  const old=proof('Keep').map(([i])=>vectors[i])
  const added=proof('Combine').map(([i,j])=>{
    const plus=b.word(r.value(delta[i])[0]),minus=b.word(r.value(c.neg(delta[j]))[0])
    return vectors[i].map((x,k)=>b.plus(b.times(minus,b.word(x)),b.times(plus,b.word(vectors[j][k]))))
  })
  const out=b.run().output
  return {proof,vectors:[...old,...added.map(row=>row.map(g=>out.get(g).replace(/^0+(?=.)/,'')))]}
}
export function couple({variables,domain,marginals},budget=4096){
  // Une cellule absente vaut zéro. Les poids de chaque table sont relatifs.
  const equations=[]
  const constraints=marginals.map(({scope,rows},i)=>{
    const b=binaryCircuit(),seen=new Set()
    const cells=rows.map(([tuple,w])=>{
      const id=JSON.stringify(tuple)
      if(seen.has(id)||tuple.length!==scope.length||tuple.some(x=>!domain.includes(x)))throw Error('cellule')
      seen.add(id)
      return b.word(w)
    })
    const total=b.sum(cells),q=b.ask(total,b.zero),tests=cells.map(g=>b.ask(g,b.zero))
    const {output,order}=b.run()
    if(order.get(q)!=='More')throw Error('loi vide')
    const positive=[]
    for(const [j,t] of tests.entries())if(order.get(t)==='More'){
      const [tuple,w]=rows[j]
      equations.push([i,positive.length,scope.length,w,output.get(total),tuple])
      positive.push(tuple)
    }
    return {scope,rows:positive}
  })
  const t=assign(variables,domain,constraints,false,budget)
  if(!t.proof)return t
  const p=t.proof,ids=p('Solution').map(([id])=>id)
  if(!ids.length)return {status:'impossible',reason:'support',proof:p}
  let vectors=ids.map(i=>ids.map(j=>i===j?'1':'0'))
  const trace=[]
  for(const [a,j,n,w,d,tuple] of equations){
    const indices=p('Read').filter(([h,k,r,s])=>ids.includes(h)&&a===k&&r===j&&s===n)
      .map(([h])=>ids.indexOf(h))
    const step=section(vectors,indices,w,d,budget)
    if(step.status==='interrupted')return interrupted
    trace.push({a,tuple,proof:step.proof})
    if(!step.vectors)return {status:'impossible',reason:'mass',proof:p,trace}
    vectors=step.vectors
  }
  const b=binaryCircuit(),sums=vectors.map(v=>b.sum(v.map(b.word))),out=b.run().output
  return {status:'complete',proof:p,trace,ids,laws:vectors.map((v,i)=>({weights:v,total:out.get(sums[i])}))}
}
