// B213. R09. Une politique fixe une action activée par état observable.
// Les buts sont absorbants. Un cul-de-sac hors but est un échec.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {assign} from './contraintes-gi04.mjs'
import {binaryCircuit} from './ratios-binaires.mjs'
import {geometry} from './reperes-ga01.mjs'
import {minimize} from './contraintes-ga01.mjs'

const menu=program([[
  'Enabled x a,Move x a y i,!Goal x',
  'Decision x,Enabled x a'
]])
const analyse=program([[
  'Arc h x y i,Value h x a,Move x a y i',
  'Path h x y,Arc h x y i',
  'Path h x z,Path h x y,Arc h y z i',
  'Reach h x,Solution h,Initial x',
  'Reach h y,Initial x,Path h x y',
  'Can h x,Solution h,Goal x',
  'Can h x,Path h x y,Goal y',
  'Cycle h x,Reach h x,Path h x x',
  'Loop h,Cycle h x',
  'Won h,Solution h,Initial x,Goal x',
  'Live h x,Reach h x,Can h x,!Goal x'
],[
  'Lost h,Solution h,Initial x,!Can h x',
  'Trap h x,Reach h x,!Can h x','Unsafe h,Trap h x',
  'Good h x i,Live h x,Arc h x y i,Goal y',
  'Bad h x i,Live h x,Arc h x y i,!Can h y',
  'Inner h x y i,Live h x,Arc h x y i,Live h y'
],[
  'Fair h,Solution h,!Unsafe h',
  'Bounded h,Solution h,!Unsafe h,!Loop h'
]])
const trim=x=>x.replace(/^0+(?=.)/,'')
// Éliminer les retours en k avant de redistribuer les arcs entrants en k.
// Les identifiants numériques 0 et 1 sont réservés aux deux puits.
function probability(p,h,start,weights){
  const rows=op=>p(op).filter(([j])=>j===h)
  if(rows('Won').length)return ['1','1']
  let live=rows('Live').map(([,x])=>x)
  if(rows('Lost').length)return ['0','1']
  const edges=[...rows('Good').map(([,x,i])=>[x,1,i]),...rows('Bad').map(([,x,i])=>[x,0,i]),
    ...rows('Inner').map(([,x,y,i])=>[x,y,i])]
  const key=(x,y)=>JSON.stringify([x,y])
  function matrix(states,entry){
    const c=binaryCircuit(),gates=[]
    for(const x of states)for(const y of [...states,0,1])gates.push([key(x,y),entry(c,x,y)])
    const {output}=c.run()
    return new Map(gates.map(([k,g])=>[k,trim(output.get(g))]))
  }
  let table=matrix(live,(c,x,y)=>c.sum(edges.filter(([u,v])=>x===u&&y===v).map(([,,i])=>c.word(weights[i]))))
  for(const k of live.filter(x=>x!==start)){
    live=live.filter(x=>x!==k)
    const get=(c,x,y)=>c.word(table.get(key(x,y)))
    table=matrix(live,(c,x,y)=>{
      const exit=c.sum([...live,0,1].map(t=>get(c,k,t)))
      return c.plus(c.times(get(c,x,y),exit),c.times(get(c,x,k),get(c,k,y)))
    })
  }
  const c=binaryCircuit(),n=c.word(table.get(key(start,1))),d=c.plus(n,c.word(table.get(key(start,0))))
  const {output}=c.run()
  return [trim(output.get(n)),trim(output.get(d))]
}
export function policies({states,actions,start,goals,moves},budget=4096){
  names(states);names(actions)
  if(!states.includes(start)||goals.some(x=>!states.includes(x)))throw Error('état')
  const Goal=names(goals)
  const Move=moves.map(([x,a,y,w],i)=>{
    if(!states.includes(x)||!states.includes(y)||!actions.includes(a)||typeof w!=='string'||!/^0*1[01]*$/.test(w))
      throw Error('transition')
    return [x,a,y,i]
  })
  const f=menu({Move,Goal}),nodes=f('Decision').map(([x])=>x)
  const t=assign(nodes,actions.length?actions:['idle'],nodes.map(x=>({scope:[x],
    rows:f('Enabled').filter(([s])=>s===x).map(([,a])=>[a])})),false,budget)
  if(!t.proof)return t
  const Solution=t.proof('Solution'),Value=t.proof('Value')
  const proof=analyse({Move,Goal,Solution,Value,Initial:[[start]]})
  const weights=moves.map(row=>row[3]),c=geometry()
  const chances=Solution.map(([h])=>[h,probability(proof,h,start,weights)])
  const best=minimize(c,chances.map(([h,q])=>[h,c.neg(c.input(q))])).proof
  return {status:'complete',proof,best,chances,policy:Value}
}
