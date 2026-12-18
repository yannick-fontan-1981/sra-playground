// B195. T01, T09, W02. Coût strictement positif. Un adversaire choisit la réponse.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {masks,interrupted} from './logique-gi01.mjs'
import {arithmetic,scale,natural} from './echelle-ga06.mjs'

const solve=program([[
  ...arithmetic,
  'In h x,Mask h x b,One b','Nonempty h,In h x',
],[
  'Different h,In h x,!Initial x','Different h,Case h,Initial x,!In h x',
  'Unsafe h,In h x,Forbidden x',
  'Unfinished h,In h x,!Goal x',
  'Enabled x a,Move x a o y',
  'Post h a o y,In h x,Move x a o y',
  'Union h a y,Post h a o y',
  'Seen h a o,Post h a o y','Possible h a,Union h a y',
  'Danger h a,Union h a y,Forbidden y'
],[
  'Root h,Case h,!Different h',
  'Stop h,Nonempty h,!Unfinished h,!Unsafe h',
  'Blocked h a,In h x,Cost a c,!Enabled x a',
  'Mismatch h a o k,Post h a o y,Case k,!In k y',
  'Mismatch h a o k,Seen h a o,In k y,!Post h a o y',
  'Gap h a k,Union h a y,Case k,!In k y',
  'Gap h a k,Possible h a,In k y,!Union h a y'
],[
  'Legal h a,Possible h a,!Blocked h a,!Danger h a,!Unsafe h,!Stop h',
  'Branch h a o k,Legal h a,Seen h a o,Nonempty k,!Mismatch h a o k',
  'Blind h a k,Legal h a,Nonempty k,!Gap h a k',
  'Win h d,Stop h,Unit d',
  'Prefix h a r z,Legal h a,Cost a c,Add c r d,Zero z',
  'Prefix h a r j,Prefix h a r i,Slot i j o,!Seen h a o',
  'Prefix h a r j,Prefix h a r i,Slot i j o,Branch h a o k,Win k r',
  'Can h a d r,Prefix h a r n,End n,Cost a c,Add c r d',
  'Win h d,Can h a d r'
],[
  'Long h a d,Can h a d r,Can h a c s,Less c d',
  'Late h d,Win h d,Win h c,Less c d',
  'Refused h a,Root h,Cost a c,Limit d,Add c r d,!Can h a d r',
  'TooCostly a,Cost a c,!Unit c',
  'Impossible h,Root h,Limit d,!Win h d'
],[
  'Rank h d,Win h d,!Late h d',
  'Price h a d r,Can h a d r,!Long h a d',
  'Optimal h a d,Rank h d,Price h a d r',
  'Useful h a,Price h a d r,Probe a,Blind h a k,!Win k r',
  'SafeProbe h a d,Price h a d r,Probe a',
  'Immediate h,Optimal h a d,Act a',
  'Refusal h a,Refused h a','Refusal h a,Root h,TooCostly a',
  'Decision h a d,Root h,Optimal h a d,Act a',
  'Policy h a o k d,Optimal h a c,Branch h a o k,Rank k d'
],[
  'Deepen h a d,Root h,Optimal h a d,Probe a,!Immediate h',
  'Uninformative h a,SafeProbe h a d,!Useful h a'
]])
export function decide({states,initial,goals,forbidden=[],acts,probes,moves,limit},budget=4096){
  names(states)
  const actions=[...acts,...probes],ids=actions.map(([a])=>a)
  names(ids)
  for(const [,c] of actions)if(!natural(c))throw Error('coût nul')
  if(!initial.length||[...initial,...goals,...forbidden].some(x=>!states.includes(x)))throw Error('état')
  for(const [x,a,o,y] of moves)if(!states.includes(x)||!ids.includes(a)||!states.includes(y))throw Error('arc')
  const m=masks(states,budget)
  if(!m)return interrupted
  const observations=[...new Set(moves.map(([,a,o])=>o))]
  return {status:'complete',proof:solve({...m,...scale(limit),Initial:names(initial),Goal:names(goals),
    Forbidden:names(forbidden),Cost:actions,Limit:[[limit]],Act:acts.map(([a])=>[a]),Probe:probes.map(([a])=>[a]),
    Move:moves,Slot:observations.map((o,i)=>[i,i+1,o]),End:[[observations.length]]})}
}
