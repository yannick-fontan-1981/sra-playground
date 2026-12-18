// B171. Clôture de B107, avec un certificat positif des paires encore distinctes.
import {program} from './strates.mjs'
import {positions,slots,different} from './termes.mjs'

// Conjonction sur la liste non vide de toutes les positions.
const all=(tag,args,test)=>[
  `Scan${tag} ${args} k,First k,${test}`,
  `Scan${tag} ${args} k,Scan${tag} ${args} h,Next h k,${test}`,
  `${tag} ${args},Scan${tag} ${args} k,Last k`
]
const solve=program([[
  'Less x y,Next x y','Less x z,Less x y,Next y z',
  'Unequal x y,Less x y','Unequal y x,Less x y',
  'Top i,Root r i','Below i,Edge x p i',
  'NotRoots x y,Below x,Node y','NotRoots x y,Node x,Below y',
  'Distinct x y,Fun x f,Node y','Distinct x y,Node x,Fun y f',
  'Distinct x y,Var x v,Var y w,Ne v w',
  'Eq t t x x,First t,Node x',
  'Eq t t x y,First t,Top x,Top y',
  'Eq t t x y,First t,Var x v,Var y v',
  'Apart t t x y,First t,Unequal x y,NotRoots x y,Distinct x y',

  // Un tour ajoute simultanément la décomposition et la composition.
  'Join t u x y,Eq t u x z,Eq t u z y',
  'Join t u x y,Edge a i x,Edge b i y,Eq t u a b',
  'Miss t u x y k,Apart t u x k,Node y',
  'Miss t u x y k,Apart t u k y,Node x',
  ...all('NoMiddle','t u x y','Miss t u x y k'),
  'NoParent x y,Top x,Node y','NoParent x y,Node x,Top y',
  'NoParent x y,Edge a i x,Edge b j y,Other i j',
  'Still t u x y,Apart t u x y,NoMiddle t u x y,NoParent x y',
  'Still t u x y,Apart t u x y,NoMiddle t u x y,Edge a i x,Edge b i y,Apart t u a b',
  'Grow t u,Apart t u x y,Join t u x y',
  'Clock t u t v,Grow t u,Next u v',
  'Clock t u s v,Grow t u,Last u,Next t s,First v',
  'Eq s v x y,Clock t u s v,Eq t u x y',
  'Eq s v x y,Clock t u s v,Join t u x y',
  'Apart s v x y,Clock t u s v,Still t u x y',
  'Unchanged t u x y,Eq t u x y','Unchanged t u x y,Still t u x y',
  ...all('Row','t u x','Unchanged t u x k'),
  ...all('Stable','t u','Row t u k'),
  'Class x y,Stable t u,Eq t u x y',
  'Outside x y,Stable t u,Apart t u x y',

  // Accepter exige des constructeurs compatibles et une hauteur finie
  // pour toutes les classes. Aucun test d'absence.
  'Compatible x y,Outside x y','Compatible x y,Var x v,Node y',
  'Compatible x y,Node x,Var y v','Compatible x y,Fun x f,Fun y f',
  ...all('Consistent','x','Compatible x k'),
  'Ready x,Var x v','Ready x,Leaf x',
  'Prefix x i,Start x i,Edge x i y,Finite y',
  'Prefix x j,Prefix x i,After x i j,Edge x j y,Finite y',
  'Ready x,Prefix x i,End x i',
  'Fits x y,Outside x y','Fits x y,Node x,Ready y',
  ...all('Finite','x','Fits x k'),
  'Good x,Consistent x,Finite x',
  ...all('Accept','','Good k'),
  'Skip x y,Outside x y','Skip x x,Node x','Skip x y,Less x y',
  ...all('Minimal','x','Skip x k'),
  'Rep x y,Class x y,Minimal y',
  'NoShape x y,Outside x y','NoShape x y,Node x,Var y v',
  ...all('NoConstructor','x','NoShape x k'),
  'FreeClass x,Accept,Minimal x,NoConstructor x',
  'Label a f,Accept,Rep x a,Fun x f',
  'Child a i b,Accept,Rep x a,Edge x i y,Rep y b',
  'Binding s v a,Accept,Rep x a,Source x s v',
  'RootImage s a,Accept,Root s x,Rep x a',
  'Conflict x,Class x y,Class x z,Fun y f,Fun z g,Diff f g',
  'Down x z,Class x y,Edge y i w,Class w z',
  'Down x z,Down x y,Down y z',
  'Cycle x,Down x x',
  'Reject,Conflict x','Reject,Cycle x'
]])
export function unifyPositive(left,right,{shared=false}={}){
  const {Node,Fun,Var,Bind,Edge,Root,Next}=positions(left,right)
  if(Bind.length)throw Error('terme libre requis')
  const Source=Var.map(([x,v])=>[x,x<Root[1][1]?0:1,v])
  const vars=Source.map(([x,s,v])=>[x,JSON.stringify([shared?0:s,v])])
  const p=solve({Node,Fun,Var:vars,Source,Edge,Root,Next,First:Node.slice(0,1),Last:Node.slice(-1),
    ...slots(Fun),Ne:different(vars.map(r=>r[1])),Diff:different(Fun.map(r=>r[1])),
    Other:different(Edge.map(r=>r[1]))})
  const matched=!!p('Accept').length
  if(matched===!!p('Reject').length)throw Error('certificat incomplet')
  return {matched,free:p('FreeClass'),bindings:p('Binding'),labels:p('Label'),edges:p('Child'),roots:p('RootImage'),
    cycles:p('Cycle'),conflicts:p('Conflict'),proof:p}
}
