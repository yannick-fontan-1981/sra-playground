// B109. Les adresses des lieurs et les noms libres sont deux sortes
// distinctes. Le programme ne produit aucun nom textuel frais.
import {positions,slots,different} from './termes.mjs'
import {program} from './strates.mjs'

const scope=program([[
  'Inside r r,Root k r',
  'Inside r c,Inside r p,Edge p i c',
  'Seek x x v,Var x v',
  'Seek x p v,Seek x c v,Edge p i c,Fun p f',
  'Seek x p v,Seek x c v,Edge p i c,Bind p w,Ne v w',
  'Bound x p,Seek x c v,Edge p i c,Bind p v',
  'Free x v,Seek x r v,Root k r',
  'Param r v,Inside r x,Free x v',
  'Shared v,Compare a b,Param a v,Param b v',

  // Comparaison de deux arbres par chemins homologues.
  'Align a b,Compare a b',
  'Align c d,Align a b,Edge a i c,Edge b i d',
  'Head a b,Align a b,Fun a f,Fun b f',
  'Head a b,Align a b,Bind a v,Bind b w',
  'Same a b,Align a b,Free a v,Free b v',
  'Same a b,Align a b,Bound a p,Bound b q,Align p q',
  'Same a b,Head a b,Leaf a',
  'ChildOK a b i,Head a b,Edge a i c,Edge b i d,Same c d',
  'Prefix a b i,ChildOK a b i,Start a i',
  'Prefix a b j,Prefix a b i,After a i j,ChildOK a b j',
  'Same a b,Prefix a b i,End a i',
  'Alpha,Compare a b,Same a b',
  // Le prédicat intermédiaire est identifié par la première racine.
  'Define a,Compare a b,Alpha,Fun a f,Conjunction f',
  'Argument a v,Define a,Param a v',
  'Call a a,Define a',
  'Call b a,Define a,Compare a b',

  // Substituer dans le premier arbre seulement, en partageant le second.
  'Image i i,Fun i f',
  'Image i i,Bind i v',
  'Image i i,Bound i p',
  'Image i i,Compare a b,Inside b i',
  'Image i i,Free i v,Replace w,Ne v w',
  'Image i b,Compare a b,Inside a i,Free i v,Replace v',
  'Result r,Compare a b,Image a r',
  'Live r,Result r',
  'Arc p k r,Live p,Edge p k i,Image i r',
  'Live r,Arc p k r',
  'Operator i f,Live i,Fun i f',
  'Binder i,Live i,Bind i v',
  'Reference i p,Live i,Bound i p',
  'External i v,Live i,Free i v'
]])

export function analyse(a,b,replace='x'){
  if(typeof replace!=='string')throw Error('nom')
  const {Fun,Var,Bind,Edge,Root}=positions(a,b)
  const Ne=different([replace,...Var.map(r=>r[1]),...Bind.map(r=>r[1])])
  return scope({Fun,Var,Bind,Edge,Root,Ne,...slots(Fun,Bind),Compare:[Root.map(r=>r[1])],
    Replace:[[replace]],Conjunction:[[JSON.stringify(['and',2])]]})
}
