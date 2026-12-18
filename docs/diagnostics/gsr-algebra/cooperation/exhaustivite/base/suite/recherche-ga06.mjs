// B195. S03 et S11. L'unité de travail est une couche complète de transitions.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {arithmetic,natural,scale} from './echelle-ga06.mjs'

const scan=program([[
  ...arithmetic,
  'Open x a y w,Edge x a y w,!Forbidden x,!Forbidden y',
  'At z x z,Start x,Zero z,!Forbidden x',
  'Step i x c j a y d,At i x c,Next i j,Open x a y w,Add c w d',
  'At j y d,Step i x c j a y d',
  'Seen x c,At i x c',
  'Explored x,Seen x c',
  'Expanded i x c,At i x c,Next i j',
  'Spent z,Zero z','Spent j,Next i j',
  'Replay z x z,Start x,Zero z,Seed,!Forbidden x',
  'OldStep i x c j a y d,Replay i x c,Letter i j a,Open x a y w,Add c w d',
  'Replay j y d,OldStep i x c j a y d',
  'Checked,Replay n y d,End n,Goal y',
  'Option k i x c,At i x c,Goal x,New k',
  'Option k n x c,Checked,Replay n x c,End n,Old k',
  'Found,Option k i x c',
  'Short i j,Position i j','Short i k,Short i j,Position j k'
],[
  'Boundary y d,At n x c,Last n,Open x a y w,Add c w d,!Seen y d',
  'Cut,Boundary y d',
  'Rejected,Seed,!Checked',
  'Worse k i x c,Option k i x c,Option l j y d,Less d c',
  'Worse k i x c,Option k i x c,Option l j y c,Short j i'
],[
  'Closed,Last n,!Cut',
  'Impossible,Closed,!Found',
  'Unresolved,Cut,!Found',
  'Best k i x c,Option k i x c,!Worse k i x c',
  'Back k i x c,Best k i x c',
  'Trace k i x c j a y d,Back k j y d,New k,Step i x c j a y d',
  'Trace k i x c j a y d,Back k j y d,Old k,OldStep i x c j a y d',
  'Back k i x c,Trace k i x c j a y d',
  'Consumed n,Last n,Spent n'
]])
export function explore({states,start,goals,forbidden=[],edges,energy,incumbent},rounds){
  names(states);natural(rounds)
  if(![start,...goals,...forbidden].every(x=>states.includes(x)))throw Error('état')
  const keys=new Set()
  for(const [x,a,y,c] of edges){
    natural(c)
    const key=JSON.stringify([x,a])
    if(!states.includes(x)||!states.includes(y)||keys.has(key))throw Error('dynamique non déterministe')
    keys.add(key)
  }
  const prior=incumbent??[]
  return scan({...scale(energy),Start:[[start]],Goal:names(goals),Forbidden:names(forbidden),Edge:edges,
    Seed:incumbent===undefined?[]:[[]],Letter:prior.map((a,i)=>[i,i+1,a]),End:[[prior.length]],
    Next:ticks(rounds),Last:[[rounds]],Position:ticks(Math.max(rounds,prior.length)),Old:[['old']],New:[['new']]})
}
// Chaque valeur déjà livrée reste exploitable si le consommateur arrête la recherche.
export function* anytime(spec,limit){
  natural(limit)
  for(let i=0;i<=limit;i++)yield explore(spec,i)
}
