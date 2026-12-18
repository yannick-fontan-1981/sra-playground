// B189. Identifiants de mots, sans évaluation des pas dans l'adaptateur.
import {program} from './strates.mjs'
import {tuples} from './motifs-gi06.mjs'
import {assign} from './contraintes-gi04.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {interrupted} from './logique-gi01.mjs'
import {names} from './archive.mjs'

export function words(alphabet,horizon,budget){
  names(alphabet)
  if(!Number.isSafeInteger(horizon)||horizon<0||!Number.isSafeInteger(budget)||budget<1)
    throw Error('borne')
  const Word=[[0,0]],Letter=[]
  for(let n=1;alphabet.length&&n<=horizon;n++){
    if(Word.length===budget)return null
    const w=tuples(alphabet,n,budget-Word.length)
    if(!w)return null
    const offset=Word.length
    for(const [h] of w.Row)Word.push([offset+h,n])
    for(const [h,i,a] of w.Digit)Letter.push([offset+h,i-1,i,a])
  }
  return {Word,Letter,Zero:[[0]]}
}

// H03 R03 Y01. Les tables de contraintes peuvent croiser toutes les composantes.
const chain=program([[
  'From h x v,Value h k v,Pre k x','To h x v,Value h k v,Post k x',
  'Use h a v,Value h k v,Cmd k a',
],[
  'Different h k,To h x v,Solution k,!From k x v',
  'Wrong h,Start x v,Solution h,!From h x v',
  'Miss h,Goal x v,Solution h,!To h x v',
  'NotYet,Goal x v,!Start x v',
  'Step h i j r,Letter h i j s,Code s r'
],[
  'Run h j r,Step h z j r,Zero z,!Wrong r',
  'Run h j r,Run h i q,Step h i j r,!Different q r',
  'Plan h,Word h z,Zero z,!NotYet',
  'Plan h,Word h n,Run h n r,!Miss r',
  'State h z x v,Plan h,Zero z,Start x v',
  'State h j x v,Plan h,Run h j r,To r x v',
  'Action h j a v,Plan h,Run h j r,Use r a v'
]])
export function joint({variables,actors,domain,constraints,start,goal,horizon},budget=4096){
  names(variables);names(actors)
  const Pre=variables.map(x=>['-'+x,x]),Post=variables.map(x=>['+'+x,x]),Cmd=actors.map(a=>['@'+a,a])
  for(const x of variables)if(!domain.includes(start[x]))throw Error('état incomplet')
  const r=assign([...Pre,...Post,...Cmd].map(([k])=>k),domain,constraints,false,budget)
  if(!r.proof)return interrupted
  const Solution=r.proof('Solution'),Code=Solution.map(([h])=>[String(h),h])
  const w=words(Code.map(([s])=>s),horizon,budget)
  if(!w)return interrupted
  return {status:'complete',proof:chain({...w,Code,Solution,Value:r.proof('Value'),Pre,Post,Cmd,
    Start:variables.map(x=>[x,start[x]]),Goal:Object.entries(goal)})}
}

// S07. Le mot décrit des arcs du quotient. Lift essaie tous leurs représentants.
const lift=program([[
  'Same x y,Class x c,Class y c',
  'Arc h i j x a y,Letter h i j e,Edge e x a y',
  'Route h z c,Word h n,Zero z,Start x,Class x c',
  'Route h j d,Route h i c,Arc h i j x a y,Class x c,Class y d',
  'Candidate h,Word h n,Route h n c,Goal y,Class y c',
  'At h z x,Candidate h,Zero z,Start x',
  'Step h i j x a y,At h i x,Arc h i j u a v,Edge e x a y,Same v y',
  'At h j y,Step h i j x a y',
  'Alive h i,At h i x',
  'Back h n x,Word h n,At h n x,Goal x',
  'Back h i x,Back h j y,Step h i j x a y',
  'Concrete h j x a y,Back h j y,Step h i j x a y',
  'Plan h,Back h z x,Zero z'
],[
  'Spurious h,Candidate h,!Plan h',
  'Gap h j,Spurious h,Arc h i j x a y,Alive h i,!Alive h j',
  'GoalGap h n,Spurious h,Word h n,Alive h n',
  'Cut h x y,Spurious h,At h i x,Same x y,!At h i y'
],[
  'Refined h x y,Spurious h,Same x y,!Cut h x y,!Cut h y x'
]])
export function simulate({classes,edges,start,goals,horizon=classes.length-1},budget=4096){
  const Edge=edges.map((r,i)=>[String(i),...r]),w=words(Edge.map(([e])=>e),horizon,budget)
  if(!w)return interrupted
  return {status:'complete',proof:lift({...w,Class:classes,Start:[[start]],Goal:names(goals),Edge})}
}

// P09 Y02. Le quatrième champ d'une transition est la réponse observée.
const reason=program([[
  'Above b a,Rank a b','Above c a,Above b a,Rank b c',
  'Better y x,Score y b,Score x a,Above b a',
  'At h z x,Word h n,Zero z,Start x',
  'Step h j x a y o,At h i x,Letter h i j e,Edge e x a y o',
  'At h j y,Step h j x a y o',
  'End h x,At h n x,Word h n',
  'Return h s,End h x,Score x s',
  'Win h,End h x,Goal x',
  'Mismatch h,Observe j o,Step h j x a y u,!Observe j u'
],[
  'Failure h x,End h x,!Win h',
  'Rise h,Failure h x,Start y,Better x y',
  'Inversion h k,Failure h x,Win k,End k y,Better x y',
  'Explains g h,End h x,Target g x,Length i,At h i y,!Mismatch h',
  'Plausible g,Explains g h'
]])
export function infer({edges,start,goals=[],targets=[],observed=[],scores=[],ranks=[],horizon},budget=4096){
  const Edge=edges.map((r,i)=>[String(i),...r]),w=words(Edge.map(([e])=>e),horizon,budget)
  if(!w)return interrupted
  return {status:'complete',proof:reason({...w,Edge,Start:[[start]],Goal:names(goals),Target:targets,
    Observe:observed.flatMap((o,i)=>o===null?[]:[[i+1,o]]),Length:[[observed.length]],
    Score:scores,Rank:ranks.slice(1).map((v,i)=>[ranks[i],v])})}
}

// S10. Un pas sans hausse consomme une unité. Les cycles peuvent être effacés.
const improve=program([[
  'Above b a,Rank a b','Above c a,Above b a,Rank b c',
  'Better y x,Score y b,Score x a,Above b a',
  'Before i j,Tick i j','Before i k,Before i j,Tick j k'
],[
  'Reach z x z,Start x,Zero z',
  'Step i x d j y d,Reach i x d,Tick i j,Edge x y,Better y x',
  'Step i x d j y e,Reach i x d,Tick i j,Edge x y,Debit d e,!Better y x',
  'Reach j y e,Step i x d j y e',
  'Dominated x,Reach i x d,Better y x,Reach j y e',
  'Later x j,Reach j x e,Reach i x d,Before i j'
],[
  'Best x,Reach j x e,!Dominated x',
  'Back x j x e,Best x,Reach j x e,!Later x j',
  'Trace t i x d j y e,Back t j y e,Step i x d j y e',
  'Back t i x d,Trace t i x d j y e'
]])
export function local({scores,ranks,start,edges,detours}){
  if(!Number.isSafeInteger(detours)||detours<0)throw Error('détours')
  return improve({Score:scores,Rank:ranks.slice(1).map((v,i)=>[ranks[i],v]),
    Start:[[start]],Edge:edges,Zero:[[0]],Tick:ticks(scores.length-1),
    Debit:ticks(Math.min(scores.length-1,detours))})
}
