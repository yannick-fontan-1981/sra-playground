// B204. Z09. Les deux interprétations parcourent le même graphe d'expressions.
import {program} from './strates.mjs'
import {different} from './termes.mjs'
import {names} from './archive.mjs'
import {arithmetic,scale,natural} from './echelle-ga06.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'

function nonnegative(order){
  const {More,Equal}=signs(order)
  return {More,Equal}
}
const evaluate=program([[
  ...arithmetic,
  'Val g x v,Grade g,Atom x v',
  'Val w x t,World w,True w x,Top t',
  'Val w x z,World w,Atom x v,!True w x,Zero z',
  'LE x y,Less x y','LE x x,Unit x',
  'Val w a y,Not a b,Val w b x,Top t,Add x y t',
  'Val w a x,And a b c,Val w b x,Val w c y,LE x y',
  'Val w a y,And a b c,Val w b x,Val w c y,LE y x',
  'Val w a x,Or a b c,Val w b x,Val w c y,LE y x',
  'Val w a y,Or a b c,Val w b x,Val w c y,LE x y',
  'Degree a v t,Val g a v,Grade g,Top t',
  'Holds a w,Val w a t,World w,Top t'
]])
export function interpret({top,atoms,expressions,worlds}){
  if(!natural(top)||atoms.some(([,v])=>natural(v)>top))throw Error('grille')
  const ids=atoms.map(([x])=>x),all=[...ids,...expressions.map(([x])=>x)]
  names(all);names(worlds.map(([w])=>w))
  const ops={Not:[],And:[],Or:[]},seen=new Set(ids)
  for(const [x,op,...args] of expressions){
    if(!Object.hasOwn(ops,op)||args.length!==(op==='Not'?1:2)||args.some(a=>!seen.has(a)))throw Error('expression')
    ops[op].push([x,...args]);seen.add(x)
  }
  const True=[],c=binaryCircuit(),mass=new Map()
  for(const [w,m,xs] of worlds){
    if(xs.some(x=>!ids.includes(x)))throw Error('atome')
    for(const x of xs)True.push([w,x])
    mass.set(w,c.word(m))
  }
  const proof=evaluate({...scale(top),...ops,Atom:atoms,Grade:[[0]],World:names([...mass.keys()]),True,Top:[[top]]})
  const den=c.sum([...mass.values()])
  const sums=all.map(x=>[x,c.sum(proof('Holds').filter(([a])=>a===x).map(([,w])=>mass.get(w)))])
  const q=c.ask(den,c.zero),{order,output}=c.run()
  const check=normalize({Total:[[q]],...nonnegative(order)})
  return {proof,check,probabilities:check('Defined').flatMap(()=>sums.map(([x,g])=>[x,output.get(g),output.get(den)]))}
}
const normalize=program([['Defined,Total q,More q','NoMass,Total q,Equal q']])

// E22-11, E5-01, K05. Le masque est un symbole observé au même titre qu'un mot.
// Une ligne sans observations d'étalonnage conserve tout le support autorisé.
const infer=program([[
  'Compatible x,Support x s,Reading s',
  'Structural x,Prior x p,More p,Compatible x',
  'Unseen x,Structural x,Empirical,Hit x q,Equal q',
  'Possible x,Prior x p,More p,Hit x q,More q',
  'Possible x,Prior x p,More p,Total x r,Equal r,Compatible x',
  'Unknown x,Prior x p,More p,Total x r,Equal r,Compatible x',
  'Uncertain,Unknown x',
  'Exists,Possible x',
  'Ambiguous,Possible x,Possible y,Diff x y',
  'Calibrated x,Total x r,More r'
],[
  'Impossible,Ready,!Exists',
  'Identified x,Possible x,!Ambiguous',
  'Posterior x,Prior x p,Exists,!Uncertain'
]])

export function observe({priors,signals,support,reading,law=[],samples=[]}){
  const ids=priors.map(([x])=>x)
  names(ids);names(signals)
  if(!signals.includes(reading)||!ids.length||law.length&&samples.length)throw Error('canal')
  if(ids.some(x=>!support.some(([a])=>a===x)))throw Error('support vide')
  const key=(x,s)=>JSON.stringify([x,s]),cells=new Map(),c=binaryCircuit()
  for(const [x,s] of support){
    if(!ids.includes(x)||!signals.includes(s)||cells.has(key(x,s)))throw Error('support')
    cells.set(key(x,s),[])
  }
  for(const [x,s,v] of [...law,...samples.map(([x,s])=>[x,s,'1'])]){
    const cell=cells.get(key(x,s))
    if(!cell)throw Error('lecture hors support')
    cell.push(c.word(v))
  }
  const count=(x,s)=>c.sum(cells.get(key(x,s))??[])
  const totals=new Map(ids.map(x=>[x,c.sum(signals.map(s=>count(x,s)))]))
  const ask=g=>c.ask(g,c.zero)
  const Prior=priors.map(([x,v])=>[x,ask(c.word(v))])
  const Total=ids.map(x=>[x,ask(totals.get(x))])
  const Hit=ids.map(x=>[x,ask(count(x,reading))])
  const {order,output}=c.run()
  const proof=infer({Prior,Hit,Total,Ready:[[]],Diff:different(ids),...nonnegative(order),
    Support:support,Reading:[[reading]],Empirical:samples.length?[[]]:[]})
  const calibrated=proof('Calibrated').map(([x])=>x)
  const likelihoods=calibrated.flatMap(x=>signals.map(s=>[x,s,output.get(count(x,s)),output.get(totals.get(x))]))
  // Dénominateur commun sur les lignes renseignées, y compris si leurs totaux diffèrent.
  const b=binaryCircuit(),copy=g=>b.word(output.get(g).replace(/^0+(?=.)/,''))
  const numerators=proof('Posterior').map(([x])=>{
    const prior=priors.find(([a])=>a===x)[1]
    const factors=calibrated.filter(a=>a!==x).map(a=>copy(totals.get(a)))
    return [x,factors.reduce(b.times,b.times(b.word(prior),copy(count(x,reading))))]
  })
  const sum=b.sum(numerators.map(([,v])=>v)),out=b.run().output
  return {proof,likelihoods,posterior:numerators.map(([x,v])=>[x,out.get(v),out.get(sum)])}
}
