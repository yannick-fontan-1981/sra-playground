// E23-05. Coordonnées entières sur une échelle commune, rayon sur la même échelle.
import {calculus} from './calcul-ga02.mjs'
import {names} from './archive.mjs'
import {program} from './strates.mjs'
import {cardinal} from './contraintes-ga01.mjs'
import {interrupted} from './logique-gi01.mjs'

const graph=program([[
  'Near i j,Compare i j a b,!More a,!More b',
  'Same i j,Location i j q,Equal q',
  'Split,Location i j q,!Equal q'
],[
  'Consensus,Ready,!Split'
]])
const done=program([[
  'Moved i,Check i q,!Equal q','Change,Moved i'
],[
  'Fixed,Ready,!Change'
]])
const product=(c,gs)=>gs.reduce(c.mul,c.one)
function common(values){
  const c=calculus(),inputs=values.map(x=>Number.isSafeInteger(x)?[x.toString(2),'1']:x)
  inputs.forEach(c.scalar)
  const den=inputs.map(([,d])=>c.scalar([d,'1']))
  const numbers=inputs.map(([n],i)=>c.mul(c.scalar([n,'1']),product(c,den.filter((_,j)=>i!==j))))
  c.natural(numbers.at(-1))
  const total=product(c,den),r=c.solve()
  return {values:numbers.slice(0,-1).map(r.value),radius:r.value(numbers.at(-1)),den:r.value(total)}
}
export function opinions({agents,initial,radius},budget=256){
  if(!names(agents).length||initial.length!==agents.length||!Number.isSafeInteger(budget)||budget<0)
    throw Error('population')
  let state=common([...initial,radius])
  const trace=[]
  for(let t=0;t<budget;t++){
    const c=calculus(),v=state.values.map(c.scalar),d=c.scalar(state.radius),Compare=[],Location=[]
    agents.forEach((x,i)=>agents.forEach((y,j)=>{
      Compare.push([x,y,c.cmp(c.sub(v[i],v[j]),d),c.cmp(c.sub(v[j],v[i]),d)])
      Location.push([x,y,c.cmp(v[i],v[j])])
    }))
    const {More,Equal}=c.solve().tests,proof=graph({Compare,Location,More,Equal,Ready:[[]]})
    const b=calculus(),old=state.values.map(b.scalar)
    const rows=agents.map(x=>proof('Near').filter(([i])=>i===x))
    const sizes=rows.map(row=>cardinal(row)),distinct=[...new Set(sizes)]
    const factor=skip=>product(b,distinct.filter(k=>k!==skip).map(k=>b.scalar([k,'1'])))
    const scale=factor(),sums=rows.map(row=>b.sum(row.map(([,j])=>old[agents.indexOf(j)])))
    const next=sums.map((g,i)=>b.mul(g,factor(sizes[i])))
    const den=b.mul(scale,b.scalar(state.den)),reach=b.mul(scale,b.scalar(state.radius))
    const Check=next.map((g,i)=>[agents[i],b.cmp(g,b.mul(old[i],scale))])
    const r=b.solve(),movement=done({Check,Equal:r.tests.Equal,Ready:[[]]})
    const values=state.values.map(([n])=>[n,state.den[0]])
    trace.push({values,proof,movement})
    if(movement('Fixed').length)return {status:'complete',trace,values,proof}
    state={values:next.map(r.value),radius:r.value(reach),den:r.value(den)}
  }
  return {...interrupted,trace}
}
