import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {tuples} from './motifs-gi06.mjs'
import {closure} from './cloture-gi08.mjs'
import {take} from './machines-gi02.mjs'

export function subsets(items,budget){
  const words=tuples(['0','1'],items.length,budget)
  if(!words)return null
  return {Case:words.Row,Digit:words.Digit,Item:items.map((x,i)=>[i+1,x]),One:[['1']]}
}
export const pick='In h x,Digit h j b,Item j x,One b'
const reduce=program([[
  pick,'Block h r,In h x,Unless r x'
],[
  'Edge h r a,Case h,Head r a,!Block h r',
  'Alt h r j a,Edge h r x,Need r j a'
]])
const compare=program([[
  'Extra h a,Reached h a,!In h a','Lack h a,In h a,!Reached h a',
  'Bad h,Extra h a','Bad h,Lack h a'
],['Model h,Stable h i,!Bad h','Exists,Model h'],['None,Ready,!Exists']])
export function stable(atoms,rules,budget=4096){
  const Node=[...names(atoms),[0]], masks=subsets(atoms,budget)
  if(!masks)return {status:'interrupted'}
  const Head=[],Unless=[],Need=[],End=[],Step=[]
  for(const [i,{head,body=[],not=[]}] of rules.entries()){
    // Une contrainte sans tête dérive le témoin interne 0, hors de tout masque.
    if((head!==undefined&&!atoms.includes(head))||![...body,...not].every(x=>atoms.includes(x)))throw Error('atome absent')
    Head.push([i,head??0])
    for(const a of not)Unless.push([i,a])
    for(const [j,a] of body.entries()){Need.push([i,j+1,a]);Step.push([i,j,j+1])}
    End.push([i,body.length])
  }
  const reduct=reduce({...masks,Head,Unless,Need})
  const proof=closure({Node,Case:masks.Case,End,Step,...take(reduct,'Edge Alt')})
  return {status:'complete',proof,reduct,verdict:compare({...take(proof,'Reached Stable'),In:reduct('In'),Ready:[[]]})}
}

// Masques de retrait. Le masque zéro sert de référence même si le graphe était déjà disjoint.
const disconnect=program([[
  pick,'Nonempty h,In h x'
],[
  'NotSubset h k,In h x,Case k,!In k x'
],[
  'Smaller h k,NotSubset k h,!NotSubset h k',
  'Alive h x,Case h,Vertex x,!In h x',
  'Path h x x,Alive h x',
  'Path h x y,Link e x y,Alive h x,Alive h y,!In h e',
  'Path h x z,Path h x y,Path h y z',
  'Component h x y,Path h x y,Path h y x',
  'Base x y,Zero z,Path z x y'
],[
  'Lost h x y,Base x y,Alive h x,Alive h y,!Path h x y',
  'Redundant h x y,Lost h x y,Smaller k h,Lost k x y',
  'Many h,Smaller k h,Nonempty k'
],[
  'Minimal h x y,Lost h x y,!Redundant h x y',
  'Critical a x y,Lost h x y,In h a,!Many h'
]])
export function cuts(vertices,edges,{directed=false,budget=4096}={}){
  const items=[...vertices,...edges.map(([e])=>e)]
  names(items)
  for(const [,x,y] of edges)if(!vertices.includes(x)||!vertices.includes(y))throw Error('sommet absent')
  const masks=subsets(items,budget)
  if(!masks)return {status:'interrupted'}
  const Link=directed?edges:edges.flatMap(([e,x,y])=>[[e,x,y],[e,y,x]])
  return {status:'complete',proof:disconnect({...masks,Vertex:names(vertices),Link,Zero:[[0]]})}
}

// Longueur du préfixe = coût déjà payé. At(x) reste déterministe.
// Les arcs de Bellman conservent toutes les réparations minimales.
const mend=program([[
  'Missing x a p,Need x a p,!Holds x p','Blocked x a,Missing x a p',
  'Known x a,Arc x a y',
  'Lt i j,Tick i j','Lt i k,Lt i j,Tick j k'
],[
  'Open x a y,Arc x a y,!Blocked x a',
  'At z x,Start x,Zero z',
  'At j y,At i x,Plan i a y,Tick i j,Open x a y',
  'Tried i x a y,At i x,Plan i a y',
  'Guard i p,Tried i x a y,Missing x a p',
  'Unknown i a,Tried i x a y,!Known x a',
  'Effect i y u,Tried i x a y,Open x a u,!Self y u',
  'Limit i,Tried i x a y,Budget i',
  'WrongGoal i x,At i x,Last i,!Goal x',
  'Can i x,Time i,Goal x',
  'Can i x,Open x a y,Tick i j,Can j y',
  'Feasible i x,At i x,Can i x',
  'Later i,Feasible i x,Feasible j y,Lt i j',
  'Any,Feasible i x'
],[
  'Resume i x,Feasible i x,!Later i',
  'Keep i a y,Resume j x,Lt i j,Plan i a y',
  'NoRepair,Zero z,!Any',
  'Dist x z,Goal x,Zero z',
  'Dist x j,Open x a y,Dist y i,Tick i j',
  'Long x j,Dist x i,Dist x j,Lt i j'
],[
  'Best x i,Dist x i,!Long x i',
  'Tail i x,Resume i x',
  'Choose i x a y,Tail i x,Open x a y,Best x j,Tick k j,Best y k',
  'Tail j y,Choose i x a y,Tick i j'
]])
export function repair({states,start,goals,plan,arcs,holds=[],budget}){
  const vertices=names(states),Need=[],Arc=[]
  if(!Number.isSafeInteger(budget)||budget<0)throw Error('budget')
  names(goals)
  if(![...goals,start,...plan.map(([,y])=>y)].every(x=>states.includes(x)))throw Error('état')
  const seen=new Set()
  for(const [x,a,y,guards=[]] of arcs){
    const k=JSON.stringify([x,a])
    if(!states.includes(x)||!states.includes(y)||seen.has(k))throw Error('transition')
    seen.add(k);Arc.push([x,a,y])
    for(const p of guards)Need.push([x,a,p])
  }
  const Time=Array.from({length:budget+1},(_,i)=>[i])
  return mend({Arc,Need,Holds:holds,Goal:names(goals),Start:[[start]],Zero:[[0]],Time,
    Self:vertices.map(([x])=>[x,x]),Tick:Time.slice(1).map(([j])=>[j-1,j]),
    Plan:plan.map(([a,y],i)=>[i,a,y]),Budget:[[budget]],Last:[[plan.length]]})
}
