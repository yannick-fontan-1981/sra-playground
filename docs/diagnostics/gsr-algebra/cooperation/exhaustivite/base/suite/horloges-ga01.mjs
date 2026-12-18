// B210. Spécialisation de la chaîne cyclique de B144 au seul successeur.
import {program} from './strates.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {natural} from './echelle-ga06.mjs'
import {names} from './archive.mjs'
import {masks,interrupted} from './logique-gi01.mjs'

export function cycle(n){
  if(!natural(n))throw Error('période')
  return [...ticks(n-1),[n-1,0]]
}
const fit=program([[
  'At m p x z x,Case m,Succ p x y,Zero z',
  'On m a,Mask m a b,One b','Off m a,Mask m a b,Zero b',
  'At m p x j w,At m p x i y,Step i j a,On m a,Succ p y w',
  'At m p x j y,At m p x i y,Step i j a,Off m a',
  'Out m p x j b,At m p x j z,Zero z,Step i j a,On m a,One b',
  'Out m p x j z,At m p x j y,Zero z,Nonzero y',
  'Out m p x j z,At m p x j y,Step i j a,Off m a,Zero z',
  'Bad m p x,Out m p x j b,Read j v,Opposite b v',
  'Seen a b,Step i j a,Read j b',
  'Conflict a,Seen a b,Seen a v,Opposite b v',
  'MemoryNeeded,Conflict a',
  'Excluded a b,Seen a v,Opposite b v'
],[
  'Live m p x y,At m p x n y,Last n,!Bad m p x',
  'Predict m p x a b,Live m p x y,On m a,Succ p y z,Zero z,One b',
  'Predict m p x a z,Live m p x y,On m a,Succ p y w,Nonzero w,Zero z',
  'Predict m p x a z,Live m p x y,Off m a,Zero z',
  'Direct a b,Action a,Opposite b v,!MemoryNeeded,!Excluded a b',
  'Possible a b,Predict m p x a b','Possible a b,Direct a b',
  'Some,Possible a b'
],[
  'Certain a b,Possible a b,Opposite b v,!Possible a v',
  'Outside,Last n,!Some'
]])
// Un pas activé avance le compteur. Seul un passage activé à zéro émet l'impulsion.
export function infer({actions,history,maximum},budget=4096){
  if(!actions.length||!natural(maximum))throw Error('domaine')
  const Action=names(actions),m=masks(actions,budget)
  if(!m)return interrupted
  const Step=[],Read=[]
  for(const [i,[a,v]] of history.entries()){
    if(!actions.includes(a)||![0,1,null].includes(v))throw Error('journal')
    Step.push([i,i+1,a])
    if(v!==null)Read.push([i+1,v])
  }
  const Succ=ticks(maximum).flatMap(([,p])=>cycle(p).map(([x,y])=>[p,x,y]))
  return {status:'complete',proof:fit({...m,Action,Step,Read,Succ,Nonzero:ticks(maximum).map(([,x])=>[x]),
    Opposite:[[0,1],[1,0]],Last:[[history.length]]})}
}

const sync=program([[
  'Phase a x z x,Offset a x,Zero z',
  'Phase a x j v,Phase a x i u,Step i j,Succ a u v',
  'Base a z z,Clock a,Zero z',
  'Base a j v,Base a i u,Advance i j,Succ a u v',
  'Hit a i x,Phase a x i v,Open a v',
  'OK a i,Hit a i x',
  'Away i,Base a i u,Nonzero a u'
],[
  'Miss i,Time i,Clock a,!OK a i',
  'Returned i,Advance j i,!Away i',
  'Full,Returned i',
],[
  'Together i,Time i,!Miss i',
  'Later j,Together i,Step i j','Later j,Later i,Step i j',
  'Found,Together i'
],[
  'First i,Together i,!Later i',
  'Witness a i x,First i,Hit a i x',
  'Impossible,Full,!Found',
  'Short,Zero z,!Found,!Full'
]])
export function synchronize(clocks,horizon){
  const Clock=names(clocks.map(([a])=>a))
  const Succ=[],Open=[],Offset=[],Nonzero=[]
  for(const [a,p,offsets,window] of clocks){
    for(const [x,y] of cycle(p)){
      Succ.push([a,x,y])
      if(x)Nonzero.push([a,x])
    }
    for(const v of [...offsets,...window])if(natural(v)>=p)throw Error('phase')
    for(const x of offsets)Offset.push([a,x])
    for(const x of window)Open.push([a,x])
  }
  const Step=ticks(natural(horizon))
  return sync({Clock,Succ,Open,Offset,Nonzero,Step,Advance:ticks(horizon+1),Time:[[0],...Step.map(([,j])=>[j])],Zero:[[0]]})
}

const merge=program([[
  'Less x y,Next x y','Less x z,Less x y,Next y z',
  'Below i x y,Left i x,Right i y,Less x y',
  'Above i x y,Left i x,Right i y,Less y x',
  'Smaller,Below i x y','Greater,Above i x y',
  'Concurrent,Smaller,Greater',
  'Join i y,Below i x y','Join i x,Above i x y',
  'Join i x,Left i x,Right i x',
  'Receive i y,Join i x,Target i,Next x y',
  'Receive i x,Join i x,!Target i'
],[
  'Before,Smaller,!Greater','After,Greater,!Smaller',
  'Same,Target i,!Smaller,!Greater'
]])
export function receive(local,message,recipient){
  if(local.length!==message.length||natural(recipient)>=local.length)throw Error('processus')
  const chain=xs=>xs.map((x,i)=>[i,natural(x)])
  const Left=chain(local),Right=chain(message)
  const Next=[...Left,...Right].flatMap(([,x])=>ticks(x+1))
  return merge({Left,Right,Target:[[recipient]],Next})
}
