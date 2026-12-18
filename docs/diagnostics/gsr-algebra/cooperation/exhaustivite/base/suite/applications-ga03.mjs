// B240. Applications finies. Les graphes sont des listes de couples, sans ordre implicite.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {assign} from './contraintes-gi04.mjs'
import {natural} from './echelle-ga06.mjs'
import {range} from './reductions.mjs'

function arrow(xs,ys,values){
  names(xs);names(ys)
  if(values.length!==xs.length||!Array.from(values).every(y=>ys.includes(y)))throw Error('application totale')
  return xs.map((x,i)=>[x,values[i]])
}
function part(xs,domain){
  if(xs.some(x=>!domain.includes(x)))throw Error('partie')
  return names(xs)
}

// E21-02. Le couple lui-même sert de nom au point du produit fibré.
const product=program([[
  'Pair x y,F x z,G y z',
  'Candidate t x y,U t x,V t y,Pair x y',
  'Outside t,U t x,V t y,F x z,!G y z',
  'Identity t t,U t x',
  'Covered x y,Candidate t x y',
  'Bad,Outside t'
],[
  'Unique,Ready,!Bad','Factor t x y,Candidate t x y,!Bad',
  'Missing x y,Pair x y,!Covered x y',
  'Duplicate t s,Candidate t x y,Candidate s x y,!Identity t s',
  'Defect,Missing x y','Defect,Duplicate t s'
],[
  'UniversalCone,Unique,!Defect'
]])
export function pullback({X,Y,Z,F,G,T=[],U=[],V=[]}){
  return product({F:arrow(X,Z,F),G:arrow(Y,Z,G),U:arrow(T,X,U),V:arrow(T,Y,V),Ready:[[]]})
}

// E21-12. L'obstruction à chaque inclusion est rendue dans son propre domaine.
const adjoint=program([[
  'Image y,A x,F x y','Inverse x,F x y,B y',
  'Closure x,F x y,Image y',
  'Extra x a y,F x y,A a,F a y,!A x',
  'LeftMiss y,Image y,!B y','RightMiss x,A x,F x y,!B y',
  'LeftFail,LeftMiss y','RightFail,RightMiss x','Strict,Extra x a y'
],[
  'Left,Ready,!LeftFail','Right,Ready,!RightFail'
]])
export function adjunction({X,Y,F,A,B}){
  return adjoint({F:arrow(X,Y,F),A:part(A,X),B:part(B,Y),Ready:[[]]})
}

// E4-07. Une branche est une conjonction. Les variables portent les égalités par répétition.
const transport=program([[
  'Broken x l y,Source x l y,F x a,F y b,!Target a l b','Invalid,Broken x l y',
  'Violates h,Distinct i j,Bind h i x,Bind h j x',
  'Push h i a,Bind h i x,F x a',
  'Collapse h i j,Distinct i j,Push h i a,Push h j a'
],[
  'Hom,Ready,!Invalid','Witness h,Solution h,!Violates h'
],[
  'Lost h,Witness h,Collapse h i j'
],[
  'Preserved h,Witness h,Hom,!Lost h',
  'Image h i a,Preserved h,Push h i a'
]])
export function homomorphism({X,Y,F,source,target,queries=[]},budget=4096){
  const map=arrow(X,Y,F)
  function edges(rows,xs){
    for(const [a,l,b] of rows){
      names([l])
      if(!xs.includes(a)||!xs.includes(b))throw Error('sommet')
    }
    return rows
  }
  const graph={F:map,Source:edges(source,X),Target:edges(target,Y),Ready:[[]]}
  const run=(Solution=[],Bind=[],Distinct=[])=>transport({...graph,Solution,Bind,Distinct})
  const branches=[]
  for(const {variables,atoms,distinct=[]} of queries){
    names(variables)
    for(const [i,j] of distinct)partOf(i,j)
    function partOf(i,j){if(!variables.includes(i)||!variables.includes(j))throw Error('variable')}
    const tables=atoms.map(([i,l,j])=>{
      partOf(i,j);names([l])
      return {scope:[i,j],rows:source.filter(([,k])=>k===l).map(([x,,y])=>[x,y])}
    })
    if(!variables.length){branches.push(run([[0]]));continue}
    if(!X.length){branches.push(run());continue}
    const t=assign(variables,X,tables,false,budget)
    if(!t.proof)return t
    branches.push(run(t.proof('Solution'),t.proof('Value'),distinct))
  }
  return {status:'complete',proof:run(),branches}
}

// E21-03. Une liste de positions décrit les sorties, répétitions comprises.
const squares=program([[
  'Before x y,Next x y','Before x z,Before x y,Next y z',
  'Less a b,Successor a b','Less a c,Less a b,Successor b c',
  'Inversion x y,Before x y,F x a,F y b,Less b a',
  'Fails,Inversion x y',
  'FirstMap i y,Input i x,F x y','ThenReindex j y,Index j i,FirstMap i y',
  'FirstReindex j x,Index j i,Input i x','ThenMap j y,FirstReindex j x,F x y',
  'Flip i j,Zero i,Last j','Flip j k,Flip i l,Step i j,Step k l',
  'Reverse j i,Flip i j'
],[
  'SortNatural,Ready,!Fails'
]])
const next=xs=>xs.slice(1).map((x,i)=>[xs[i],x])
export function lists({X,Y,F,input,indices}){
  const n=input.length
  if(input.some(x=>!X.includes(x)))throw Error('lettre')
  const facts={F:arrow(X,Y,F),Next:next(X),Successor:next(Y),Input:input.map((x,i)=>[i,x]),
    Zero:[[0]],Last:n?[[n-1]]:[],Step:next(range(n)),Ready:[[]]}
  const index=indices===undefined?squares({...facts,Index:[]})('Reverse'):indices.map((i,j)=>{
    if(natural(i)>=n)throw Error('position')
    return [j,i]
  })
  return squares({...facts,Index:index})
}
