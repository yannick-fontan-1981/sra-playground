// B88. La question terminale est une décision acceptable dans tous les
// mondes survivants. Les expériences peuvent être coûteuses et irréversibles.
import {beliefs} from './interfaces.mjs'
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

const solve=program([[
  // Intersection des réponses autorisées, y compris les ex æquo.
  'Fit b i x,Member b i s,Accept s x',
  'Shared b i x,Fit b i x,Start b i',
  'Shared b j x,Shared b i x,Next b i j,Fit b j x',
  'Stop b x,Shared b i x,End b i',
  'Win b d,Stop b x,Budget d',
  // Une unité de la ressource par maillon du tarif.
  'Paid a k d r,FirstUnit a k,Succ r d',
  'Paid a k d r,Paid a j d u,Unit a j k,Succ r u',
  'Spend a d r,Paid a k d r,LastUnit a k',
  // Toutes les réponses possibles doivent laisser une décision réalisable.
  'OK b a i d,Branch b a i t,Spend a d r,Win t r',
  'Prefix b a i d,OK b a i d,First b a i',
  'Prefix b a j d,Prefix b a i d,After b a i j,OK b a j d',
  'Good b a d,Prefix b a i d,Last b a i',
  'Win b d,Good b a d'
]])

export function design(initial,answers,tests,costs,budget){
  if(!Number.isSafeInteger(budget)||budget<0)throw Error('budget')
  // Deux états d'une même hypothèse portent la même liste de réponses.
  const labels=answers.map(xs=>{
    if(!xs.length||!xs.every(x=>typeof x==='string'||Number.isSafeInteger(x)))throw Error('décisions')
    return JSON.stringify([...new Set(xs.map(x=>JSON.stringify(x)))].sort())
  })
  const {root,nodes,expand}=beliefs(initial,labels,tests)
  for(const id of nodes.keys())Array.from(expand(id))
  const Member=[],Accept=[],Start=[],Next=[],End=[],Branch=[],First=[],After=[],Last=[]
  const FirstUnit=[],Unit=[],LastUnit=[]
  for(const [a] of Object.entries(tests)){
    const price=costs[a]
    if(!Number.isSafeInteger(price)||price<1)throw Error('tarif')
    if(price>budget)continue
    FirstUnit.push([a,0])
    LastUnit.push([a,price-1])
    for(let i=1;i<price;i++)Unit.push([a,i-1,i])
  }
  answers.forEach((xs,s)=>xs.forEach(x=>Accept.push([s,x])))
  for(const [b,{states,choices}] of nodes){
    Start.push([b,0])
    End.push([b,states.length-1])
    states.forEach((s,i)=>{
      Member.push([b,i,s])
      if(i)Next.push([b,i-1,i])
    })
    for(const {name:a,edges} of choices){
      First.push([b,a,0])
      Last.push([b,a,edges.length-1])
      edges.forEach(([,t],i)=>{
        Branch.push([b,a,i,t])
        if(i)After.push([b,a,i-1,i])
      })
    }
  }
  const proof=solve({Member,Accept,Start,Next,End,Branch,First,After,Last,FirstUnit,Unit,LastUnit,
    Budget:range(budget+1).map(i=>[i]),Succ:range(budget).map(i=>[i,i+1])})
  const min=new Map(),policy=new Map()
  for(const [b,d] of proof('Win'))min.set(b,Math.min(min.get(b)??Infinity,d))
  for(const [b,answer] of proof('Stop'))policy.set(b,{rank:0,answer})
  const prices=new Map()
  for(const [b,name,d] of proof('Good')){
    if(b===root)prices.set(name,Math.min(prices.get(name)??Infinity,d))
    if(d===min.get(b)&&!policy.has(b))policy.set(b,{rank:d,...nodes.get(b).choices.find(c=>c.name===name)})
  }
  const cost=min.get(root)??Infinity
  const scores=nodes.get(root).choices.map(({name})=>{
    const price=prices.get(name)
    return {name,cost:price??null,regret:price===undefined?null:price-cost}
  })
  return {root,policy,cost,scores}
}
