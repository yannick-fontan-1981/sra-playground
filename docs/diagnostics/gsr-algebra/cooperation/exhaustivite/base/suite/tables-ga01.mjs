// B144. Les requêtes et les sélections sont dérivées. B40 exécute les
// expressions binaires exactes, y compris les écarts entre gains signés.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'

const key=JSON.stringify
function table(domains,rows,signed=false) {
  const sets=domains.map(xs=>{
    if (!names(xs).length) throw Error('axe vide')
    return new Set(xs)
  })
  const values=new Map()
  for (const row of rows) {
    const tuple=row.slice(0,-1), value=row.at(-1)
    if (tuple.length!==sets.length || !tuple.every((x,i)=>sets[i].has(x)) ||
        typeof value!=='string' || !(signed?/^-?[01]+$/:/^[01]+$/).test(value) ||
        values.has(key(tuple))) throw Error('case invalide ou répétée')
    values.set(key(tuple),value)
  }
  return values
}

const margins=program([[
  'Cell x y z,Data x y z',
  'Domain x y z,X x,Y y,Z z'
],[
  'Gap x y z,Domain x y z,!Cell x y z',
  'Missing y,Gap x y z'
],[
  'Ready y,Y y,!Missing y',
  'Test x y z,Domain x y z,Ready y'
]])
const independence=program([[
  'Null y,Total y q,Equal q',
  'Positive y,Total y q,More q',
  'Mismatch x y z,Test x y z q,Less q',
  'Mismatch x y z,Test x y z q,More q',
  'Dependent y,Mismatch x y z',
  'Counterexample,Dependent y',
  'Incomplete,Missing y',
  'Defined,Positive y'
],[
  'Factorized y,Positive y,!Dependent y',
  'Independent,Defined,!Incomplete,!Counterexample',
  'ZeroLaw,Root k,!Defined,!Incomplete'
]])
export function conditional({xs,ys,zs,masses}) {
  const values=table([xs,ys,zs],masses)
  const p=margins({X:names(xs),Y:names(ys),Z:names(zs),Data:masses.map(row=>row.slice(0,3))})
  const {word,sum,times,ask,zero,run}=binaryCircuit()
  const at=(x,y,z)=>word(values.get(key([x,y,z])))
  const totals=new Map(), Total=[], Test=[]
  for (const [y] of p('Ready')) {
    const n=sum(xs.flatMap(x=>zs.map(z=>at(x,y,z))))
    totals.set(y,n)
    Total.push([y,ask(n,zero)])
  }
  for (const [x,y,z] of p('Test')) {
    const left=times(at(x,y,z),totals.get(y))
    const right=times(sum(zs.map(t=>at(x,y,t))),sum(xs.map(t=>at(t,y,z))))
    Test.push([x,y,z,ask(left,right)])
  }
  const proof=independence({Total,Test,Missing:p('Missing'),Root:[[0]],...signs(run().order)})
  return {proof,gaps:p('Gap')}
}

const plans=program([[
  'Domain a s,Option a,Scenario s'
],[
  'Gap a s,Domain a s,!Cell a s',
  'Incomplete,Gap a s'
],[
  'Compare a s b t,Domain a s,Domain b t,!Incomplete'
]])
const ranks=program([[
  'Beaten a s,Pair a s b s q,Less q',
  'NotWorst a s,Pair a s a t q,More q'
],[
  'Best a s,Cell a s,!Beaten a s',
  'Worst a s,Cell a s,!NotWorst a s',
  'Below a,Worst a s,Worst b t,Pair a s b t q,Less q',
  'Benchmark a s b,Cell a s,Best b s'
],[
  'Maximin a,Option a,!Below a'
]])
const choice=program([[
  'NotMax a s,Pair a s a t q,Less q'
],[
  'WorstRegret a s,Cell a s,!NotMax a s',
  'Worse a,WorstRegret a s,WorstRegret b t,Pair a s b t q,More q'
],[
  'Minimax a,Option a,!Worse a',
  'Selected a,UseGain,Maximin a',
  'Selected a,UseRegret,Minimax a',
  'NeedCriterion,!UseGain,!UseRegret'
]])

function compareTable(requests,build) {
  const circuit=binaryCircuit(), gates=build(circuit)
  const {ask,plus}=circuit
  const Pair=requests.map(([a,s,b,t])=>{
    const [p,m]=gates.get(key([a,s])), [u,v]=gates.get(key([b,t]))
    return [a,s,b,t,ask(plus(p,v),plus(m,u))]
  })
  const {order,output}=circuit.run()
  return {Pair,order,values:[...gates].map(([k,[p,m]])=>[...JSON.parse(k),output.get(p),output.get(m)])}
}
export function prudence({options,scenarios,gains,unit,criterion=null}) {
  if (!['maximin','minimax-regret',null].includes(criterion)) throw Error('critère invalide')
  if (!unit || typeof unit!=='string') throw Error('unité requise')
  const values=table([options,scenarios],gains,true)
  const Option=names(options),Cell=gains.map(r=>r.slice(0,2))
  const plan=plans({Option,Scenario:names(scenarios),Cell})
  if (plan('Incomplete').length) return {status:'incomplete',gaps:plan('Gap')}
  const requests=plan('Compare')
  function inputs({zero,word}) {
    return new Map([...values].map(([k,v])=>[k,v.startsWith('-')?[zero,word(v.slice(1))]:[word(v),zero]]))
  }
  const gain=compareTable(requests,inputs)
  const {Less,More}=signs(gain.order)
  const rank=ranks({Pair:gain.Pair,Less,More,Cell,Option})
  const regret=compareTable(requests,circuit=>{
    const initial=inputs(circuit), diff=new Map()
    for (const [a,s,b] of rank('Benchmark')) {
      const [p,m]=initial.get(key([b,s])),[u,v]=initial.get(key([a,s]))
      // Tous les meilleurs ex æquo ont la même valeur.
      diff.set(key([a,s]),[circuit.plus(p,v),circuit.plus(m,u)])
    }
    return diff
  })
  const cmp=signs(regret.order)
  const proof=choice({Pair:regret.Pair,Less:cmp.Less,More:cmp.More,Cell,Option,
    Maximin:rank('Maximin'),UseGain:criterion==='maximin'?[[]]:[],
    UseRegret:criterion==='minimax-regret'?[[]]:[]})
  return {status:'complete',unit,rank,proof,regrets:regret.values}
}
