// B210. E11-13. Les chemins sont les chemins du graphe élagué par retour
// depuis la dernière lecture. Les positions sont décalées pour coder les négatifs.
import {program} from './strates.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {natural} from './echelle-ga06.mjs'
import {masks,interrupted} from './logique-gi01.mjs'
import {cycle} from './horloges-ga01.mjs'

const unwrap=program([[
  'At z u,Zero z,Origin u',
  'Forward i u z u x,At i u,Reading i x,Zero z,Step i j',
  'Backward i u z u x,At i u,Reading i x,Zero z,Step i j',
  'Forward i u k w y,Forward i u d v x,More d k,Next v w,Turn x y',
  'Backward i u k w y,Backward i u d v x,More d k,Next w v,Turn y x',
  'Arc i u j v,Forward i u d v y,Step i j,Reading j y',
  'Arc i u j v,Backward i u d v y,Step i j,Reading j y',
  'At j v,Arc i u j v',
  'Live n v,Last n,At n v',
  'Live i u,Arc i u j v,Live j v',
  'Edge i x j y,Arc i u j v,Live j v,Code u x,Code v y',
  'Value i x,Live i u,Code u x',
  'Some,Live i v','Self x x,Code u x'
],[
  'Ambiguous i,Value i x,Value i y,!Self x y',
  'Impossible,Last n,!Some'
],[
  'Fixed i x,Value i x,!Ambiguous i'
]])
export function lift({period,readings,bound=null}){
  const Turn=cycle(period),n=readings.length-1
  if(n<0||readings.some(x=>natural(x)>=period))throw Error('lecture')
  if(bound===null&&n)return {status:'unbounded'}
  const radius=natural((bound??1)-1),margin=natural(n*radius)
  const Next=ticks(natural(2*margin+period-1))
  const Code=[[0,-margin],...Next.map(([,i])=>[i,i-margin])]
  return {status:'complete',proof:unwrap({Next,Code,Turn,More:ticks(radius),Step:ticks(n),
    Reading:readings.map((x,i)=>[i,x]),Origin:[[margin+readings[0]]],Last:[[n]],Zero:[[0]]})}
}

// E26-07. Chaque écart axial admet deux relèvements séparés d'un demi-tour.
// Énumérer les seuls bits libres. L'orientation initiale définit le zéro local.
const loop=program([[
  'Choice m i b,Case m,Fixed i b',
  'Choice m i b,Mask m x b,Free i x',
  'Delta m i x,Choice m i z,Zero z,Axis i x',
  'Delta m i y,Choice m i b,One b,Axis i x,Half x y',
  'At m z z,Case m,Zero z',
  'Walk m i x u,At m i u,Delta m i x',
  'Walk m i x v,Walk m i y u,Down x y,Turn u v',
  'At m j v,Walk m i z v,Zero z,Step i j',
  'End m v,At m n v,Last n',
  'Solution m,End m z,Zero z',
  'Lift m i d,Solution m,Delta m i d',
  'Orientation m i v,Solution m,At m i v',
  'AxesClosed,End m z,Zero z',
  'AxesClosed,End m x,Zero z,Half z x',
  'Some,Solution m'
],[
  'Obstruction,Last n,!Some'
]])
export function orientLoop({half,edges},budget=4096){
  if(!natural(half)||!edges.length)throw Error('boucle')
  const Fixed=[],Free=[],Axis=[]
  for(const [i,[x,b]] of edges.entries()){
    if(natural(x)>=half||![0,1,null].includes(b))throw Error('écart')
    Axis.push([i,x])
    if(b===null)Free.push([i,String(i)])
    else Fixed.push([i,b])
  }
  const choices=Free.length?masks(Free.map(([,x])=>x),budget):
    (natural(budget)?{Case:[[0]],Mask:[],Zero:[[0]],One:[[1]]}:null)
  if(!choices)return interrupted
  return {status:'complete',proof:loop({...choices,Fixed,Free,Axis,Turn:cycle(2*half),
    Half:ticks(half).map(([x])=>[x,x+half]),Down:ticks(2*half-1),
    Step:ticks(edges.length),Last:[[edges.length]]})}
}
