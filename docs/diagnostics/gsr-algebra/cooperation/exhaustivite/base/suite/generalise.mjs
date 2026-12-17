// B108. Anti-unification de deux termes clos. Une paire ordonnée de
// sous-termes désigne la même variable à toutes ses occurrences.
import {program} from './strates.mjs'
import {positions,different} from './termes.mjs'

const solve=program([[
  'Similar x y,Fun x f,Fun y f',
  'Apart x y,Fun x f,Fun y g,Different f g',
  'Apart x y,Edge x p a,Edge y p b,Apart a b',
  'Same x y,Similar x y,Leaf x',
  'EqualArg x y p,Similar x y,Edge x p a,Edge y p b,Same a b',
  'Prefix x y p,EqualArg x y p,Start x p',
  'Prefix x y q,Prefix x y p,After x p q,EqualArg x y q',
  'Same x y,Prefix x y p,End x p',
  'Skip x i,Apart x i,First i',
  'Skip x j,Skip x i,Next i j,Apart x j',
  'Name x i,Same x i,First i',
  'Name x j,Skip x i,Next i j,Same x j',
  'Visit x y,RootPair x y',
  'Visit a b,Visit x y,Similar x y,Edge x p a,Edge y p b',
  'Keep x y f,Visit x y,Similar x y,Fun x f',
  'Child x y p a b,Keep x y f,Edge x p a,Edge y p b',
  'Hole x y a b,Visit x y,Apart x y,Name x a,Name y b'
]])

export function generalize(left,right){
  const {Fun,Var,Bind,Edge,Root,Next}=positions(left,right)
  if(Var.length||Bind.length)throw Error('termes clos requis')
  const Leaf=[],Start=[],End=[],After=[]
  for(const [i,label] of Fun){
    const [,n]=JSON.parse(label)
    if(!n){Leaf.push([i]);continue}
    Start.push([i,0]);End.push([i,n-1])
    for(let j=1;j<n;j++)After.push([i,j-1,j])
  }
  const root=Root.map(r=>r[1])
  const p=solve({Fun,Edge,Next,Leaf,Start,After,End,First:[[0]],RootPair:[root],
    Different:different(Fun.map(r=>r[1]))})
  return {root,keep:p('Keep'),children:p('Child'),holes:p('Hole')}
}

// Décodeur du banc. Le graphe relationnel précédent est la sortie du calcul.
export function pattern({root,keep,children,holes}){
  const nodes=new Map()
  for(const [x,y,a,b] of holes)nodes.set([x,y].join(),{variable:[a,b].join()})
  for(const [x,y,f] of keep){
    const [symbol,n]=JSON.parse(f)
    nodes.set([x,y].join(),n?[symbol]:symbol)
  }
  for(const [x,y,p,a,b] of children)nodes.get([x,y].join())[p+1]=nodes.get([a,b].join())
  return nodes.get(root.join())
}
