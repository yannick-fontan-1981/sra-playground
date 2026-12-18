// B225. J09 et E12-05.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {calculus} from './calcul-ga02.mjs'
import {ratios} from './reperes-ga01.mjs'
import {zero} from './rationnels-ga02.mjs'

const orbit=program([[
  'At z x,Zero z,Start x','At j y,At i x,Next i j,Move x y',
  'Before i j,Next i j','Before i k,Before i j,Next j k',
  'Again i j,At i x,At j x,Before i j',
  'Late j,Again u v,Before v j',
  'Plus i z i,At i x,Zero z','Plus i k n,Plus i j m,Next j k,Next m n'
],[
  'Loop i j,Again i j,!Late j',
  'Period k,Loop i j,Plus i k j',
  'Prefix h x,Loop i j,Before h i,At h x',
  'Phase z x,Loop i j,At i x,Zero z',
  'Phase k x,Loop i j,Before i h,Before h j,At h x,Plus i k h',
  'Limit x,Phase k x',
  'Varies a,Limit x,Limit y,Read x a b,!Read y a b',
  'Fixed x,Loop i j,Next i j,At i x'
],[
  'Stable a b,Limit x,Read x a b,!Varies a'
]])
export function autonomous({states,start,next,fields=[],values=states.map(()=>[])}){
  const n=names(states).length
  names(fields)
  if(!states.includes(start)||next.length!==n||next.some(x=>!states.includes(x))||
    values.length!==n||values.some(row=>row.length!==fields.length))throw Error('dynamique')
  return orbit({Zero:[[0]],Next:ticks(n),Start:[[start]],Move:states.map((x,i)=>[x,next[i]]),
    Read:states.flatMap((x,i)=>fields.map((a,j)=>[x,a,values[i][j]]))})
}

// L+A exp(-rt) ou L+A max(1-rt,0), t>=0. Premier temps pour |f-L|<=epsilon.
export function relaxation({limit,amplitude,rate,law,epsilon}){
  if(!['exp','ramp'].includes(law))throw Error('profil')
  const c=calculus(),a=c.scalar(amplitude),l=c.scalar(limit),r=c.positive(c.scalar(rate)),e=c.positive(c.scalar(epsilon))
  const sign=c.cmp(a,c.zero),u=c.cmp(a,e),v=c.cmp(c.neg(a),e)
  const den=c.mul(r,e),out=c.solve()
  const already=out.order.get(sign)==='Equal',inside=[u,v].every(q=>out.order.get(q)!=='More')
  const result={limit:out.value(l),attained:already||law==='ramp'}
  if(already)return {...result,first:zero,threshold:zero,guaranteed:zero}
  const abs=out.value(out.order.get(sign)==='More'?a:c.neg(a))
  const [time,factor,bound]=ratios([[out.value(c.one),out.value(r)],[abs,out.value(e)],[abs,out.value(den)]])
  if(law==='exp')return {...result,first:null,threshold:inside?zero:{logOf:factor,multiplier:time},
    guaranteed:inside?zero:bound}
  const b=calculus(),g=b.mul(b.scalar(time),b.sub(b.one,b.mul(b.scalar(out.value(e)),b.input(abs,true))))
  const threshold=inside?zero:b.solve().value(g)
  return {...result,first:time,threshold,guaranteed:threshold}
}
