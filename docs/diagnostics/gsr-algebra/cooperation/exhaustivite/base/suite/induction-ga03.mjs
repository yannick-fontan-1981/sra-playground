// B150. Un graphe fermé, plusieurs obligations de preuve. Réutilisation
// de B141 pour les traces étiquetées et la clôture des états accessibles.
import {program} from './strates.mjs'
import {graphProof} from './chemins-gi02.mjs'
import {range} from './reductions.mjs'

const loop=program([[
  'Invariant x,Reached s x',
  'BaseFailure s,Initial s,!Candidate s',
  'StepFailure x a y,Candidate x,Edge x a y,!Candidate y',
  'SafetyFailure x,Candidate x,!Safe x',
  'Invalid,BaseFailure s','Invalid,StepFailure x a y','Invalid,SafetyFailure x',
  'Breach,Invariant x,!Safe x',
  'Outgoing x,Edge x a y',
  'Loop s x,Reached s x,Path k x x',
  'Diverges s,Loop s x',
  'Repeat s x a y,Loop s x,Edge x a y,Reach k y x',
  'Length i x,Vertex x,Zero i',
  'Length j x,Edge x a y,Length i y,Next i j',
  'Longer i x,Next i j,Length j x'
],[
  'Inductive,Closed,!Invalid',
  'Proved,Closed,!Breach',
  'Stuck s x,Closed,Reached s x,!Outgoing x,!Goal x',
  'Blocked s,Stuck s x',
  'Height x i,Length i x,!Longer i x'
],[
  'Terminates s,Initial s,Closed,!Diverges s,!Blocked s',
  'Rank s x i,Terminates s,Reached s x,Height x i'
]])

// Variables de coupe. La source est dedans, les buts dehors, chaque
// arc impose dedans(x) => dedans(y). Calcul de la plus petite solution.
const crossing=program([[
  'Inside s s,Initial s',
  'Inside s y,Inside s x,Edge x a y',
  'Conflict s g,Inside s g,Goal g',
  'Unsat s,Conflict s g'
],[
  'Sat s,Initial s,Closed,!Unsat s',
  'Cut s x,Sat s,Inside s x',
  'PathStep s g x a y,Conflict s g,Inside s x,Toward x a y g'
]])
const verifier=program([[
  'Bad s,Claim s,!Initial s',
  'Bad s,Claim s,!Member s s',
  'Bad s,Member s x,!Vertex x',
  'Bad s,Member s g,Goal g',
  'Bad s,Member s x,Edge x a y,!Member s y'
],[
  'Verified s,Closed,Claim s,!Bad s'
]])
export function verifyCut(p,Claim,Member){
  return verifier({Claim,Member,Initial:p('Initial'),Goal:p('Goal'),Vertex:p('Vertex'),
    Closed:p('Closed'),Edge:p('Edge')})
}
export function induction({size,initial,goals,safe,actions,responses,candidate}){
  if(!Number.isSafeInteger(size)||size<=0||!initial.length)throw Error('origine requise')
  const allowed=range(size)
  if(!candidate.every(x=>allowed.includes(x)))throw Error('invariant hors domaine')
  const p=graphProof({size,allowed,initial,goals,safe,actions,responses})
  const take=keys=>Object.fromEntries(keys.split(' ').map(k=>[k,p(k)]))
  const proof=loop({...take('Initial Goal Safe Edge Reached Reach Path Vertex Closed Zero Next'),
    Candidate:candidate.map(x=>[x])})
  const cut=crossing(take('Initial Goal Edge Closed Toward'))
  const check=verifyCut(p,cut('Sat'),cut('Cut'))
  return {p,proof,cut,check}
}

// K08. L'observation suit l'action. Une sortie absente reste inconnue.
const compare=program([[
  'Pair x y,State x,State y',
  'Present x a,Response x a o u',
  'Same o o,Response x a o u',
  'Agree x y a u v,Response x a o u,Response y a o v'
],[
  'Direct x y a,Response x a o u,Response y a p v,!Same o p',
  'Gap x y,Pair x y,Action a,!Present x a',
  'Gap x y,Pair x y,Action a,!Present y a',
  'Gap x y,Agree x y a u v,Gap u v',
  'By x y j,Direct x y a,Zero i,Next i j',
  'By x y j,By x y i,Next i j',
  'By x y j,Agree x y a u v,By u v i,Next i j',
  'Different x y,By x y j'
],[
  'Minimum x y j,By x y j,Next i j,!By x y i',
  'Last x y a,Direct x y a',
  'First x y a u v,Minimum x y j,Next i j,Agree x y a u v,Minimum u v i',
  'Equivalent x y,Pair x y,!Gap x y,!Different x y',
  'Unknown x y,Gap x y,!Different x y',
  'Shortest x y j,Minimum x y j,!Gap x y'
]])
export function experiments({states,actions,responses}){
  const State=states.map(x=>[x]),Action=actions.map(a=>[a])
  if(![states,actions].every(xs=>xs.every(x=>typeof x==='string'&&x)&&new Set(xs).size===xs.length))
    throw Error('noms invalides')
  const seen=new Set()
  for(const row of responses){
    const [x,a,o,y]=row,k=JSON.stringify([x,a])
    if(row.length!==4||!states.includes(x)||!states.includes(y)||!actions.includes(a)||
      typeof o!=='string'||!o||seen.has(k))throw Error('réponse invalide ou ambiguë')
    seen.add(k)
  }
  // Une place par paire ordonnée, plus la distance zéro.
  const Next=states.flatMap(()=>states).map((_,i)=>[i,i+1])
  return compare({State,Action,Response:responses,Zero:[[0]],Next})
}
