// B237. E14-15. Les permutations conservent chaque étiquette de port.
import {symmetries} from './quotients-gi01.mjs'
import {temporalProof,graphProof} from './chemins-gi02.mjs'
import {program} from './strates.mjs'
import {range} from './reductions.mjs'
import {names} from './archive.mjs'
import {take} from './machines-gi02.mjs'

const election=program([[
  'Mismatch x y,Related x y,Initial x v,!Initial y v',
  'Broken,Mismatch x y','Same x x,Node x',
],[
  'Moved x,Related x y,!Same x y'
],[
  'Fixed x,Verified,Node x,!Moved x',
  'Candidate,Fixed x'
],[
  'Impossible,Verified,Synchronous,Anonymous,Deterministic,!Broken,!Candidate'
]])
export function anonymous({nodes,ports,edges,initial,permutations,synchronous,anonymous,deterministic}){
  if(!nodes.length||initial.length!==nodes.length)throw Error('états initiaux')
  const orbits=symmetries({states:nodes,actions:ports,edges,goals:[],generators:permutations.map(images=>({images}))})
  const proof=election({...take(orbits,'Verified Related'),Node:names(nodes),Initial:nodes.map((x,i)=>[x,initial[i]]),
    Synchronous:synchronous===true?[[]]:[],Anonymous:anonymous===true?[[]]:[],Deterministic:deterministic===true?[[]]:[]})
  return {orbits,proof}
}

// E23-03. Une fenêtre résumée par Reach, puis composée jusqu'à saturation.
const repeat=program([[
  'By z x x,Zero z,Node x',
  'By j x z,By i x y,Next i j,Reach y z',
  'Eventually x y,By i x y',
  'Union x x,Node x','Union x y,Arc x y','Union x z,Union x y,Arc y z',
  'MissOnce x y,Node x,Node y,!Reach x y',
  'TooSoon,MissOnce x y'
],[
  'Missing x y,Node x,Node y,!Eventually x y',
  'Blocked,Missing x y',
  'Disconnected,Node x,Node y,!Union x y',
  'First j x y,Next i j,By j x y,!By i x y',
  'Once,Ready,!TooSoon'
],[
  'Complete,Ready,!Blocked','ConnectedUnion,Ready,!Disconnected'
]])
export function propagate({size,windows,directed=false}){
  if(!Number.isSafeInteger(size)||size<1||!windows.length)throw Error('réseau')
  const contacts=windows.flatMap((edges,t)=>edges.flatMap(([x,y])=>directed?[[x,y,t]]:[[x,y,t],[y,x,t]]))
  const p=temporalProof({size,times:range(windows.length),birth:0,contacts})
  const proof=repeat({Node:range(size).map(x=>[x]),Arc:contacts.map(([x,y])=>[x,y]),Reach:p('Reach'),
    Next:range(size-1).map(i=>[i,i+1]),Zero:[[0]],Ready:[[]]})
  return {p,proof}
}

// E14-09. Instanciation du théorème FLP, séparée du contrôle d'un graphe fini.
const consensus=program([[
  'Obstruction,AtLeastTwo,Asynchronous,Reliable,Deterministic,Nontrivial,Agreement,CrashPossible'
]])
export function flp({processes,asynchronous,reliable,deterministic,nontrivial,agreement,crashPossible}){
  if(!Number.isSafeInteger(processes)||processes<1)throw Error('effectif')
  const yes=x=>x===true?[[]]:[]
  return consensus({AtLeastTwo:yes(processes>=2),Asynchronous:yes(asynchronous),Reliable:yes(reliable),
    Deterministic:yes(deterministic),Nontrivial:yes(nontrivial),Agreement:yes(agreement),CrashPossible:yes(crashPossible)})
}
const justice=program([[
  'Seen x,Reached s x','Unsafe x,Seen x,!Safe x',
  'Stay x x,Vertex x,!Goal x',
  'Path x y,Edge x a y,!Goal x,!Goal y',
  'Path x z,Path x y,Path y z',
  'Avoid x y,Stay x y','Avoid x y,Path x y',
  'Inside x y,Avoid x y,Avoid y x',
  'Access x,Initial s,Avoid s x',
  'Available x f,Inside x y,Fair f y',
  'Out x,Edge x a y'
],[
  'Fail x,Justice f,Access x,!Available x f',
  'Deadlock x,Closed,Access x,!Out x',
  'Breach,Unsafe x'
],[
  'FairLoop x,Access x,Path x x,!Fail x',
  'Delay,FairLoop x','Delay,Deadlock x',
  'Safety,Closed,!Breach'
],[
  'Progress,Closed,!Delay'
]])
export function protocol({size,initial,goals,safe,actions,responses,fair=[]}){
  if(!Number.isSafeInteger(size)||size<1||!initial.length)throw Error('graphe')
  const allowed=range(size)
  if(fair.flat().some(x=>!allowed.includes(x)))throw Error('équité')
  const p=graphProof({size,initial,goals,safe,actions,responses,allowed})
  const proof=justice({...take(p,'Vertex Edge Reached Closed Initial Goal Safe'),Justice:fair.map((_,i)=>[i]),
    Fair:fair.flatMap((xs,i)=>xs.map(x=>[i,x]))})
  return {p,proof}
}
