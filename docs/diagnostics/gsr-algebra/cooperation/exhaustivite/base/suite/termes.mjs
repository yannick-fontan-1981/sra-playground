// B107. Une occurrence par position. Les symboles de constructeur sont
// identifiés par leur nom et leur arité. Les deux racines ont des portées distinctes.
import {program} from './strates.mjs'

export function positions(...terms){
  const Node=[],Fun=[],Var=[],Bind=[],Edge=[],Root=[]
  const stack=new Set()
  function visit(t){
    const i=Node.length
    Node.push([i])
    if(stack.has(t))throw Error('syntaxe cyclique')
    stack.add(t)
    const child=(p,x)=>Edge.push([i,p,visit(x)])
    if(typeof t==='string')Fun.push([i,JSON.stringify([t,0])])
    else if(Array.isArray(t)&&t.length>=2&&typeof t[0]==='string'){
      Fun.push([i,JSON.stringify([t[0],t.length-1])])
      for(let k=1;k<t.length;k++)child(k-1,t[k])
    }else if(typeof t?.variable==='string'&&Object.keys(t).length===1)Var.push([i,t.variable])
    else if(typeof t?.bind==='string'&&Object.hasOwn(t,'body')&&Object.keys(t).length===2){
      Bind.push([i,t.bind])
      child(0,t.body)
    }else throw Error('terme invalide')
    stack.delete(t)
    return i
  }
  terms.forEach((t,r)=>Root.push([r,visit(t)]))
  const Next=Node.slice(1).map(([i])=>[i-1,i])
  return {Node,Fun,Var,Bind,Edge,Root,Next}
}

// Positions ordonnées des arguments, y compris le corps d'un lieur.
export function slots(Fun,Bind=[]){
  const Leaf=[],Start=[],End=[],After=[]
  for(const [i,label] of Fun){
    const [,n]=JSON.parse(label)
    if(!n){Leaf.push([i]);continue}
    Start.push([i,0]);End.push([i,n-1])
    for(let j=1;j<n;j++)After.push([i,j-1,j])
  }
  for(const [i] of Bind){Start.push([i,0]);End.push([i,0])}
  return {Leaf,Start,End,After}
}

const unify=program([[
  'Eq x x,Node x',
  'Eq x y,Pair x y',
  'Eq x y,Variable x s v,Variable y s v',
  'Eq x y,Eq y x',
  'Eq x z,Eq x y,Eq y z',
  'Eq a b,Eq x y,Edge x p a,Edge y p b',
  'Shape x f,Eq x y,Fun y f',
  'Down x z,Eq x y,Edge y p w,Eq w z',
  'Down x z,Down x y,Down y z',
  'Cycle x,Down x x',
  'Conflict x,Shape x f,Shape x g,Different f g',
  'Lt x y,Next x y',
  'Lt x z,Lt x y,Next y z',
  'Earlier x,Eq x y,Lt y x'
],[
  // C seulement après clôture. Un représentant par classe.
  'Bad,Cycle x',
  'Bad,Conflict x',
  'Rep x y,Eq x y,!Earlier y'
],[
  'Accept,Pair x y,!Bad',
  'Label a f,Accept,Rep x a,Fun x f',
  'Child a p b,Accept,Rep x a,Edge x p y,Rep y b',
  'Binding s v a,Accept,Variable x s v,Rep x a'
]])

export function different(xs){
  const values=[...new Set(xs)]
  return values.flatMap(x=>values.filter(y=>x!==y).map(y=>[x,y]))
}
export function unifyTerms(left,right){
  const {Node,Fun,Var,Bind,Edge,Root,Next}=positions(left,right)
  if(Bind.length)throw Error('lieur dans un terme libre')
  const a=Root[0][1],b=Root[1][1]
  const Variable=Var.map(([i,v])=>[i,i<b?0:1,v])
  const p=unify({Node,Fun,Variable,Edge,Next,Pair:[[a,b]],Different:different(Fun.map(r=>r[1]))})
  return {matched:!!p('Accept').length,cycles:p('Cycle'),conflicts:p('Conflict'),
    bindings:p('Binding'),labels:p('Label'),edges:p('Child')}
}
