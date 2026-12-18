// B231. S05, E7-08. Les extrêmes sont choisis par B213.
import {calculus} from './calcul-ga02.mjs'
import {compact} from './regions-ga02.mjs'
import {minimize,cardinal} from './contraintes-ga01.mjs'
import {names} from './archive.mjs'
import {natural} from './echelle-ga06.mjs'
import {program} from './strates.mjs'
import {interrupted} from './logique-gi01.mjs'

const audit=program([[
  'Over x,Remaining x q,More q','Violation i,Edge i q,More q',
  'Bad,Over x','Inconsistent,Violation i','Inconsistent,Goal x,Over x'
],[
  'Admissible,Ready,!Bad','Consistent,Ready,!Inconsistent',
  'Unreachable x,State x,!Reached x'
]])
export function heuristic({states,edges,goals,h,path}){
  const State=names(states),Goal=names(goals)
  if(!states.length||h.length!==states.length||goals.some(x=>!states.includes(x))||
    edges.some(([x,y])=>!states.includes(x)||!states.includes(y)))throw Error('graphe')
  const c=calculus(),cost=edges.map(([,,w])=>c.natural(c.scalar(w)))
  const estimate=new Map(states.map((x,i)=>[x,c.scalar(h[i])]))
  const Edge=edges.map(([x,y],i)=>[i,c.cmp(estimate.get(x),c.add(cost[i],estimate.get(y)))])
  c.solve()
  let best=new Map(goals.map(x=>[x,{distance:0,route:[]}]))
  for(let k=1;k<states.length;k++){
    const next=new Map()
    for(const x of states){
      const d=calculus(),routes=[],options=[]
      if(best.has(x)){
        routes.push(best.get(x).route);options.push([0,d.scalar(best.get(x).distance)])
      }
      edges.forEach(([u,v,w],i)=>{
        if(u!==x||!best.has(v))return
        options.push([routes.length,d.add(d.scalar(w),d.scalar(best.get(v).distance))])
        routes.push([i,...best.get(v).route])
      })
      if(!options.length)continue
      const result=minimize(d,options),[[j]]=result.proof('Optimal')
      next.set(x,{distance:compact(result.costs[j][1]),route:routes[j]})
    }
    best=next
  }
  const Remaining=[...best].map(([x,z])=>[x,c.cmp(estimate.get(x),c.scalar(z.distance))])
  let report=null
  if(path){
    let x=path.start
    if(!states.includes(x))throw Error('départ')
    const total=c.sum(path.edges.map(i=>{
      if(!Number.isSafeInteger(i)||edges[i]?.[0]!==x)throw Error('chemin')
      x=edges[i][1];return cost[i]
    }))
    if(!goals.includes(x))throw Error('but')
    const d=c.scalar(best.get(path.start).distance)
    const gap=c.sub(total,d),bound=c.sub(total,estimate.get(path.start)),q=c.cmp(d,estimate.get(path.start))
    const r=c.solve()
    report={cost:r.value(total),gap:r.value(gap),upperGap:r.order.get(q)==='Less'?null:r.value(bound)}
  }
  const proof=audit({State,Goal,Remaining,Edge,More:c.solve().tests.More,Ready:[[]],Reached:[...best.keys()].map(x=>[x])})
  return {proof,best,report}
}

const split=program([[
  'Present q x,Response q i x',
  'Same x x,Present q x',
  'Id i i,Member i'
],[
  'Many,Member i,Member j,!Id i j',
  'Split q,Present q x,Present q y,!Same x y'
]])
// Une question est une ligne de réponses déterministes, une colonne par hypothèse.
export function interrogation({hypotheses,arity,questions},budget=4096){
  const H=names(hypotheses)
  if(!H.length||natural(arity)<2)throw Error('arité')
  natural(budget)
  const b=calculus(),base=b.scalar(arity),size=b.scalar([cardinal(H),'1'])
  const capacity=[],Compare=[]
  let value=b.one
  for(const _ of H){
    capacity.push(value);Compare.push(b.cmp(value,size));value=b.mul(value,base)
  }
  const result=b.solve(),lower=Compare.findIndex(q=>result.order.get(q)!=='Less')
  const bound={lower,capacity:capacity.slice(0,lower+1).map(g=>result.value(g)[0])}
  if(questions===undefined)return {status:'bound',...bound}
  for(const row of questions){
    if(row.length!==H.length||row.some(x=>natural(x)>=arity))throw Error('question')
  }
  const cache=new Map()
  function worst(members){
    const key=JSON.stringify(members)
    if(cache.has(key))return cache.get(key)
    if(cache.size>=budget)return interrupted
    const id=cache.size,Member=members.map(i=>[i]),node={id,members}
    cache.set(key,node)
    const Response=questions.flatMap((row,q)=>members.map(i=>[q,i,row[i]]))
    const p=split({Response,Member})
    if(!p('Many').length)return Object.assign(node,{depth:['0','1'],choices:[]})
    const c=calculus(),options=[],branches=[]
    for(const [q] of p('Split')){
      const parts=[]
      for(const [j,x] of p('Present'))if(j===q){
        const child=worst(members.filter(i=>questions[q][i]===x))
        if(child.status==='interrupted')return interrupted
        parts.push([x,child])
      }
      branches.push([q,parts.map(([x,z])=>[x,z.id])])
      if(parts.some(([,z])=>z.depth===null))continue
      const d=calculus(),max=minimize(d,parts.map(([x,z])=>[x,d.neg(d.scalar(z.depth))]))
      const [[x]]=max.proof('Optimal'),z=parts.find(([u])=>u===x)[1]
      options.push([q,c.add(c.one,c.scalar(z.depth))])
    }
    const opt=minimize(c,options),choices=opt.proof('Optimal').flat()
    const depth=choices.length?opt.costs.find(([q])=>choices[0]===q)[1]:null
    return Object.assign(node,{depth,choices,branches})
  }
  const root=worst(H.map((_,i)=>i))
  if(root.status==='interrupted')return {...interrupted,...bound}
  return {status:root.depth?'complete':'impossible',...bound,root,nodes:[...cache.values()]}
}
