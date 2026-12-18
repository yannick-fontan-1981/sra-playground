// B147. Corps fini par tables complètes. Aucune numérotation arithmétique
// des éléments et aucun choix de pivot fourni par le client.
import {program} from './strates.mjs'
import {names} from './archive.mjs'

const laws=program([[
  'NZ a,Element a,!Zero a',
  'Opp a b,Add a b z,Zero z','HasOpp a,Opp a b',
  'Inv a b,Mul a b u,One u','HasInv a,Inv a b',
  'Bad,Zero z,One z',
  'Bad,Element a,Zero z,!Add a z a',
  'Bad,Element a,One u,!Mul a u a',
  'Bad,Add a b c,!Add b a c','Bad,Mul a b c,!Mul b a c',
  'Bad,Add a b d,Add d c e,Add b c f,!Add a f e',
  'Bad,Mul a b d,Mul d c e,Mul b c f,!Mul a f e',
  'Bad,Add b c d,Mul a d e,Mul a b f,Mul a c g,!Add f g e'
],[
  'BadInverse,Element a,!HasOpp a','BadInverse,NZ a,!HasInv a'
]])
const span=n=>Array.from({length:n},(_,i)=>i)
export function field({elements,zero,one,add,mul}){
  const Element=names(elements)
  if(!elements.includes(zero)||!elements.includes(one))throw Error('constante inconnue')
  function check(rows,n,m){
    if(!Array.isArray(rows)||rows.length!==n||!Array.from(rows).every(r=>Array.isArray(r)&&
      r.length===m&&Array.from(r).every(x=>elements.includes(x))))throw Error('table incomplète')
  }
  function table(rows){
    check(rows,elements.length,elements.length)
    return rows.flatMap((r,i)=>r.map((x,j)=>[elements[i],elements[j],x]))
  }
  const base={Zero:[[zero]],One:[[one]],Add:table(add),Mul:table(mul)}
  const f=laws({Element,...base})
  if(f('Bad').length||f('BadInverse').length)throw Error('axiomes de corps invalides')
  const ops={...base,NZ:f('NZ'),Inv:f('Inv'),Opp:f('Opp')}
  // Matrice augmentée [A | Y | I]. Les identifiants des lignes, colonnes et
  // seconds membres sont locaux à leur axe. L'identité est issue des règles.
  function solve(n,A,Y,rhs=1){
    if(![n,rhs].every(x=>Number.isSafeInteger(x)&&x>=0))throw Error('dimension invalide')
    const m=A.length
    check(A,m,n)
    check(Y,m,rhs)
    const Row=span(m).map(i=>[i]),Col=span(n).map(i=>[i])
    return reduce({...ops,Row,Col,Begin:[[0]],End:[[n]],Stop:[[m]],
      RowNext:span(m).map(i=>[i,i+1]),Next:span(n).map(j=>[j,j+1]),
      Left:A.flatMap((r,i)=>r.map((x,j)=>[i,j,x])),
      Right:Y.flatMap((r,i)=>r.map((x,j)=>[i,n+j,x])),
      WitnessCol:span(m).map(i=>[i,n+rhs+i]),
      RHS:span(rhs).map(j=>[j,n+j])})
  }
  // D : m × n, B : n × k, Z : n × r (cycles proposés, en colonnes).
  function quotient(D,B,k,Z,r){
    if(![k,r].every(x=>Number.isSafeInteger(x)&&x>=0))throw Error('dimension invalide')
    const n=B.length
    check(B,n,k)
    check(Z,n,r)
    const kernel=solve(n,D,D.map(()=>[]),0)
    const {Add,Mul,Zero,NZ}=ops
    const p=apply({Add,Mul,Zero,NZ,Begin:[[0]],End:[[n]],Next:span(n).map(i=>[i,i+1]),
      Row:span(D.length).map(i=>[i]),Boundary:span(k).map(i=>[i]),Query:span(r).map(i=>[i]),
      D:D.flatMap((row,i)=>row.map((x,j)=>[i,j,x])),
      B:B.flatMap((row,i)=>row.map((x,j)=>[i,j,x])),
      Z:Z.flatMap((row,i)=>row.map((x,j)=>[i,j,x])),
      Pivot:kernel('Pivot'),Kernel:kernel('Kernel')})
    if(p('Broken').length)throw Error('composition non nulle')
    const extended=B.map(row=>row.slice())
    for(const [f,j,x] of p('Basis'))extended[j][k+f]=x
    const coordinates=solve(k+n,extended,Z,r)
    const proof=classes({NZ,Pivot:coordinates('Pivot'),Particular:coordinates('Particular'),
      Boundary:span(k).map(i=>[i]),Extra:span(n).map(i=>[k+i,i]),
      Kernel:kernel('Kernel'),Cycle:p('Cycle')})
    return {kernel,coordinates,proof,noncycles:p('Noncycle')}
  }
  return {solve,quotient}
}

const reduce=program([[
  'Same i i,Row i','Diagonal j j,Col j'
],[
  'Other i k,Row i,Row k,!Same i k',
  'Distinct j k,Col j,Col k,!Diagonal j k',
  'State t i j x,Begin t,Left i j x',
  'State t i j x,Begin t,Right i j x',
  'State t i j u,Begin t,WitnessCol i j,One u',
  'State t i j z,Begin t,WitnessCol k j,Other i k,Zero z',
  'Unused t i,Begin t,Row i',
  'Scan t i,Col t,Begin i',
  'Scan t k,Scan t i,Used t i,RowNext i k',
  'Scan t k,Scan t i,State t i t z,Zero z,RowNext i k',
  'Pivot t i,Scan t i,Unused t i,State t i t x,NZ x',
  'Free t,Scan t m,Stop m',
  'Used s i,Next t s,Used t i',
  'Used s i,Next t s,Pivot t i',
  'Unused s i,Next t s,Free t,Unused t i',
  'Unused s i,Next t s,Pivot t k,Other i k,Unused t i',
  'State s i j x,Next t s,Free t,State t i j x',
  'Norm t i j y,Pivot t i,State t i t x,Inv x u,State t i j v,Mul u v y',
  'State s i j y,Next t s,Norm t i j y',
  'Factor t i k a,Pivot t k,Other i k,State t i t x,Opp x a',
  'State s i j y,Next t s,Factor t i k a,Norm t k j b,State t i j v,Mul a b d,Add v d y',
  'Final i j x,End t,State t i j x',
  'Contradiction h i v,End t,Unused t i,RHS h j,Final i j v,NZ v',
  'Impossible h,Contradiction h i v',
  'Witness h i k x,Contradiction h i v,WitnessCol k j,Final i j x',
  'Kernel f f u,Free f,One u',
  'Kernel f j z,Free f,Free j,Distinct f j,Zero z',
  'Kernel f j y,Free f,Pivot j i,Final i f x,Opp x y'
],[
  'Solvable h,RHS h q,!Impossible h',
  'Particular h f z,Solvable h,Free f,Zero z',
  'Particular h j x,Solvable h,Pivot j i,RHS h q,Final i q x'
]])

const apply=program([[
  'Accum i h t z,Row i,Boundary h,Begin t,Zero z',
  'Accum i h s y,Accum i h t x,Next t s,D i t a,B t h b,Mul a b w,Add x w y',
  'Broken i h,End t,Accum i h t x,NZ x',
  'Check i h t z,Row i,Query h,Begin t,Zero z',
  'Check i h s y,Check i h t x,Next t s,D i t a,Z t h b,Mul a b w,Add x w y',
  'Noncycle h,End t,Check i h t x,NZ x',
  'Basis f j x,Kernel f j x',
  'Basis f j z,Pivot f i,Next j s,Zero z'
],[
  'Cycle h,Query h,!Noncycle h'
]])
const classes=program([[
  'Image j,Pivot j i,Boundary j',
  'Representative f j x,Pivot t i,Extra t f,Kernel f j x',
  'Coordinate h f x,Cycle h,Particular h t x,Extra t f,Pivot t i',
  'Nonzero h,Coordinate h f x,NZ x',
  'Decomposition h j x,Cycle h,Particular h j x,Boundary j'
],[
  'IsBoundary h,Cycle h,!Nonzero h'
]])
