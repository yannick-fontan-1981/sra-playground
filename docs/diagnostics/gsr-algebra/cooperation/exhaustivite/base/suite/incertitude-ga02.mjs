// B222. K07, E5-02 et AB07.
import {calculus} from './calcul-ga02.mjs'
import {ratios} from './reperes-ga01.mjs'
import {cardinal,minimize} from './contraintes-ga01.mjs'
import {names} from './archive.mjs'
import {program} from './strates.mjs'
import {inspect} from './sources-gi05.mjs'
import {different} from './termes.mjs'

export function robust({scenarios,losses,laws}){
  const n=names(scenarios).length
  if(!n||!names(losses.map(([id])=>id)).length)throw Error('actions')
  // Sans contrainte, les masses de Dirac engendrent le simplexe entier.
  const vertices=laws??scenarios.map(x=>scenarios.map(y=>x===y?1:0))
  if(!vertices.length||[...vertices,...losses.map(([,v])=>v)].some(v=>v.length!==n))throw Error('table')
  const c=calculus()
  const weights=vertices.map(row=>row.map(x=>c.natural(c.scalar(x))))
  const totals=weights.map(w=>c.positive(c.sum(w)))
  const expected=losses.flatMap(([,v])=>weights.map((w,i)=>[c.dot(v.map(c.scalar),w),totals[i]]))
  const r=c.solve(),values=ratios(expected.map(row=>row.map(r.value)))
  const ranges=losses.map(([id],j)=>{
    const line=vertices.map((_,i)=>values[j*vertices.length+i])
    const extremes=max=>{
      const d=calculus()
      return minimize(d,line.map((v,i)=>[i,max?d.neg(d.scalar(v)):d.scalar(v)])).proof('Optimal').flat()
    }
    const low=extremes(false),high=extremes(true)
    return {id,line,low,high,bounds:[line[low[0]],line[high[0]]]}
  })
  const d=calculus(),decision=minimize(d,ranges.map(({id,bounds})=>[id,d.scalar(bounds[1])]))
  return {ranges,decision}
}

// Chaque ligne donne un poids et deux bornes incluses. Une observation est un singleton.
export function recover(rows){
  const c=calculus(),lower=[],upper=[],weights=[]
  for(const [w,l,u] of rows){
    weights.push(c.natural(c.scalar(w)))
    const a=c.scalar(l),b=c.scalar(u)
    c.requireSign(b,undefined,a)
    lower.push(a);upper.push(b)
  }
  const total=c.positive(c.sum(weights))
  if(!rows.length)throw Error('population')
  const lo=c.dot(weights,lower),hi=c.dot(weights,upper),q=c.cmp(lo,hi),r=c.solve()
  return {identified:r.order.get(q)==='Equal',bounds:ratios([lo,hi].map(x=>[r.value(x),r.value(total)])),
    witnesses:[lower.map(r.value),upper.map(r.value)]}
}

const qualify=program([[
  'Eligible i,Train i x,Question x',
  'Reject i,Chosen i,!Admit i',
  'Depend i j,Chosen i,Chosen j,Other i j,!Independent i j'
],[
  'NoMatch i,Chosen i,!Eligible i',
  'Missing i,Chosen i,!Known i',
  'Block,Reject i','Block,Depend i j','Block,NoMatch i','Block,Missing i'
],[
  'Success i,Chosen i,Outcome i b,One b,!Block'
]])
// Cohorte et tolérance fixées avant lecture des succès.
// Le modèle statistique est une hypothèse distincte de la provenance.
export function recallRisk(view,{target,question,cohort,commonBernoulli=false,epsilon,alpha,threshold,...policy}){
  names([target]);names([question])
  const Chosen=names(cohort),source=inspect(view,{...policy,games:[target,...(policy.games??[])]})
  const Outcome=view.tables('Outcome').Outcome.filter(([i])=>cohort.includes(i))
  names(Outcome.map(([i])=>i))
  if(Outcome.some(([,b])=>![0,1].includes(b)))throw Error('résultat')
  const proof=qualify({Chosen,Outcome,Other:different(cohort),Admit:source('Admit'),Train:source('Train'),
    Independent:source('Independent'),Known:Outcome.map(([i])=>[i]),One:[[1]],Question:[[question]]})
  if(commonBernoulli!==true||cohort.length<2||proof('Block').length)return {status:'abstain',proof,source}
  const c=calculus(),unit=x=>c.requireSign(x,['Equal','Less'],c.one)
  const e=unit(c.positive(c.scalar(epsilon))),a=c.requireSign(c.positive(c.scalar(alpha)),['Less'],c.one)
  const t=unit(c.natural(c.scalar(threshold)))
  const count=rs=>c.scalar([cardinal(rs),'1'])
  const n=count(Chosen),k=count(proof('Success'))
  const denominator=c.mul(c.mul(c.scalar(4),n),c.mul(e,e))
  const confidence=c.cmp(c.mul(a,denominator),c.one)
  const lo=c.sub(k,c.mul(n,e)),hi=c.add(k,c.mul(n,e)),cut=c.mul(n,t)
  const below=c.cmp(lo,c.zero),above=c.cmp(hi,n),trivial=c.cmp(t,c.zero)
  const accept=c.cmp(lo,cut),reject=c.cmp(hi,cut),r=c.solve()
  const [rate,errorBound,lower,upper]=ratios([[k,n],[c.one,denominator],[r.order.get(below)==='Less'?c.zero:lo,n],[r.order.get(above)==='More'?n:hi,n]]
    .map(row=>row.map(r.value)))
  const status=r.order.get(confidence)==='Less'?'abstain':
    r.order.get(accept)!=='Less'||r.order.get(trivial)==='Equal'?'accept':r.order.get(reject)==='Less'?'reject':'abstain'
  return {status,source,proof,rate,errorBound,lower,upper}
}
