import {program} from './strates.mjs'
import {chart} from './derivations-gi04.mjs'
import {bounds,signed} from './bornes-gi04.mjs'
import {tuples} from './motifs-gi06.mjs'
import {subsets,pick} from './retraits-plans.mjs'
import {names} from './archive.mjs'
import {take} from './machines-gi02.mjs'

const permit=program([[
  'Blocked e,Need e f,Move e x a y,!Fact x f'
],[
  'Arc x a y,Move e x a y,!Blocked e'
]])
const finish=program([[
  'Plan h x y n,Task h,Start x,Goal y,Path h x y n',
  'Exists,Plan h x y n'
],['None,Task h,!Exists']])
export function refine(grammar,{edges,facts=[],start,goals,task,horizon}){
  const Need=[],Move=[]
  edges.forEach(([x,a,y,guards=[]],e)=>{
    Move.push([e,x,a,y])
    for(const f of guards)Need.push([e,f])
  })
  const arcs=permit({Move,Need,Fact:facts})
  const forest=chart(grammar,arcs('Arc'),horizon)
  return {arcs,forest,proof:finish({Task:[[task]],Start:[[start]],Goal:goals.map(y=>[y]),Path:forest.paths})}
}

// Extension de la grammaire positive à des littéraux signés seulement après réfutation.
const extend=program([[
  'Upgrade,Clash i j,Exists',
  'Clause i,Upgrade,Pos i','Literal i j,Upgrade,Lower i j',
  'Ask i,Upgrade,Open i',
  'Inconsistent i j,Conflict i j'
]])
export function widen(rows,labels){
  const initial=bounds(rows,labels),full=bounds(rows.map(signed),labels)
  return {initial,full,proof:extend({Clash:initial('Clash'),Conflict:full('Clash'),
    ...take(full,'Exists Pos Lower Open')})}
}

// Grammaires régulières. h code les transitions, m le sous-ensemble final.
const language=program([[
  pick,
  'Delta h s k t,Transition h j t,Place j s k',
  'Reach h z,Machine h,Initial z','Reach h t,Reach h s,Delta h s k t',
  'High h u,Reach h s,Less u s',
  'At h i z s,Machine h,Word i n,Zero z,Initial s',
  'At h i q t,At h i p s,Read i p q k,Delta h s k t',
  'End h i s,Word i n,At h i n s',
  'Conflict h m i,End h i s,In m s,Label i b,No b',
  'Lt a b,Tick a b','Lt a c,Lt a b,Tick b c'
],[
  'ConflictN h m i,End h i s,Case m,Label i b,Yes b,!In m s',
  'Bad h m,Conflict h m i','Bad h m,ConflictN h m i',
  'Bound h s,Machine h,State s,!High h s',
  'Observation m s b,In m s,Yes b','Observation m s b,Case m,State s,No b,!In m s'
],[
  'Fits h m,Machine h,Case m,!Bad h m',
  'Works s,Fits h m,Bound h s',
  'Worse s,Works t,Less t s',
  'Old,OldLimit s,Works s',
  'Some,Works s'
],[
  'Minimal s,Works s,!Worse s',
  'Model h m,Minimal s,Fits h m,Bound h s',
  'Outside,Some,!Old',
  'Exhausted,Ready,!Some',
  'Production h m s a t,Model h m,Reach h s,Delta h s a t',
  'Empty h m s,Model h m,Reach h s,In m s',
  'Answer h m i b,Model h m,End h i s,Observation m s b',
  'Predict h m i b,Answer h m i b,Query i',
  'Possible i b,Predict h m i b',
  'Ask i,Possible i b,Possible i c,Flip b c',
  'Pair h m x y,Model h m,Reach h x,Reach h y',
  'Sep h m x y z,Pair h m x y,Observation m x b,Observation m y c,Flip b c,Zero z',
  'Sep h m x y j,Sep h m u v i,Tick i j,Production h m x a u,Production h m y a v'
],[
  'Earlier h m x y j,Sep h m x y i,Lt i j'
],[
  'Shortest h m x y j,Sep h m x y j,!Earlier h m x y j',
  'Suffix h m x y a u v,Shortest h m x y j,Tick i j,Sep h m u v i,Production h m x a u,Production h m y a v',
  'Latent h m p q,Answer h m p b,Answer h m q b,End h p x,End h q y,Shortest h m x y j',
  'Certain i b,Possible i b,!Ask i'
]])

export function grammars({alphabet,samples,queries,states,old=1},budget=4096){
  names(alphabet)
  if(!Number.isSafeInteger(states)||!Number.isSafeInteger(old)||old<1||states<old)throw Error('bornes')
  const values=Array.from({length:states},(_,i)=>String(i))
  const Place=[],Word=[],Read=[],Label=[],Query=[]
  for(const s of values)for(const k of alphabet)Place.push([Place.length+1,s,k])
  const delta=tuples(values,Place.length,budget),masks=subsets(values,budget)
  if(!delta||!masks)return {status:'interrupted'}
  function add(word){
    const i=Word.length
    Word.push([i,word.length])
    Array.from(word).forEach((k,p)=>{
      if(!alphabet.includes(k))throw Error('alphabet')
      Read.push([i,p,p+1,k])
    })
    return i
  }
  for(const [w,b] of samples){
    if(b!==0&&b!==1)throw Error('lecture')
    Label.push([add(Array.from(w)),b])
  }
  for(const w of queries)Query.push([add(Array.from(w))])
  return {status:'complete',proof:language({...masks,Transition:delta.Digit,Machine:delta.Row,
    State:names(values),Initial:[[values[0]]],OldLimit:[[values[old-1]]],
    Less:values.flatMap((s,i)=>values.slice(i+1).map(t=>[s,t])),
    Tick:Array.from({length:states*states},(_,i)=>[i,i+1]),
    Word,Read,Label,Query,Place,Zero:[[0]],No:[[0]],Yes:[[1]],Flip:[[0,1],[1,0]],Ready:[[]]})}
}
