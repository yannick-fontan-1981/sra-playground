// B74. Problème de contraintes binaires sur un arbre enraciné.
// Les choix de deux sous-arbres sont indépendants une fois le parent fixé.
import {program} from './strates.mjs'
import {range} from './reductions.mjs'

const solve=program([[
  'Good i x,Allowed i x,Leaf i',
  'Bad i x,Denied i x',
  'Option i x j y,Link i x j y,Good j y',
  'No i x j y,Block i x j y',
  'No i x j y,Link i x j y,Bad j y',
  'Skip i x j y,No i x j y,First y',
  'Skip i x j y,Skip i x j z,Next z y,No i x j y',
  'Bad i x,Skip i x j y,Last y',
  'Pick i x j y,Option i x j y,First y',
  'Pick i x j y,Option i x j y,Next z y,Skip i x j z',
  'Prefix i x j,Head i j,Pick i x j y',
  'Prefix i x j,Prefix i x h,More i h j,Pick i x j y',
  'Good i x,Prefix i x j,Tail i j,Allowed i x',

  // Redescendre pour éliminer les solutions purement locales.
  'Support i x,Root i,Good i x',
  'Arc i x j y,Support i x,Option i x j y',
  'Support j y,Arc i x j y',
  'Miss x,Root i,Bad i x,First x',
  'Miss x,Root i,Bad i x,Next z x,Miss z',
  'Impossible,Miss x,Last x',
  'Witness i x,Root i,Good i x,First x',
  'Witness i x,Root i,Good i x,Next z x,Miss z',
  'Witness j y,Witness i x,Pick i x j y'
]])

export function tree(parent,k,unary,compatible){
  if(!Number.isSafeInteger(k)||k<1||parent[0]!==-1)throw Error('racine ou domaine')
  const children=parent.map(()=>[]),values=range(k)
  const Leaf=[],Head=[],More=[],Tail=[],Allowed=[],Denied=[],Link=[],Block=[]
  function cell(b,pos,neg,row){
    if(typeof b!=='boolean')throw Error('case inconnue')
    if(b)pos.push(row)
    else neg.push(row)
  }
  for(let j=1;j<parent.length;j++){
    const p=parent[j]
    if(!Number.isInteger(p)||p<0||p>=j)throw Error('arbre en ordre parent avant enfant requis')
    children[p].push(j)
    for(const x of values)for(const y of values)
      cell(compatible(p,x,j,y),Link,Block,[p,x,j,y])
  }
  for(const [i,row] of children.entries()){
    for(const x of values)cell(unary(i,x),Allowed,Denied,[i,x])
    if(!row.length){Leaf.push([i]);continue}
    Head.push([i,row[0]])
    Tail.push([i,row.at(-1)])
    row.slice(1).forEach((j,h)=>More.push([i,row[h],j]))
  }
  const result=solve({Root:[[0]],First:[[0]],Last:[[k-1]],Next:range(k-1).map(x=>[x,x+1]),
    Leaf,Head,More,Tail,Allowed,Denied,Link,Block})
  const support=result('Support'),arcs=result('Arc')
  // Agrégation exacte dans l'hôte. Les entiers ne sont pas des faits E07.
  const options=new Map()
  for(const [i,x,j,y] of arcs){
    const key=[i,x,j].join('/')
    if(!options.has(key))options.set(key,[])
    options.get(key).push(y)
  }
  const ways=parent.map(()=>values.map(()=>0n))
  for(const [i,x] of support.sort(([a],[b])=>b-a)){
    let n=1n
    for(const j of children[i]){
      const choices=options.get([i,x,j].join('/'))
      n*=choices.reduce((s,y)=>s+ways[j][y],0n)
    }
    ways[i][x]=n
  }
  return {support,arcs,count:ways[0].reduce((a,b)=>a+b,0n),
    witness:new Map(result('Witness')),impossible:!!result('Impossible').length}
}
