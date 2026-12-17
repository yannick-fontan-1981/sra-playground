// B79–B80. Synthèse booléenne sans limite de coût. La majorité doit
// être construite dans la grammaire et vérifiée avant le recollement.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'
import {words} from '../../passe-3/invention.mjs'
import {build,gate,projections,witness} from './expressions.mjs'

const chain=n=>range(n-1).map(i=>[i,i+1])
const bits=[0,1],cube=words(bits,3)
const majority=([a,b,c])=>Number(a+b+c>=2)
export function searchMajority(gates,budget){
  const tree=build([...projections(3),...gates.map(gate)],cube,budget)
    .find('bit',cube.map(majority))
  return tree&&witness(tree)
}

// Les seules relations binaires booléennes non vides sont les 15 masques.
// Tester leur stabilité sur le produit des couples de chaque relation.
const Member=[],Outside=[],Test=[],Start=[],Next=[],End=[]
for(let r=1;r<16;r++){
  const pairs=words(bits,2).filter(([a,b])=>r&(1<<(2*a+b)))
  for(const [a,b] of words(bits,2)){
    if(r&(1<<(2*a+b)))Member.push([r,a,b])
    else Outside.push([r,a,b])
  }
  let k=0
  for(const [a,b] of pairs)for(const [c,d] of pairs)Test.push([r,k++,a,b,c,d])
  Start.push([r,0])
  for(const [i,j] of chain(k))Next.push([r,i,j])
  End.push([r,k-1])
}
const solve=program([[
  // Vérification de la syntaxe fournie sur les huit triplets.
  'Value t i x,Var t j,Input i j x',
  'Value t i z,Apply t g l r,Value l i x,Value r i y,Op g x y z',
  'Right i,Root t,Value t i x,Expected i x',
  'Checked i,Begin i,Right i',
  'Checked j,Checked i,After i j,Right j',
  'Majority,Checked i,Finish i',

  // Clôture des résultats accessibles pour chaque paire de lignes.
  'Have p a b,Column p j a b',
  'Step p g a b c d x y,Have p a b,Have p c d,Op g a c x,Op g b d y',
  'Have p x y,Step p g a b c d x y',
  'Hit h p,Target h p x y,Have p x y',
  'Prefix h p,Hit h p,First p',
  'Prefix h q,Prefix h p,Later p q,Hit h q',
  'Yes h,Prefix h p,Last p,Majority',

  // Un invariant fermé séparant la cible suffit pour la réfuter.
  'StableAt r g i,Test r i a b c d,Op g a c x,Op g b d y,Member r x y',
  'StableTo r g i,StableAt r g i,Start r i',
  'StableTo r g j,StableTo r g i,Next r i j,StableAt r g j',
  'Stable r g,StableTo r g i,End r i',
  'All r g,Stable r g,Head g',
  'All r h,All r g,More g h,Stable r h',
  'Closed r,All r g,Tail g',
  'Inside r p j,Closed r,Column p j a b,Member r a b',
  'Until r p j,Inside r p j,Left j',
  'Until r p k,Until r p j,Across j k,Inside r p k',
  'Reject h p r,Until r p j,Rightmost j,Target h p a b,Outside r a b',
  'No h,Reject h p r'
]])

function certificate(t){
  const Var=[],Apply=[],Root=[]
  let id=0
  function visit({op,args}){
    const n=id++
    if(args.length===0&&/^x[012]$/.test(op.name))Var.push([n,Number(op.name.slice(1))])
    else if(args.length===2&&/^g(0|[1-9]|1[0-5])$/.test(op.name))
      Apply.push([n,Number(op.name.slice(1)),visit(args[0]),visit(args[1])])
    else throw Error('terme de majorité mal formé')
    return n
  }
  if(t)Root.push([visit(t)])
  return {Var,Apply,Root}
}

export function decide(rows,targets,gates,term){
  const m=rows.length,n=rows[0]?.length
  const valid=(r,d)=>r.length===d&&r.every(b=>bits.includes(b))
  if(!n||!rows.every(r=>valid(r,n))||!targets.every(t=>valid(t,m)))throw Error('lignes')
  if(!gates.length||new Set(gates).size!==gates.length||
    !gates.every(g=>Number.isInteger(g)&&g>=0&&g<16))throw Error('portes')
  const pairs=[],Column=[],Target=[]
  for(let i=0;i<m;i++)for(let j=i;j<m;j++){
    const p=pairs.length
    pairs.push([i,j])
    rows[i].forEach((x,k)=>Column.push([p,k,x,rows[j][k]]))
    targets.forEach((t,h)=>Target.push([h,p,t[i],t[j]]))
  }
  const Op=gates.flatMap(g=>words(bits,2).map(([a,b])=>[g,a,b,gate(g).run(a,b)]))
  const r=solve({Op,Column,Target,Member,Outside,Test,Start,Next,End,...certificate(term),
    Input:cube.flatMap((row,i)=>row.map((x,j)=>[i,j,x])),Expected:cube.map((a,i)=>[i,majority(a)]),
    Begin:[[0]],After:chain(8),Finish:[[7]],
    First:[[0]],Later:chain(pairs.length),Last:[[pairs.length-1]],
    Head:[[gates[0]]],More:gates.slice(1).map((g,i)=>[gates[i],g]),Tail:[[gates.at(-1)]],
    Left:[[0]],Across:chain(n),Rightmost:[[n-1]]})
  const yes=new Set(r('Yes').flat()),no=new Set(r('No').flat())
  const verdict=targets.map((_,h)=>{
    if(yes.has(h)&&no.has(h))throw Error('preuve contradictoire')
    return yes.has(h)?'possible':no.has(h)?'impossible':'indéterminé'
  })
  const derive=extractor(r,pairs)
  return {verdict,proof:r,pairs,witness:h=>verdict[h]==='possible'?derive(targets[h]):undefined}
}

// B80. Relire les dérivations de la clôture pour produire un circuit.
// Les portes autorisées et les feuilles viennent des faits, jamais d'un
// appel à la fonction JavaScript du certificat fourni.
function extractor(r,pairs){
  const base=new Map(),rules=r('Step')
  for(const [p,j,a,b] of r('Column')){
    const key=String([p,a,b])
    if(!base.has(key))base.set(key,{input:j})
  }
  for(let size=-1;size!==base.size;){
    size=base.size
    for(const [p,g,a,b,c,d,x,y] of rules){
      const key=String([p,x,y])
      if(base.has(key))continue
      const l=base.get(String([p,a,b])),u=base.get(String([p,c,d]))
      if(l&&u)base.set(key,{gate:g,l,u})
    }
  }
  const vars=new Map(r('Var')),ops=new Map(r('Apply').map(([id,...args])=>[id,args]))
  function glue(args,id=r('Root')[0][0]){
    if(vars.has(id))return args[vars.get(id)]
    const [g,l,u]=ops.get(id)
    return {gate:g,l:glue(args,l),u:glue(args,u)}
  }
  return target=>{
    const spans=target.map(()=>[]),memo=new Map(),nodes=[]
    for(const [p,[i,j]] of pairs.entries())
      spans[i][j]=base.get(String([p,target[i],target[j]]))
    for(let d=2;d<target.length;d++)for(let i=0;i+d<target.length;i++){
      const j=i+d
      spans[i][j]=glue([spans[i][j-1],spans[i+1][j],spans[i][j]])
    }
    function visit(t){
      if(memo.has(t))return memo.get(t)
      const node=t.input!==undefined?t:{gate:t.gate,left:visit(t.l),right:visit(t.u)}
      const id=nodes.push(node)-1
      memo.set(t,id)
      return id
    }
    const root=visit(spans[0][target.length-1])
    return {nodes,root}
  }
}
