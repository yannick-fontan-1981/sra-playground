// B77. Grammaire finie, coûts additifs. Les feuilles lisent une ligne.
// Un opérateur ne lit que les résultats de ses arguments sur cette ligne.
import {range} from './reductions.mjs'

function* products(groups,i=0){
  if(i===groups.length){yield [];return}
  for(const x of groups[i])for(const tail of products(groups,i+1))yield [x,...tail]
}
const key=(sort,cost,values)=>JSON.stringify([sort,cost,values])
function value(x){
  if(typeof x!=='string'&&!Number.isSafeInteger(x))throw Error('valeur non canonique')
  return x
}
function forest(limit){
  if(!Number.isSafeInteger(limit)||limit<0)throw Error('borne')
  const layers=range(limit+1).map(()=>new Map()),nodes=new Map()
  let edges=0,trees=0n
  function add(op,cost,values,children){
    const k=key(op.out,cost,values)
    if(!nodes.has(k)){
      const n={sort:op.out,cost,values,ways:0n,rules:[]}
      nodes.set(k,n)
      if(!layers[cost].has(op.out))layers[cost].set(op.out,[])
      layers[cost].get(op.out).push(n)
    }
    const n=nodes.get(k)
    const ways=children.reduce((w,x)=>w*x.ways,1n)
    n.rules.push({op,children,ways})
    n.ways+=ways
    trees+=ways
    edges++
    return n
  }
  function find(sort,values){
    for(let cost=0;cost<=limit;cost++){
      const n=nodes.get(key(sort,cost,values))
      if(n)return n
    }
  }

  // B78. Seule la nouvelle coordonnée est évaluée. Les anciens témoins
  // même dominés en coût peuvent désormais rendre une autre réponse.
  function refine(row){
    const fresh=forest(limit),split=new Map()
    for(const n of nodes.values()){
      const parts=new Set()
      for(const {op,children} of n.rules){
        for(const args of products(children.map(c=>split.get(c)))){
          const x=args.length?op.run(...args.map(a=>a.values.at(-1))):op.run(row)
          parts.add(fresh.add(op,n.cost,[...n.values,value(x)],args))
        }
      }
      split.set(n,parts)
    }
    return fresh.view()
  }
  const view=()=>({nodes,edges,trees,refine,find})
  return {add,view,layers}
}

export function build(grammar,rows,limit){
  const {add,view,layers}=forest(limit)
  const names=new Set()
  for(const {name,args,cost,out} of grammar){
    if(!name||names.has(name)||!out||!Array.isArray(args)||args.length>2||
       !Number.isSafeInteger(cost)||cost<Number(args.length>0))throw Error('production invalide')
    names.add(name)
  }
  for(let d=0;d<=limit;d++)for(const op of grammar){
    const rest=d-op.cost
    if(rest<0)continue
    if(!op.args.length){
      if(!rest)add(op,d,rows.map(r=>value(op.run(r))),[])
      continue
    }
    const splits=op.args.length===1?[[rest]]:range(rest+1).map(i=>[i,rest-i])
    for(const sizes of splits){
      const pools=sizes.map((c,i)=>layers[c].get(op.args[i])??[])
      for(const args of products(pools))
        add(op,d,rows.map((_,i)=>value(op.run(...args.map(a=>a.values[i])))),args)
    }
  }
  return view()
}

// Accès direct à un témoin sans développer les arbres précédents.
export function witness(node,index=0n){
  if(typeof index!=='bigint'||index<0n||index>=node.ways)throw RangeError('indice')
  for(const {op,children,ways} of node.rules){
    if(index>=ways){index-=ways;continue}
    const args=[]
    for(const c of children){
      args.push(witness(c,index%c.ways))
      index/=c.ways
    }
    return {op,args}
  }
}
export const evaluate=(tree,row)=>tree.args.length
  ?tree.op.run(...tree.args.map(t=>evaluate(t,row))):tree.op.run(row)
export const leaf=(name,out,run)=>({name,out,args:[],run,cost:0})
export const binary=(name,out,run)=>({name,out,args:[out,out],run,cost:1})
export const projections=n=>range(n).map(i=>leaf('x'+i,'bit',row=>row[i]))
export const gate=mask=>binary('g'+mask,'bit',(a,b)=>(mask>>(2*a+b))&1)
