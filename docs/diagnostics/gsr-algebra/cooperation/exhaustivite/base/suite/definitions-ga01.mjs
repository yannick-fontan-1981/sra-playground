// B213. E25-05. Une abréviation est un prédicat frais défini par une
// conjonction. Le certificat d'une requête est un sous-ensemble de règles.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {different} from './termes.mjs'
import {masks,order,interrupted} from './logique-gi01.mjs'
import {derive} from './preuves-gi05.mjs'
import {geometry} from './reperes-ga01.mjs'
import {minimize} from './contraintes-ga01.mjs'

const templates=program([[
  ...order,
  'Nonempty h,In h x',
  'Long h,In h x,In h y,Diff x y',
  'Absent h r,In h x,Head r y,!Body r x'
],[
  'Base h,Case h,!Nonempty h',
  'Replace h r,Long h,Head r y,!Absent h r',
  'Candidate h,Replace h r','Candidate h,Base h'
],[
  'Term h r x,Candidate h,Body r x,!Replace h r',
  'Term h r x,Replace h r,Body r x,!In h x',
  'Term h r x,Replace h r,Fresh x',
  'Define h x,Candidate h,In h x'
]])
const review=program([[
  'Lost h t x,Old t x,Candidate h,!New h t x',
  'Added h t x,New h t x,Fact x,!Old t x',
  'Invalid h,Lost h t x','Invalid h,Added h t x',
  'Miss t m,Test t,Subset m,Need t x,!Proved t m x'
],[
  'Valid h,Candidate h,!Invalid h',
  'Certificate t m,Test t,Subset m,!Miss t m',
  'Possible t,Certificate t m'
],[
  'Unproved t,Test t,!Possible t'
]])
const audit=program([[
  'Reuse h t,Winner h,Held t,Gain h t q,Less q'
]])
function close(facts,rules,given){
  return derive({facts,rules},{Train:[],Support:[]},given)('True')
}
function size(c,items){
  return items.reduce(n=>c.add(n,c.one),c.zero)
}
export function definitions({facts,rules,cases,fresh},budget=4096){
  const ids=rules.map(([r])=>r),Head=[],Body=[],Need=[],Held=[],Train=[]
  const Fact=names(facts),Test=names(cases.map(t=>t.id))
  names([...facts,fresh]);names([...ids,fresh])
  for(const [r,y,xs] of rules){
    if(!facts.includes(y)||xs.some(x=>!facts.includes(x)))throw Error('règle')
    Head.push([r,y])
    for(const [x] of names(xs))Body.push([r,x])
  }
  for(const {id,given,goals,held} of cases){
    if(typeof held!=='boolean'||[...given,...goals].some(x=>!facts.includes(x)))throw Error('cas')
    names(given);names(goals)
    for(const x of goals)Need.push([id,x])
    if(held)Held.push([id]);else Train.push([id])
  }
  if(!Train.length)throw Error('apprentissage')
  const symbols=[...new Set(Body.map(([,x])=>x))]
  const m=masks(symbols,budget),s=masks(ids,budget)
  if(!m||!s)return interrupted
  const syntax=templates({...m,Head,Body,Diff:different(symbols),Fresh:[[fresh]]})
  const Candidate=syntax('Candidate'),Old=[],New=[],Proved=[],models=new Map()
  for(const {id,given} of cases){
    for(const [x] of close(facts,rules,given))Old.push([id,x])
    for(const [k] of s.Case){
      const kept=s.Mask.filter(([i,,b])=>i===k&&b===1).map(([,r])=>r)
      for(const [x] of close(facts,rules.filter(([r])=>kept.includes(r)),given))Proved.push([id,k,x])
    }
  }
  for(const [h] of Candidate){
    const body=syntax('Define').filter(([i])=>i===h).map(([,x])=>x)
    const clauses=Head.map(([r,y])=>[r,y,syntax('Term').filter(([i,j])=>i===h&&j===r).map(([,,x])=>x)])
    const definition=body.length?[[fresh,fresh,body]]:[]
    models.set(h,{clauses,definition})
    for(const {id,given} of cases)
      for(const [x] of close([...facts,fresh],[...clauses,...definition],given))New.push([h,id,x])
  }
  const proof=review({Old,New,Candidate,Fact,Test,Subset:s.Case,Need,Proved})
  const costs=[],lengths=[],solutions=[]
  for(const [h] of proof('Valid')){
    const {clauses,definition}=models.get(h)
    const d=geometry(),total=size(d,definition.flatMap(([,y,xs])=>[y,...xs]))
    costs.push([h,d.solve().value(total)])
    for(const [t] of proof('Possible')){
      const c=geometry(),gates=proof('Certificate').filter(([a])=>t===a).map(([,k])=>{
        const kept=s.Mask.filter(([i,,b])=>i===k&&b===1).map(([,r])=>r)
        const literals=clauses.filter(([r])=>kept.includes(r)).flatMap(([,y,xs])=>[y,...xs])
        return [k,size(c,literals)]
      })
      const best=minimize(c,gates)
      for(const [k] of best.proof('Optimal'))solutions.push([h,t,k])
      // Une même taille pour tous les témoins de ce minimum.
      const [[k]]=best.proof('Optimal')
      lengths.push([h,t,best.costs.find(([i])=>i===k)[1]])
    }
  }
  const c=geometry(),[[base]]=syntax('Base')
  const gates=costs.map(([h,cost])=>[h,lengths.filter(([i,t])=>h===i&&Train.some(([a])=>a===t))
    .reduce((g,[,,v])=>c.add(g,c.input(v)),c.input(cost))])
  const Gain=lengths.map(([h,t,v])=>[h,t,c.cmp(c.input(v),c.input(lengths.find(([i,a])=>i===base&&a===t)[2]))])
  const best=minimize(c,gates)
  const test=audit({Winner:best.proof('Optimal'),Held,Gain,Less:c.solve().tests.Less})
  return {status:'complete',syntax,proof,models,costs,lengths,solutions,subsets:s.Mask,best,test}
}
