// B231. Évolution entre deux observations. Les comparaisons passent par B147.
import {calculus} from './calcul-ga02.mjs'
import {ratios} from './reperes-ga01.mjs'
import {compact} from './regions-ga02.mjs'
import {one,zero} from './rationnels-ga02.mjs'
import {minimize} from './contraintes-ga01.mjs'
import {natural} from './echelle-ga06.mjs'
import {names} from './archive.mjs'
import {interrupted} from './logique-gi01.mjs'

const divide=(a,b)=>compact(ratios([[a,b]])[0])
// E12-10. La racine du dénominateur est toujours prise positive.
export function maximal({initial,center=0,coefficient,power,time}){
  if(natural(power)<2)throw Error('puissance')
  const c=calculus(),degree=power-1,x=c.scalar(initial),b=c.scalar(center),y=c.sub(x,b)
  const k=c.mul(c.scalar(degree),c.mul(c.scalar(coefficient),c.power(y,degree)))
  const z=c.sub(c.one,c.mul(k,c.scalar(time))),side=c.cmp(k,c.zero),inside=c.cmp(z,c.zero)
  const r=c.solve(),direction=r.order.get(side)
  if(direction==='Equal')return {interval:[null,null],value:r.value(x),status:'constant'}
  const end=divide(one,r.value(k)),interval=direction==='More'?[null,end]:[end,null]
  if(r.order.get(inside)!=='More')return {interval,status:'outside'}
  const formula={offset:r.value(b),amplitude:r.value(y),radicand:r.value(z),degree}
  if(degree>1)return {interval,status:'inside',formula}
  const d=calculus(),v=d.add(d.scalar(center),d.scalar(divide(formula.amplitude,formula.radicand)))
  return {interval,status:'inside',formula,value:d.solve().value(v)}
}

// E12-13. Une même fraction par axe interpole toutes les phases, y compris les phases figées.
export function reachable({initial,segments,target}){
  const n=initial.length,c=calculus(),x=c.vec(initial,n),y=c.vec(target,n)
  if(!n)throw Error('dimension')
  let lo=x,hi=x,t=c.zero
  const slices=segments.map(({duration,lower,upper})=>{
    const dt=c.natural(c.scalar(duration)),l=c.vec(lower,n),u=c.vec(upper,n)
    c.minus(u,l).forEach(c.natural)
    lo=c.plus(lo,c.scale(l,dt));hi=c.plus(hi,c.scale(u,dt));t=c.add(t,dt)
    return {lo,hi,t}
  })
  const offset=c.minus(y,lo),width=c.minus(hi,lo)
  const tests=offset.map((g,i)=>[c.cmp(g,c.zero),c.cmp(g,width[i]),c.cmp(width[i],c.zero)])
  const r=c.solve(),box=(l,h)=>({lower:l.map(r.value),upper:h.map(r.value)})
  const result={...box(lo,hi),slices:slices.map(s=>({...box(s.lo,s.hi),time:r.value(s.t)}))}
  const failed=tests.findIndex(([a,b])=>r.order.get(a)==='Less'||r.order.get(b)==='More')
  if(failed!==-1)return {...result,status:'outside',axis:failed}
  const d=calculus(),weights=tests.map(([,,q],i)=>r.order.get(q)==='Equal'?d.zero:
    d.scalar(divide(r.value(offset[i]),r.value(width[i]))))
  const witness=segments.map(({lower,upper})=>{
    const l=d.vec(lower,n),span=d.minus(d.vec(upper,n),l)
    return d.plus(l,span.map((a,i)=>d.mul(a,weights[i])))
  })
  const out=d.solve()
  return {...result,status:'reachable',controls:witness.map(row=>row.map(out.value))}
}

// E12-14. La continuation optionnelle fixe une nouvelle valeur à partir de la limite incluse.
export function zeno({block,ratio,cycles,time,continuation}){
  if(!block.length)throw Error('bloc')
  const c=calculus(),b=c.sum(block.map(x=>c.positive(c.scalar(x)))),q=c.positive(c.scalar(ratio))
  const dt=c.sub(c.one,q),t=c.natural(c.scalar(time)),tail=c.mul(b,c.power(q,natural(cycles)))
  const prefix=c.sub(b,tail),flat=c.mul(b,c.scalar(cycles))
  const hold=continuation===undefined?null:c.scalar(continuation.hold)
  const kind=c.cmp(dt,c.zero),position=c.cmp(c.mul(dt,t),b),r=c.solve()
  const sign=r.order.get(kind)
  const elapsed=sign==='Equal'?r.value(flat):divide(r.value(prefix),r.value(dt))
  if(sign!=='More')return {status:'divergent',elapsed}
  const bound={elapsed,limit:divide(r.value(b),r.value(dt)),remaining:divide(r.value(tail),r.value(dt))}
  if(r.order.get(position)==='Less')return {...bound,status:'before'}
  return hold?{...bound,status:'continued',value:r.value(hold)}:{...bound,status:'blocked'}
}

// Z07. Gardes sur (t,horizon], franchissement transversal. Une égalité initiale ne déclenche rien.
export function hybrid({modes,start,initial,horizon},budget=4096){
  natural(budget)
  const n=initial.length,lookup=new Map(modes.map(m=>[m.id,m])),events=[],check=calculus()
  names(modes.map(m=>m.id))
  if(!lookup.has(start)||!n)throw Error('départ')
  const end=check.natural(check.scalar(horizon)),point=check.vec(initial,n)
  for(const {velocity,guards=[]} of modes){
    check.vec(velocity,n)
    for(const {normal,bound,direction=0,to,reset} of guards){
      check.vec(normal,n);check.scalar(bound)
      if(!lookup.has(to)||![-1,0,1].includes(direction))throw Error('transition')
      if(reset){
        if(reset.matrix.length!==n)throw Error('matrice')
        reset.matrix.forEach(row=>check.vec(row,n));check.vec(reset.offset,n)
      }
    }
  }
  const input=check.solve()
  let state=point.map(input.value),time=zero,mode=start
  for(;;){
    const {guards=[],velocity}=lookup.get(mode),c=calculus(),x=state.map(c.scalar),v=velocity.map(c.scalar)
    const left=c.sub(c.scalar(input.value(end)),c.scalar(time))
    const tests=guards.map(({normal,bound})=>{
      const a=normal.map(c.scalar),gap=c.sub(c.scalar(bound),c.dot(a,x)),speed=c.dot(a,v)
      return [gap,speed,c.cmp(gap,c.zero),c.cmp(speed,c.zero)]
    })
    const r=c.solve(),d=calculus(),options=[]
    tests.forEach(([gap,speed,p,q],i)=>{
      const s=r.order.get(q),dir=guards[i].direction
      if(s==='Equal'||r.order.get(p)!==s||dir===1&&s==='Less'||dir===-1&&s==='More')return
      options.push([i,d.scalar(divide(r.value(gap),r.value(speed)))])
    })
    const remaining=d.scalar(r.value(left)),order=new Map(options.map(([i,g])=>[i,d.cmp(g,remaining)]))
    const winners=minimize(d,options).proof('Optimal').flat(),first=winners[0]
    const hit=winners.length>0&&d.solve().order.get(order.get(first))!=='More'
    if(hit&&events.length>=budget)return {...interrupted,events}
    const delay=hit?new Map(options).get(first):remaining
    const next=d.add(d.scalar(time),delay),y=d.plus(state.map(d.scalar),d.scale(velocity.map(d.scalar),delay))
    const reset=hit&&winners.length===1?guards[first].reset:null
    const z=reset?d.plus(reset.matrix.map(row=>d.dot(row.map(d.scalar),y)),reset.offset.map(d.scalar)):y
    const out=d.solve()
    time=compact(out.value(next));state=z.map(out.value).map(compact)
    const result={mode,state,time,events}
    if(!hit)return {...result,status:'complete'}
    if(winners.length>1)return {...result,status:'simultaneous',guards:winners}
    events.push({mode,guard:first,time,before:y.map(out.value).map(compact),after:state})
    mode=guards[first].to
  }
}
