import {program} from './strates.mjs'
import {positions} from './termes.mjs'
import {names} from './archive.mjs'
import {fixed,key,index} from './fixes-gi02.mjs'
import {model,take} from './machines-gi02.mjs'

const frame=program([[
  'Out x,Edge x a y',
  'Time x y,Edge x a y',
  'See a x y,Signal a x v,Signal a y v',
  'Union x y,See a x y',
  'Shared x x,Vertex x',
  'Shared x z,Shared x y,Union y z',
  'InitialTruth p x o,Fact p x,One o',
  'InitialTruth p x z,Atom p,Vertex x,Zero z,!Fact p x'
],[
  'Successor x y,Time x y','Successor x x,Vertex x,!Out x'
]])
const evaluate=program([[
  'Value i x b,Output i x b g,Least g',
  'Answer q x b,Root q i,Value i x b'
]])

// Arbres B107. Les chaînes sont des atomes. K prend en plus un nom d'agent.
// holdA et holdE incluent les deux extrémités de l'horizon explicite.
export function temporal(spec){
  const p=model(spec)
  if(!p('Closed').length)return {status:'unknown',p}
  const {atoms,facts,agents=[],queries,ticks=[0]}=spec
  const Atom=names(atoms),agentNames=agents.map(([a])=>a)
  names(agentNames)
  if(!ticks.length||!Array.from(ticks).every((x,i)=>x===i))throw Error('durée non déployée')
  if(!facts.every(r=>r.length===2&&atoms.includes(r[0])&&Number.isSafeInteger(r[1])&&r[1]>=0&&r[1]<spec.size))
    throw Error('fait hors domaine')
  const Signal=agents.flatMap(([a,xs])=>{
    if(xs.length!==spec.size||!Array.from(xs).every(s=>typeof s==='string'))throw Error('signal incomplet')
    return xs.map((v,x)=>[a,x,v])
  })
  const w=frame({...take(p,'Vertex Edge'),Atom,Fact:facts,Signal,One:[[1]],Zero:[[0]]})
  const {Fun,Node,Edge,Root}=positions(...queries)
  if(Node.length!==Fun.length)throw Error('formule non close')
  const labels=new Map(Fun.map(([i,s])=>[i,JSON.parse(s)]))
  const args=new Map(Fun.map(([i])=>[i,[]]))
  for(const [i,j,v] of Edge)args.get(i)[j]=v
  const parameters=new Set()
  for(const [i,[op,k]] of labels)if(op==='K'&&k===2)parameters.add(args.get(i)[0])
  const by=r=>index(w(r)),next=by('Successor'),all=by('Union'),common=by('Shared')
  const see=index(w('See').map(([a,x,y])=>[key(a,x),y]))
  const truth=index(w('InitialTruth').map(([a,x,b])=>[key(a,x,b),'top']))
  const equations=[['top','and',[]]],Output=[]
  for(const [i,[op,k]] of labels){
    if(parameters.has(i))continue
    const xs=args.get(i)
    const arity=['and','or','EU','AU','K'].includes(op)?2:
      ['not','EX','AX','EF','AF','EG','AG','everyone','common','holdA','holdE'].includes(op)?1:0
    if(!k?!atoms.includes(op):!arity||arity!==k)throw Error('formule invalide')
    const agent=k&&op==='K'?labels.get(xs[0]):null
    if(agent&&(agent[1]||!agentNames.includes(agent[0])))throw Error('agent inconnu')
    for(const [x] of p('Vertex'))for(const b of [0,1]){
      // La polarité négative échange ET et OU, sans négation récursive.
      const root=key(i,x,b)
      Output.push([i,x,b,root])
      const put=(g,and,links)=>equations.push([g,and===!!b?'and':'or',links])
      const child=(j,y=x)=>key(xs[j],y,b)
      if(!k)equations.push([root,'or',truth(key(op,x,b)).flat()])
      else if(op==='not')equations.push([root,'or',[key(xs[0],x,1-b)]])
      else if(op==='and'||op==='or')put(root,op==='and',xs.map(t=>key(t,x,b)))
      else if(agent||['everyone','common','EX','AX'].includes(op)){
        const adj=agent?see(key(agent[0],x)):op==='everyone'?all(x):op==='common'?common(x):next(x)
        put(root,op!=='EX',adj.map(([y])=>child(k-1,y)))
      }else{
        const held=op.startsWith('hold'),universal=held?op==='holdA':op.startsWith('A')
        const always=held||op.endsWith('G'),until=op.endsWith('U')
        const depth=held?ticks.length-1:spec.size
        const step=(t,y=x)=>key(i,y,b,t)
        put(step(0),always,held?[child(0)]:[])
        for(let t=1;t<=depth;t++){
          const pre=key(i,x,b,t,'pre'),keep=key(i,x,b,t,'keep')
          put(pre,universal,next(x).map(([y])=>step(t-1,y)))
          if(until)put(keep,true,[child(0),pre])
          put(step(t),always,[child(k-1),until?keep:pre])
        }
        equations.push([root,'or',[step(depth)]])
      }
    }
  }
  const f=fixed(equations)
  return {status:'complete',p,frame:w,proof:evaluate({Root,Output,Least:f('Least')})}
}
