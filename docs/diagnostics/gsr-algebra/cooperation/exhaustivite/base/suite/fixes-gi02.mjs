// B159. Équations positives ET/OU. Un rail calcule μ, l'autre le
// complément de ν par dualité B15. Les rangs sont optionnels.
import {program} from './strates.mjs'
import {names} from './archive.mjs'

const saturate=program([[
  'All p x,Pos p,And x','All p x,Neg p,Or x',
  'Some p x,Pos p,Or x','Some p x,Neg p,And x',
  'Prefix p x t z,All p x,Tick t u,Zero z',
  'Prefix p x t j,Child x i j y,Prefix p x t i,By p y t',
  'By p x u,Prefix p x t i,End x i,Tick t u',
  'By p x u,Child x i j y,Some p x,By p y t,Tick t u',
  'Derived p x,By p x t',
  'Least x,Derived p x,Pos p',
  'Excluded x,Derived p x,Neg p'
],[
  'Greatest x,Node x,!Excluded x',
  'Rank p x u,Tick t u,By p x u,!By p x t',
  'Choice p x y,Some p x,Rank p x u,Tick t u,Child x i j y,By p y t'
]])
export const key=(...parts)=>JSON.stringify(parts)
export function fixed(equations,{ranked=false}={}){
  const ids=equations.map(([x])=>x),Node=names(ids),known=new Set(ids)
  const And=[],Or=[],Child=[],End=[]
  for(const [x,op,ys] of equations){
    if(!['and','or'].includes(op)||!Array.isArray(ys)||!Array.from(ys).every(y=>known.has(y)))
      throw Error('équation positive mal formée')
    const gates=op==='and'?And:Or
    gates.push([x])
    ys.forEach((y,i)=>Child.push([x,i,i+1,y]))
    End.push([x,ys.length])
  }
  const Tick=ranked?ids.map((_,i)=>[i,i+1]):[[0,0]]
  return saturate({Node,And,Or,Child,End,Tick,Zero:[[0]],Pos:[[1]],Neg:[[0]]})
}

// Câblage de portes par identités structurées. Les lignes d'une même
// relation sont des fils, y compris si le groupe de fils est vide.
export function index(rows){
  const map=new Map()
  for(const [x,...tail] of rows){
    if(!map.has(x))map.set(x,[])
    map.get(x).push(tail)
  }
  return x=>map.get(x)??[]
}

const argument=program([[
  'Accepted x,In x g,Least g',
  'Rejected y,Accepted x,Attack x y',
  'Defends z y x,Accepted z,Attack z y,Attack y x,Accepted x'
],[
  'Undecided x,In x g,!Accepted x,!Rejected x'
]])
export function grounded({nodes,attacks,closed}){
  names(nodes)
  if(closed!==true||!attacks.every(r=>r.length===2&&r.every(x=>nodes.includes(x))))throw Error('attaques incomplètes')
  const attackers=index(attacks.map(([x,y])=>[y,x]))
  const In=nodes.map(x=>[x,key('in',x)])
  const p=fixed(In.flatMap(([x,g])=>[
    [g,'and',attackers(x).map(([y])=>key('out',y))],
    [key('out',x),'or',attackers(x).map(([y])=>key('in',y))]
  ]))
  return argument({In,Least:p('Least'),Attack:attacks})
}
