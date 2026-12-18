// B147. Même mesure additive pour les invariants et le consensus.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {exact} from './rationnels-ga02.mjs'

const plan=program([[
  'Reach s,Start s','Reach t,Reach s,Edge s t',
  'Gap s a,Reach s,Agent a,!Cell s a',
  'Open s,Reach s,!Closed s',
  'Missing s,Gap s a',
  'Incomplete,Missing s','Incomplete,Open s'
],[
  'Ready s,Reach s,!Missing s',
  'Test s t,Ready s,Ready t,Edge s t',
  'Reference s t,Start s,Ready s,Ready t',
  'Within s a b,Ready s,Agent a,Agent b'
]])
const judge=program([[
  'Increase s t,Step s t q,Less q',
  'Decrease s t,Step s t q,More q',
  'Rises,Increase s t','Falls,Decrease s t',
  'Violation s,Range s l h,Less l','Violation s,Range s l h,More h',
  'Outside,Violation s',
  'Different s,Local s a b q,Less q','Different s,Local s a b q,More q',
  'SameTotal t,Compare t q,Equal q',
  'Short,Need q,Less q',
  'Invalid,Limits q,More q'
],[
  'Agreement s,Ready s,!Different s',
  'Average s,Agreement s,SameTotal s',
  'Bounded,!Outside,!Incomplete',
  'Conserved,!Falls,!Rises,!Incomplete',
  'Nonincreasing,!Rises,!Incomplete',
  'Nondecreasing,!Falls,!Incomplete',
  'Impossible,Short,Nonincreasing'
]])
export function inspect({states,agents,start,edges,closed,values,limits,need,unit}){
  if(!agents.length||typeof unit!=='string'||!unit||limits.length!==2)throw Error('mesure incomplète')
  const Agent=names(agents),Cell=[],Closed=names(closed),c=exact()
  const grid=new Map(names(states).map(([s])=>[s,new Map()]))
  if(!grid.has(start)||!closed.every(s=>grid.has(s))||
      !edges.every(e=>e.length===2&&e.every(s=>grid.has(s))))throw Error('état inconnu')
  for(const [s,a,v] of values){
    if(!grid.has(s)||!agents.includes(a)||grid.get(s).has(a))throw Error('cellule invalide')
    grid.get(s).set(a,c.input(v))
    Cell.push([s,a])
  }
  const p=plan({Agent,Start:[[start]],Edge:edges,Closed,Cell})
  const Ready=p('Ready')
  const totals=new Map(Ready.map(([s])=>[s,agents.map(a=>grid.get(s).get(a)).reduce(c.add)]))
  const [lo,hi]=limits.map(x=>c.input(x)),target=c.input(need)
  const Limits=[[c.cmp(lo,hi)]]
  const Range=Ready.map(([s])=>[s,c.cmp(totals.get(s),lo),c.cmp(totals.get(s),hi)])
  const Step=p('Test').map(([s,t])=>[s,t,c.cmp(totals.get(s),totals.get(t))])
  const Local=p('Within').map(([s,a,b])=>[s,a,b,c.cmp(grid.get(s).get(a),grid.get(s).get(b))])
  const Compare=p('Reference').map(([s,t])=>[t,c.cmp(totals.get(s),totals.get(t))])
  const Need=totals.has(start)?[[c.cmp(totals.get(start),target)]]:[]
  const {tests,value}=c.solve()
  const proof=judge({Ready,Incomplete:p('Incomplete'),Limits,Range,Step,Local,Compare,Need,...tests})
  if(proof('Invalid').length)throw Error('bornes inversées')
  return {plan:p,proof,totals:Ready.map(([s])=>[s,value(totals.get(s))])}
}

// Certificat indépendant du graphe. Une action consomme et produit des
// quantités déclarées. Ses conditions d'application peuvent rester inconnues.
const certificate=program([[
  'Gap a,Action a,!Known a',
  'Gain a,Effect a q,Less q',
  'Negative a,Amount a q,Less q',
  'Invalid,Negative a',
  'Growth,Gain a',
  'Incomplete,Gap a','Incomplete,!Closed'
],[
  'Nonincreasing,!Growth,!Incomplete,!Invalid',
  'Impossible,Nonincreasing,Need q,Less q'
]])
export function shortage({actions,effects,initial,need,unit,closed}){
  if(typeof unit!=='string'||!unit)throw Error('unité requise')
  const Action=names(actions),Known=names(effects.map(row=>row[0]))
  const c=exact(),z=c.input(['0','1']),Amount=[]
  function amount(a,x){
    const t=c.input(x)
    Amount.push([a,c.cmp(t,z)])
    return t
  }
  const Effect=effects.map(([a,cost,output])=>{
    if(!actions.includes(a))throw Error('action inconnue')
    return [a,c.cmp(amount(a,cost),amount(a,output))]
  })
  const Need=[[c.cmp(amount(0,initial),amount(1,need))]]
  const {tests:{Less}}=c.solve()
  const proof=certificate({Action,Known,Effect,Need,Amount,Less,Closed:closed===true?[[]]:[]})
  if(proof('Invalid').length)throw Error('stock négatif')
  return proof
}
