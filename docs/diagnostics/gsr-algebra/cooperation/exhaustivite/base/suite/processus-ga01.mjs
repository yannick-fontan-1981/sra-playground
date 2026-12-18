// B219. Modèles probabilistes exacts. Les nombres binaires sont ceux de B147.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {geometry,ratios} from './reperes-ga01.mjs'
import {couple} from './marginales-ga01.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'

const lump=program([[
  'Witness i j b,Test i j b q,!Equal q',
  'Conflict,Witness i j b',
  'Earlier i,Before j i,Class i a,Class j a'
],[
  'Exact,Ready,!Conflict',
  'Representative a i,Class i a,!Earlier i,!Conflict'
]])
// Poids entiers relatifs par ligne, normalisés séparément.
export function aggregate({states,blocks,weights}){
  names(states);names([...new Set(blocks)])
  const n=states.length
  if(!n||blocks.length!==n||weights.length!==n||weights.some(w=>w.length!==n))throw Error('chaîne')
  const classes=[...new Set(blocks)],c=binaryCircuit(),Class=[],Before=[],Test=[]
  const totals=[],mass=weights.map((row,i)=>{
    const w=row.map(c.word)
    totals.push(c.sum(w))
    Class.push([states[i],blocks[i]])
    for(const j of states.slice(0,i))Before.push([j,states[i]])
    return classes.map(b=>c.sum(w.filter((_,j)=>blocks[j]===b)))
  })
  const valid=totals.map(t=>c.ask(t,c.zero))
  states.forEach((x,i)=>states.slice(0,i).forEach((y,j)=>{
    if(blocks[i]===blocks[j])classes.forEach((b,k)=>Test.push([x,y,b,
      c.ask(c.times(mass[i][k],totals[j]),c.times(mass[j][k],totals[i]))]))
  }))
  const {order,output}=c.run()
  if(valid.some(q=>order.get(q)!=='More'))throw Error('ligne vide')
  const {Equal}=signs(order)
  const proof=lump({Class,Test,Before,Equal,Ready:[[]]})
  const transitions=states.flatMap((x,i)=>classes.map((b,k)=>[x,b,[output.get(mass[i][k]),output.get(totals[i])]]))
  const quotient=proof('Representative').flatMap(([a,x])=>transitions.filter(([y])=>x===y).map(([,b,p])=>[a,b,p]))
  return {proof,transitions,quotient}
}

// Survie stricte. Exponentielle de taux r ou uniforme sur [0,b].
export function residual({law,parameter,age,delay}){
  if(!['uniform','exponential'].includes(law))throw Error('loi')
  const c=geometry(),p=c.scalar(parameter),a=c.scalar(age),t=c.scalar(delay)
  const valid=[p,a,t].map(x=>c.cmp(x,c.zero)),left=c.sub(p,a),end=c.sub(left,t),fresh=c.sub(p,t)
  const horizon=[left,end,fresh].map(x=>c.cmp(x,c.zero)),exponent=c.neg(c.mul(p,t))
  const {value,order}=c.solve()
  if(order.get(valid[0])!=='More'||valid.slice(1).some(q=>order.get(q)==='Less'))throw Error('durée')
  if(law==='exponential'){
    const survival={exp:value(exponent)}
    return {status:'complete',memoryless:true,survival,fresh:survival,order:'Equal'}
  }
  if(order.get(horizon[0])!=='More')return {status:'impossible',memoryless:false}
  const positive=(x,i)=>value(order.get(horizon[i])==='More'?x:c.zero)
  const [survival,baseline]=ratios([[positive(end,1),value(left)],[positive(fresh,2),value(p)]])
  const d=geometry(),q=d.cmp(d.scalar(survival),d.scalar(baseline))
  return {status:'complete',memoryless:false,survival,fresh:baseline,order:d.solve().order.get(q)}
}

// Chaque choc indépendant déclenche simultanément les horloges indiquées.
export function race({clocks,shocks}){
  if(!names(clocks).length)throw Error('horloges')
  if(shocks===undefined)return {status:'underdetermined'}
  const c=geometry(),checks=[],seen=new Set(),covered=new Set()
  const rates=shocks.map(([group,rate])=>{
    const key=JSON.stringify([...group].sort())
    if(!names(group).length||group.some(x=>!clocks.includes(x))||seen.has(key))throw Error('choc')
    seen.add(key);group.forEach(x=>covered.add(x))
    const g=c.scalar(rate)
    checks.push(c.cmp(g,c.zero))
    return g
  })
  if(covered.size!==clocks.length)throw Error('horloge sans choc')
  const total=rates.reduce(c.add,c.zero),r=c.solve()
  if(checks.some(q=>r.order.get(q)!=='More'))throw Error('taux')
  const [mean,...law]=ratios([c.one,...rates].map(g=>[r.value(g),r.value(total)]))
  return {status:'complete',mean,law:law.map((p,i)=>[shocks[i][0],p])}
}

const contact=program([[
  'Hit i,Value i u a,Value i v b,Axes u v,Contact a b'
]])
const bounds=program([[
  'Larger i,Compare i j q,More q','Smaller j,Compare i j q,More q',
  'Larger j,Compare i j q,Less q','Smaller i,Compare i j q,Less q'
],[
  'Min i,Law i,!Larger i','Max i,Law i,!Smaller i'
]])
export function encounters({domain,left,right,relation},budget){
  if(relation.some(row=>row.length!==2||row.some(x=>!domain.includes(x))))throw Error('contact')
  const variables=['x','y'],marginals=[left,right].map((rows,i)=>({scope:[variables[i]],rows:rows.map(([x,w])=>[[x],w])}))
  const family=couple({variables,domain,marginals},budget)
  if(family.status!=='complete')return family
  const hit=contact({Value:family.proof('Value'),Axes:[variables],Contact:relation})
  const set=new Set(hit('Hit').flat()),c=binaryCircuit(),Compare=[]
  const masses=family.laws.map(({weights,total})=>
    [c.sum(weights.filter((_,j)=>set.has(family.ids[j])).map(c.word)),c.word(total)])
  masses.forEach(([n,d],i)=>masses.slice(0,i).forEach(([m,e],j)=>
    Compare.push([i,j,c.ask(c.times(n,e),c.times(m,d))])))
  const {order,output}=c.run()
  const {Less,More}=signs(order)
  const proof=bounds({Law:masses.map((_,i)=>[i]),Compare,Less,More})
  return {status:'complete',family,proof,probabilities:masses.map(row=>row.map(g=>output.get(g)))}
}
