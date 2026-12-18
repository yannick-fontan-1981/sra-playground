// B213. Affectations B180, certificats B73 et diagnostics B186.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {assign} from './contraintes-gi04.mjs'
import {matching} from './couplage.mjs'
import {emptyMatching} from './affectation.mjs'
import {diagnose} from './logique-gi01.mjs'
import {geometry} from './reperes-ga01.mjs'
import {binaryCircuit} from './ratios-binaires.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {natural,scale,arithmetic} from './echelle-ga06.mjs'
import {different} from './termes.mjs'
import {take} from './machines-gi02.mjs'

export function cardinal(rows){
  const c=binaryCircuit(),g=c.sum(rows.map(()=>c.word('1')))
  return c.run().output.get(g).replace(/^0+(?=.)/,'')
}
const select=program([[
  'Lost i,Pair i j q,More q','Lost j,Pair i j q,Less q',
  'Exists,Option i'
],[
  'Optimal i,Option i,!Lost i','Impossible,Ready,!Exists'
]])
export function minimize(c,gates){
  const Pair=[]
  for(const [k,[i,v]] of gates.entries())for(const [j,w] of gates.slice(0,k))Pair.push([i,j,c.cmp(v,w)])
  const r=c.solve(),{Less,More}=r.tests
  return {proof:select({Option:gates.map(([i])=>[i]),Less,More,Pair,Ready:[[]]}),
    costs:gates.map(([i,v])=>[i,r.value(v)])}
}

const representatives=program([[
  'Before i j,Next i j','Before i k,Before i j,Next j k',
  'Distinct h k,Index h i,Index k j,Project x,Value h x v,!Value k x v'
],[
  'Duplicate k,Index h i,Index k j,Before i j,!Distinct h k'
],[
  'Keep h,Index h i,!Duplicate h',
  'Tuple h x v,Keep h,Value h x v,Project x'
]])
export function enumerate({variables,domain,constraints,injective,project=variables},budget){
  if(!project.every(x=>variables.includes(x)))throw Error('projection')
  // B180 exige un alphabet non vide. Un symbole fictif interdit pour
  // chaque variable préserve aussi le produit vide et les contraintes nullaires.
  if(!domain.length){
    if((constraints??[]).some(t=>t.rows.some(row=>row.length)))throw Error('domaine vide')
    constraints=[...(constraints??[]),...variables.map(x=>({scope:[x],rows:[]}))]
    domain=['@empty']
  }
  const t=assign(variables,domain,constraints,injective,budget)
  if(!t.proof)return t
  const Index=t.proof('Solution').map(([h],i)=>[h,i])
  const proof=representatives({Index,Value:t.proof('Value'),Project:names(project),Next:ticks(Index.length-1)})
  return {status:'complete',proof,count:cardinal(proof('Keep')),assignments:t.proof}
}

const cover=program([[
  'Left x,X x,!Deficit x','Right y,Neighbor y',
  'Short,Deficit x'
]])
export function maximum(actors,targets,allowed){
  const X=names(actors);names(targets)
  const full=actors.length&&targets.length
  const p=full?matching(actors,targets,allowed):emptyMatching(actors,targets)
  // Pair est ici un couplage partiel. L'interface d'injection de B131 reste inchangée.
  const Deficit=full?p('Deficit'):X,Neighbor=full?p('Neighbor'):[]
  const proof=cover({X,Deficit,Neighbor})
  return {proof,pairs:p('Pair'),size:cardinal(p('Pair')),deficit:Deficit,neighbors:Neighbor}
}

export function relax(spec,budget){
  for(const g of spec.groups)natural(g.cost)
  const t=diagnose(spec,budget)
  if(!t.proof)return t
  const c=geometry(),cost=new Map(spec.groups.map(g=>[g.id,c.scalar(g.cost)]))
  const gates=t.proof('Repair').map(([h])=>[h,t.proof('In').filter(([k])=>k===h)
    .reduce((s,[,x])=>c.add(s,cost.get(x)),c.zero)])
  return {...t,minimum:minimize(c,gates)}
}

// Flot entier. Une ligne d'arc = [id, origine, destination, capacité, coût unitaire].
// Solde positif pour une offre, négatif pour une demande.
const balance=program([[
  'Violation h x,Check h x q,!Equal q','Rejected h,Violation h x'
],[
  'Feasible h,Solution h,!Rejected h'
]])
export function flow({balances,arcs},budget){
  const nodes=balances.map(([x])=>x)
  names(nodes)
  const domain=new Set(['0']),constraints=[]
  for(const [id,x,y,cap] of arcs){
    if(!nodes.includes(x)||!nodes.includes(y))throw Error('sommet')
    const rows=scale(natural(cap)).Unit.map(([v])=>[String(v)])
    for(const [v] of rows)domain.add(v)
    constraints.push({scope:[id],rows})
  }
  const t=assign(arcs.map(([id])=>id),[...domain],constraints,false,budget)
  if(!t.proof)return t
  const c=geometry(),Check=[],cost=new Map()
  for(const [h] of t.proof('Solution')){
    const f=new Map(t.proof('Value').filter(([k])=>k===h).map(([,e,v])=>[e,c.scalar(Number(v))]))
    for(const [x,b] of balances){
      const sum=j=>arcs.filter(a=>a[j]===x).reduce((s,[e])=>c.add(s,f.get(e)),c.zero)
      Check.push([h,x,c.cmp(c.sub(sum(1),sum(2)),c.scalar(b))])
    }
    cost.set(h,arcs.reduce((s,[e,,,,w])=>c.add(s,c.mul(f.get(e),c.scalar(w))),c.zero))
  }
  const feasible=balance({Solution:t.proof('Solution'),Check,Equal:c.solve().tests.Equal})
  const minimum=minimize(c,feasible('Feasible').map(([h])=>[h,cost.get(h)]))
  return {status:'complete',feasible,...minimum,assignments:t.proof}
}

const calendar=program([[
  ...arithmetic,
  'Start h a t,Value h a x,Code x t',
  'End h a e,Start h a t,Job a r d u,Add t u e',
  'Inside h a,End h a e',
  'Forbidden h,Job a r d u,Start h a t,Less t r',
  'Forbidden h,Job a r d u,End h a e,Less d e',
  'Forbidden h,Prior a b,End h a e,Start h b s,Less s e',
  'Clash h a b x,Uses a x,Uses b x,Diff a b,Start h a s,End h b e,Less s e,Start h b t,End h a f,Less t f',
  'Forbidden h,Clash h a b x',
  'Candidate h z,Solution h,Zero z','Candidate h e,End h a e',
  'Earlier h e,Candidate h e,Candidate h f,Less e f'
],[
  'Out h,Solution h,Job a r d u,!Inside h a'
],[
  'Finish h e,Candidate h e,!Earlier h e,!Out h,!Forbidden h',
  'Late h,Finish h e,Finish k d,Less d e','Some,Finish h e'
],[
  'Optimal h e,Finish h e,!Late h',
  'Schedule h a t e,Optimal h f,Start h a t,End h a e',
  'NoWithin,Zero z,!Some'
]])
export function schedule({jobs,prior=[],horizon},budget){
  const ids=jobs.map(([a])=>a),Job=[],Uses=[]
  for(const [a,r,d,u,resources] of jobs){
    if(!natural(u)||natural(r)>natural(d)||d>horizon)throw Error('fenêtre')
    Job.push([a,r,d,u])
    for(const [x] of names(resources))Uses.push([a,x])
  }
  if(prior.flat().some(x=>!ids.includes(x)))throw Error('précédence')
  const clock=scale(horizon),Code=clock.Unit.map(([n])=>[String(n),n])
  const t=assign(ids,Code.map(([x])=>x),[],false,budget)
  if(!t.proof)return t
  return {status:'complete',proof:calendar({...clock,...take(t.proof,'Value Solution'),Code,Prior:prior,Job,Uses,Diff:different(ids)})}
}
