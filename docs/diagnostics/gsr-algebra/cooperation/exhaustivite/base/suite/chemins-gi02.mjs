// B141. Un schéma de clôture pour les modes de grille et les graphes étiquetés.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

const next = xs => xs.slice(1).map((x,i)=>[xs[i],x])
const order = [
  'Path k x y,Arc k x y',
  'Path k x z,Path k x y,Arc k y z',
  'Reach k x x,Mode k,Vertex x',
  'Reach k x y,Path k x y'
]
const raster = program([[...order,
  'Vertex i,Cell i x y v',
  'Near a b,Axis a b',
  'Near b a,Axis a b',
  'Side i j,Cell i x y v,Cell j u y w,Near x u',
  'Side i j,Cell i x y v,Cell j x t w,Near y t',
  'Corner i j,Cell i x y v,Cell j u t w,Near x u,Near y t',
  'Row i j,Cell i x y v,Cell j u y w',
  'Column i j,Cell i x y v,Cell j x t w',
  'Diagonal x y x y,Cell i x y v',
  'Diagonal x y u t,Diagonal x y a b,Axis a u,Axis b t,Cell i u t c',
  'Diag i j,Cell i x y v,Cell j u t w,Diagonal x t u y',
  'Diag j i,Cell i x y v,Cell j u t w,Diagonal x t u y',
  'Diag i j,Cell i x y v,Cell j u t w,Diagonal x y u t',
  'Diag j i,Cell i x y v,Cell j u t w,Diagonal x y u t',
  'Neighbor k i j,Mode k,Side i j',
  'Neighbor k i j,Eight k,Corner i j',
  'Arc k i j,Neighbor k i j,Cell i x y v,Cell j u t v'
]])
export function gridProof(rows) {
  const width = rows[0]?.length, Cell = []
  if (!width) throw Error('grille vide')
  for (const [y,row] of rows.entries()) {
    if (!Array.isArray(row) || row.length!==width) throw Error('grille non rectangulaire')
    for (const [x,v] of row.entries()) {
      if (!Number.isSafeInteger(v)) throw Error('teinte invalide')
      Cell.push([Cell.length,x,y,v])
    }
  }
  return raster({Cell,Axis:next(range(Math.max(width,rows.length))),Mode:[[4],[8]],Eight:[[8]]})
}

const graph = program([[...order,
  'Vertex x,Allowed x',
  'Edge x a y,Transition x a y,Allowed x,Allowed y',
  'Arc k x y,Mode k,Edge x a y',
  'Can x,Reach k x y,Goal y',
  'Reached s y,Initial s,Reach k s y',
  'By i x x,Zero i,Vertex x',
  'By j x y,By i x y,Next i j',
  'By j x z,By i x y,Next i j,Edge y a z',
  'Follow i s s,Zero i,Initial s',
  'PrefixPred j s z y a,Follow i s y,Command i j a,Edge y a z',
  'Follow j s z,PrefixPred j s z y a',
  'End s y,Follow i s y,Last i',
  'Executable s,End s y',
  'Continuation s y,End s y,Can y',
  'Preserves s,Continuation s y',
  'ToGoal s y g,End s y,Goal g,Reach k y g',
  'HasGoal s,Initial s,Can s',
  'Return x y,Reach k y x'
],[
  'Gap x a,Vertex x,Action a,!Sealed x a',
  'Incomplete,Gap x a'
],[
  'Closed,Mode k,!Incomplete',
  'Distance i x x,Zero i,Vertex x',
  'Distance j x y,By j x y,Next i j,!By i x y',
  'Pred s y x a,Initial s,Distance j s y,Next i j,Distance i s x,Edge x a y',
  'Toward x a y g,Goal g,Distance j x g,Next i j,Distance i y g,Edge x a y',
  'Missing s y,Closed,Initial s,Vertex y,!Reached s y',
  'Dead x,Closed,Vertex x,!Can x',
  'Loses x a y,Can x,Edge x a y,Dead y',
  'Irreversible x a y,Closed,Edge x a y,!Return x y',
  'Impossible s,Closed,Initial s,!Executable s',
  'Doomed s,Closed,Executable s,!Preserves s',
  'Counterexample s y,Reached s y,!Safe y',
  'Unsafe s,Counterexample s y',
  'NoGoal s,Closed,Initial s,!HasGoal s'
],[
  'Verified s,Closed,Initial s,!Unsafe s'
]])

const index = (x,n) => Number.isSafeInteger(x) && x>=0 && x<n
const label = x => typeof x==='string' || Number.isSafeInteger(x)
export function graphProof({size,allowed,initial,goals,safe,actions,responses,prefix=[]}) {
  if (!Number.isSafeInteger(size) || size<0 || !Array.isArray(actions) || !actions.every(label) ||
      !Array.isArray(prefix) || !prefix.every(label)) throw Error('modèle invalide')
  const vertices = new Set(allowed)
  function unary(xs) {
    if (!Array.isArray(xs) || !xs.every(x=>index(x,size) && vertices.has(x))) throw Error('état hors modèle')
    return xs.map(x=>[x])
  }
  // Un rapport énumère toutes les réponses de (état, commande), même
  // quand il n'y en a aucune. Une ligne omise reste inconnue.
  const reported=new Set(), alphabet=new Set(actions), Sealed=[], Transition=[]
  for (const [x,a,ys] of responses) {
    const id=JSON.stringify([x,a])
    if (reported.has(id) || !index(x,size) || !alphabet.has(a) ||
        !Array.isArray(ys) || !ys.every(y=>index(y,size))) throw Error('rapport invalide')
    reported.add(id)
    Sealed.push([x,a])
    for (const y of ys) Transition.push([x,a,y])
  }
  return graph({Mode:[[0]],Allowed:unary(allowed),Initial:unary(initial),Goal:unary(goals),Safe:unary(safe),
    Action:actions.map(a=>[a]),Sealed,Transition,Zero:[[0]],Next:next(range(size)),Last:[[prefix.length]],
    Command:prefix.map((a,i)=>[i,i+1,a])})
}

const temporal = program([[
  'Ready s s b,Start s b',
  'Ready s x u,Ready s x t,Next t u',
  'Pass s x y t,Ready s x t,Contact x y t',
  'Arrive s y t,Pass s x y t',
  'Ready s y u,Arrive s y t,Next t u',
  'Reach s s,Start s t',
  'Reach s y,Arrive s y t'
]])
export function temporalProof({size,times,birth,contacts}) {
  if (!Number.isSafeInteger(size) || size<0 || !Array.isArray(times) || !times.includes(birth) ||
      times.some((t,i)=>!Number.isSafeInteger(t) || (i>0 && t<=times[i-1]))) throw Error('horloge invalide')
  const ticks = new Set(times)
  if (!contacts.every(r=>Array.isArray(r) && r.length===3 && index(r[0],size) &&
      index(r[1],size) && ticks.has(r[2]))) throw Error('contact invalide')
  return temporal({Start:range(size).map(s=>[s,birth]),Next:next(times),Contact:contacts})
}
