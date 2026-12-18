// B207. E15-07, E15-08. Une clôture de Horn par événement élémentaire.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'
import {derive} from './preuves-gi05.mjs'
import {masks,interrupted} from './logique-gi01.mjs'
import {scale,arithmetic,natural} from './echelle-ga06.mjs'

const support=program([[
  'Possible,True i',
  'Counter i,Atom i,!True i',
  'Failure,Counter i',
  'NullCounter i,Counter i,Mass i q,Equal q',
  'PositiveCounter i,Counter i,Mass i q,More q',
  'Exception,PositiveCounter i',
  'Defined,Total q,More q','NoMass,Total q,Equal q'
],[
  'Necessary,Atom i,!Failure',
  'AlmostSure,Defined,!Exception'
]])
function integrate({facts,rules,goal},events,c){
  if(!facts.includes(goal)||!events.length)throw Error('objectif ou support')
  const Atom=names(events.map(([id])=>id)),True=[],Mass=[],hits=[]
  for(const [id,g,assume] of events){
    const p=derive({facts,rules},{Train:[],Support:[]},assume)
    for(const [x] of p('True'))if(x===goal){True.push([id]);hits.push(g)}
    Mass.push([id,c.ask(g,c.zero)])
  }
  const n=c.sum(hits),d=c.sum(events.map(([,g])=>g)),Total=[[c.ask(d,c.zero)]]
  const {order,output}=c.run(),{More,Equal}=signs(order)
  const proof=support({Atom,True,Mass,Total,More,Equal})
  return {status:'complete',proof,probability:proof('Defined').map(()=>[output.get(n),output.get(d)])}
}
// La table jointe énumère les possibles, y compris ceux de masse nulle.
export function events(theory,rows){
  const c=binaryCircuit()
  return integrate(theory,rows.map(([i,w,xs])=>[i,c.word(w),xs]),c)
}
export function independent(theory,sources,budget=4096){
  const m=masks(sources.map(([x])=>x),budget)
  if(!m)return interrupted
  const c=binaryCircuit(),weights=new Map()
  for(const [x,no,yes] of sources){
    if(!(no+yes).includes('1'))throw Error('source vide')
    weights.set(x,[c.word(no),c.word(yes)])
  }
  const rows=m.Case.map(([i])=>{
    const row=m.Mask.filter(([j])=>i===j)
    return [String(i),row.map(([,x,v])=>weights.get(x)[v]).reduce(c.times,c.word('1')),
      row.filter(([,,b])=>b===1).map(([,x])=>x)]
  })
  return {...integrate(theory,rows,c),m}
}

// Temps uniforme sur [0,1]. Les bornes sont des multiples de 1/grid.
// Chaque point est possible, seuls les intervalles ouverts portent une masse.
const split=program([[
  ...arithmetic,
  'LE i i,Unit i','LE i j,Less i j',
  'Left r i,Bounds r a b,Less a i',
  'Left r a,Bounds r a b,ClosedLeft r',
  'Right r i,Bounds r a b,Less i b',
  'Right r b,Bounds r a b,ClosedRight r',
  'Point i x,Left r i,Right r i,Fact r x',
  'Span i x,Inc i j,Bounds r a b,LE a i,LE j b,Fact r x'
]])
export function uniform(theory,{grid,intervals}){
  if(!natural(grid))throw Error('grille')
  const Bounds=[],ClosedLeft=[],ClosedRight=[],Fact=[]
  for(const [r,[x,a,b,l,h]] of intervals.entries()){
    if(!theory.facts.includes(x)||natural(a)>natural(b)||b>grid||
      typeof l!=='boolean'||typeof h!=='boolean')throw Error('intervalle')
    Bounds.push([r,a,b]);Fact.push([r,x])
    if(l)ClosedLeft.push([r])
    if(h)ClosedRight.push([r])
  }
  const cells=scale(grid)
  const f=split({...cells,Bounds,Fact,ClosedLeft,ClosedRight})
  const rows=(op,domain,w)=>domain.map(([i])=>[op+i,w,f(op).filter(([j])=>j===i).map(([,x])=>x)])
  return events(theory,[...rows('Point',cells.Unit,'0'),...rows('Span',cells.Inc,'1')])
}
