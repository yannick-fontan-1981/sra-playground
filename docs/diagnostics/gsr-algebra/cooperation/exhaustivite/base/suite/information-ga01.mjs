// B207. T02. Comparer le gain optimal avec et sans accès au signal.
// Les gains et les quatre coûts sont exprimés dans une même unité.
import {program} from './strates.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'
import {exact,zero} from './rationnels-ga02.mjs'
import {names} from './archive.mjs'
import {ticks} from './correspondances-gi01.mjs'

const plan=program([[
  'Available r,Mass r q,More q','Null r,Mass r q,Equal q',
  'Branch r,Available r,Signal r',
  'Active,Available r,Common r',
  'Scenario r i,Common r,Event i s','Scenario s i,Event i s',
  'After i j,Next i j','After i k,After i j,Next j k'
]])
const maximize=program([[
  'Beaten r a,Pair r a b q,Less q',
  'Beaten r b,Pair r a b q,More q'
],[
  'Best r a,Available r,Index i a,!Beaten r a',
  'Later r a,Best r a,Best r b,Index i b,Index j a,After i j'
],[
  'Witness r a,Best r a,!Later r a'
]])
const verdict=program([[
  'Invest,Net q,More q','Avoid,Net q,Less q','Tie,Net q,Equal q'
]])
const natural=x=>typeof x==='string'&&/^[01]+$/.test(x)
export function information({actions,outcomes,joint,returns,preparation,measurement}){
  // outcomes [état, action, gain signé, coût de fin], joint [état, réponse, masse]
  // returns [réponse, coût de retour]. Les réponses sont des chaînes, 0 désigne le choix commun.
  const Index=names(actions).map(([a],i)=>[i,a]),Signal=names(returns.map(([r])=>r))
  if(!Index.length||![preparation,measurement,...returns.map(([,x])=>x)].every(natural))throw Error('coût')
  const c=exact(),amount=x=>c.input([x,'1']),sum=xs=>xs.reduce(c.add,c.input(zero))
  const sub=(a,b)=>c.add(a,c.neg(b))
  const cells=new Map(),key=(x,a)=>JSON.stringify([x,a])
  for(const [x,a,v,d] of outcomes){
    if(!actions.includes(a)||cells.has(key(x,a))||!natural(d))throw Error('issue')
    cells.set(key(x,a),sub(amount(v),amount(d)))
  }
  const b=binaryCircuit(),mass=new Map([[0,[]],...returns.map(([r])=>[r,[]])])
  const Event=joint.map(([x,r,w],i)=>{
    if(!mass.has(r)||typeof r!=='string'||typeof x!=='string'||actions.some(a=>!cells.has(key(x,a))))throw Error('loi')
    const g=b.word(w)
    mass.get(0).push(g);mass.get(r).push(g)
    return [i,r]
  })
  const totals=[...mass].map(([r,gs])=>[r,b.sum(gs)])
  const Mass=totals.map(([r,g])=>[r,b.ask(g,b.zero)])
  const {order,output}=b.run(),{More,Equal}=signs(order)
  const ctx=plan({Common:[[0]],Event,Signal,Mass,More,Equal,Next:ticks(actions.length-1)})
  if(!ctx('Active').length)return {ctx,status:'empty'}
  const Pair=[],scores=new Map()
  for(const [r] of ctx('Available')){
    const indices=ctx('Scenario').filter(([s])=>s===r).map(([,i])=>i)
    const row=actions.map(a=>sum(indices.map(i=>{
      const [x,,w]=joint[i]
      return c.mul(amount(w),cells.get(key(x,a)))
    })))
    scores.set(r,row)
    for(let i=0;i<actions.length;i++)for(let j=0;j<i;j++)
      Pair.push([r,actions[i],actions[j],c.cmp(row[i],row[j])])
  }
  const tests=c.solve().tests
  const policy=maximize({Index,Pair,Less:tests.Less,More:tests.More,After:ctx('After'),Available:ctx('Available')})
  const winners=new Map(policy('Witness').map(([r,a])=>[r,scores.get(r)[actions.indexOf(a)]]))
  const total=r=>output.get(totals.find(([s])=>s===r)[1]).replace(/^0+(?=.)/,'')
  const mean=g=>c.mul(g,c.input(['1',total(0)]))
  const direct=mean(winners.get(0))
  const adaptive=sub(mean(sum(ctx('Branch').map(([r])=>{
    const [,cost]=returns.find(([s])=>r===s)
    return sub(winners.get(r),c.mul(amount(total(r)),amount(cost)))
  }))),c.add(amount(preparation),amount(measurement)))
  const value=sub(adaptive,direct)
  const Net=[[c.cmp(value,c.input(zero))]]
  const result=c.solve()
  return {status:'complete',ctx,policy,proof:verdict({Net,...result.tests}),
    direct:result.value(direct),adaptive:result.value(adaptive),value:result.value(value)}
}
