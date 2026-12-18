// B219. Clôtures par seuil et contributions marginales.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {subsets,pick} from './retraits-plans.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {assign} from './contraintes-gi04.mjs'
import {cardinal,minimize} from './contraintes-ga01.mjs'
import {geometry} from './reperes-ga01.mjs'
import {interrupted} from './logique-gi01.mjs'

const spread=program([[
  pick,
  'Active h x,In h x',
  'Count h x z z,Case h,Limit x k,Zero z',
  'Count h x j n,Count h x i n,Next i j',
  'Count h x j m,Count h x i n,Next i j,Item j y,Edge y x,Active h y,Next n m',
  'Active h x,Count h x j k,Limit x k'
],[
  'Missing h x,Case h,Target x,!Active h x',
  'Short h,Missing h x'
],[
  'Cover h,Case h,!Short h'
]])
export function diffusion({vertices,edges,limits,target=vertices},budget=4096){
  names(vertices)
  if(limits.length!==vertices.length||limits.some(k=>!Number.isSafeInteger(k)||k<0)||
    edges.some(e=>e.length!==2||e.some(x=>!vertices.includes(x)))||
    target.some(x=>!vertices.includes(x)))throw Error('réseau')
  const masks=subsets(vertices,budget)
  if(!masks)return interrupted
  const proof=spread({...masks,Edge:edges,Next:ticks(vertices.length),Target:names(target),
    Limit:vertices.map((x,i)=>[x,limits[i]]),Zero:[[0]]})
  const c=geometry(),gates=proof('Cover').map(([h])=>
    [h,c.scalar([cardinal(proof('In').filter(([i])=>h===i)),'1'])])
  return {status:'complete',proof,minimum:minimize(c,gates)}
}

const chain=program([[
  'Prefix h j x,Value h s x,Slot s i j',
  'Prefix h j x,Prefix h i x,Slot s i j'
],[
  'Wrong h i t,Solution h,At i,Member t x,!Prefix h i x',
  'Wrong h i t,Prefix h i x,Coalition t,!Member t x'
],[
  'Worth h i t,Solution h,At i,Coalition t,!Wrong h i t',
  'Step h x a b,Value h s x,Slot s i j,Worth h i a,Worth h j b'
]])
export function marginal({players,values},budget=4096){
  if(!names(players).length)throw Error('participants')
  const ids=players.map((_,i)=>String(i)),Slot=ids.map((s,i)=>[s,i,i+1])
  const Member=[],Coalition=[],seen=new Set()
  for(const [t,[team]] of values.entries()){
    names(team)
    const key=JSON.stringify([...team].sort())
    if(seen.has(key)||team.some(x=>!players.includes(x)))throw Error('coalition')
    seen.add(key);Coalition.push([t])
    for(const x of team)Member.push([t,x])
  }
  if(BigInt(values.length)!==2n**BigInt(players.length))throw Error('valeurs incomplètes')
  const order=assign(ids,players,[],true,budget)
  if(!order.proof)return interrupted
  const Solution=order.proof('Solution'),Value=order.proof('Value')
  const proof=chain({Value,Solution,Slot,Member,Coalition,At:[[0],...Slot.map(([,,j])=>[j])]})
  const c=geometry(),worth=values.map(([,v])=>c.scalar(v))
  const steps=proof('Step').map(([h,x,a,b])=>[h,x,c.sub(worth[b],worth[a])])
  const mean=c.input([cardinal(Solution),'1'],true)
  const combine=gs=>{
    if(gs.length===1)return gs[0]
    const k=Math.floor(gs.length/2)
    return c.add(combine(gs.slice(0,k)),combine(gs.slice(k)))
  }
  const average=players.map(x=>c.mul(mean,combine(steps.filter(([,p])=>x===p).map(([,,v])=>v))))
  const r=c.solve()
  return {status:'complete',proof,shares:players.map((x,i)=>[x,r.value(average[i])]),
    margins:steps.map(([h,x,g])=>[h,x,r.value(g)])}
}
