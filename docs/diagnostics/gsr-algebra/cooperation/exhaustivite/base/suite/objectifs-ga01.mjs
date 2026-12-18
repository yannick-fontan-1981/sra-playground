// B213. La clé d'une mesure comprend le candidat et l'occurrence.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {natural} from './echelle-ga06.mjs'
import {geometry,ratios} from './reperes-ga01.mjs'
import {cardinal} from './contraintes-ga01.mjs'

const joint=program([[
  'Pass a t x,Record a t,Criterion x,Read a t x b,Yes b',
  'Fail a t x,Record a t,Criterion x,Read a t x b,No b',
  'Known a t x,Pass a t x','Known a t x,Fail a t x',
  'Rejected a t,Fail a t x'
],[
  'Missing a t x,Record a t,Criterion x,!Known a t x',
  'Partial a t,Missing a t x',
  'Can a t x,Record a t,Criterion x,!Fail a t x'
],[
  'Reached a t,Record a t,!Partial a t,!Rejected a t',
  'Pending a t,Partial a t,!Rejected a t'
]])
export function objective({criteria,records}){
  const ids=criteria.map(([x])=>x),Criterion=names(ids)
  const c=geometry(),weights=new Map(criteria.map(([x,w])=>[x,c.scalar(natural(w))]))
  const Record=[],Read=[],seen=new Set()
  for(const [a,t,values] of records){
    const k=JSON.stringify([a,t])
    if(seen.has(k))throw Error('occurrence répétée')
    seen.add(k);Record.push([a,t]);names(values.map(([x])=>x))
    for(const [x,v] of values){
      if(!ids.includes(x)||![0,1,null].includes(v))throw Error('mesure')
      if(v!==null)Read.push([a,t,x,v])
    }
  }
  const proof=joint({Criterion,Record,Read,Yes:[[1]],No:[[0]]})
  const ranges=Record.map(([a,t])=>[a,t,...['Pass','Can'].map(op=>proof(op)
    .filter(([b,u])=>a===b&&t===u).reduce((s,[,,x])=>c.add(s,weights.get(x)),c.zero))])
  const r=c.solve()
  return {proof,ranges:ranges.map(([a,t,l,h])=>[a,t,r.value(l),r.value(h)])}
}

const possible=program([[
  'Covers a h,Reply a h v',
  'Response a v,Reply a h v'
],[
  'Missing a h,Probe a,Hyp h,!Covers a h','Gap a,Missing a h'
],[
  'Admit a,Probe a,!Gap a','Use a v,Response a v,!Gap a'
]])
const minimax=program([[
  'Lower a v,Pair a v a w q,Less q'
],[
  'Worst a v,Use a v,!Lower a v',
  'Worse a,Worst a v,Worst b w,Pair a v b w q,More q'
],[
  'Optimal a,Admit a,!Worse a',
  'Witness a v,Optimal a,Worst a v'
]])
export function probe({hypotheses,probes,replies}){
  if(!hypotheses.length||replies.some(([a,h])=>!probes.includes(a)||!hypotheses.includes(h)))throw Error('portée')
  const f=possible({Hyp:names(hypotheses),Probe:names(probes),Reply:replies})
  const Use=f('Use'),c=geometry(),Pair=[]
  const sizes=Use.map(([a,v])=>[a,v,cardinal(f('Reply').filter(([b,,w])=>b===a&&w===v))])
  for(const [a,v,n] of sizes)for(const [b,w,m] of sizes)
    Pair.push([a,v,b,w,c.cmp(c.scalar([n,'1']),c.scalar([m,'1']))])
  const {More,Less}=c.solve().tests
  return {support:f,sizes,proof:minimax({Admit:f('Admit'),Use,Pair,More,Less})}
}

const compare=program([[
  'Same,Short t x,Long t x',
  'Known,Short t x,Long t y,Gain x,Gain y',
  'Increasing,Cost q,Less q',
  'Valid,Known,Increasing',
  'Improve,Valid,Test q,More q',
  'EqualRate,Valid,Test q,Equal q'
],[
  'Longer,Improve,!Same',
  'Shorter,Valid,!Improve',
  'Incomparable,Ready,!Valid'
]])
// Le coût est le budget consommé. La mesure d'une décision reste la même aux deux budgets.
export function reflect({short,long,gains,price}){
  const [t,a,x]=short,[u,b,y]=long
  const c=geometry(),map=new Map(gains.map(([id,v])=>[id,c.scalar(v)]))
  const Gain=names(gains.map(([id])=>id))
  const l=c.scalar(natural(x)),h=c.scalar(natural(y)),cost=c.sub(h,l)
  const diff=c.sub(map.get(b)??c.zero,map.get(a)??c.zero)
  const Cost=[[c.cmp(l,h)]],Test=[[c.cmp(diff,c.mul(cost,c.scalar(natural(price))))]]
  const r=c.solve()
  const proof=compare({Cost,Test,Short:[[t,a]],Long:[[u,b]],Gain,Ready:[[]],...r.tests})
  return {proof,rate:proof('Valid').length?ratios([[r.value(diff),r.value(cost)]]):[]}
}
