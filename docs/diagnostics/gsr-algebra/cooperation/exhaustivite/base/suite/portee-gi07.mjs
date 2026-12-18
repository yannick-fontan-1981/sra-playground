import {analyse} from './portee-termes.mjs'
import {different,slots} from './termes.mjs'
import {program} from './strates.mjs'
import {take} from './machines-gi02.mjs'

// Un certificat négatif d'alpha-équivalence et les deux verdicts E8-05.
const compare=program([[
  'Kind i a,Fun i f,F a','Kind i a,Bind i v,B a',
  'Kind i a,Free i v,E a','Kind i a,Bound i p,L a',
  'Mismatch,Align i j,Kind i a,Kind j b,Other a b',
  'Mismatch,Align i j,Fun i f,Fun j g,OtherFun f g',
  'Mismatch,Align i j,Free i v,Free j w,Ne v w',
  'Mismatch,Align i j,Bound i p,Bound j q,Align p r,Diff q r',
  'Mismatch,Align i j,Bound i p,Bound j q,Align r q,Diff p r',
  'Common,Shared v',
  'Skip i,Fun i f','Skip i,Bind i v','Skip i,Bound i p',
  'Separate i j,Skip i,Node j','Separate i j,Node i,Skip j',
  'Separate i j,Free i v,Free j w,Ne v w',
  'Row i j,Separate i j,Right j','Row i j,Row i k,Next k j,Separate i j',
  'Clean i,Row i j,Last j',
  'All i,Left i,Clean i','All i,All h,Next h i,Clean i',
  'Disjoint,All i,Next i j,Right j'
]])
export function compareTerms(a,b){
  const p=analyse(a,b)
  const node=[...p('Fun'),...p('Bind'),...p('Var')].map(([i])=>i)
  const [[left,right]]=p('Compare')
  const proof=compare({...take(p,'Fun Bind Free Bound Ne Shared Align'),Node:node.map(i=>[i]),
    F:[[0]],B:[[1]],E:[[2]],L:[[3]],Other:different([0,1,2,3]),OtherFun:different(p('Fun').map(r=>r[1])),
    Diff:different(node),Next:node.slice(1).map((_,i)=>[i,i+1]),Left:[[left]],Right:[[right]],Last:[[node.length-1]]})
  return {p,proof}
}

const subst=program([[
  'Target x,Base x','Target y,Target x,Edge x i y',
  'Copy x,Range k x','Copy y,Copy x,Edge x i y',
  'Pass x z,Target x,Free x v,Zero z',
  'Pass x j,Pass x i,Entry i j w,Free x v,Ne v w',
  'Image x x,Pass x j,End j',
  'Image x x,Copy x','Image x x,Fun x f','Image x x,Bind x v','Image x x,Bound x b',
  'Image x r,Target x,Free x v,Entry i j v,Range j r',
  'Root y,Base x,Image x y',
  'Live x,Root x','Live y,Arc x i y',
  'Arc x i y,Live x,Edge x i t,Image t y',
  'Operator x f,Live x,Fun x f',
  // Identité fraîche dans une sorte numérique disjointe des noms libres.
  'Fresh x x,Live x,Bind x v',
  'Reference x b,Live x,Bound x b',
  'External x v,Live x,Free x v'
]])
export function substitute(term,entries){
  const keys=entries.map(([v])=>v)
  if(!keys.every(k=>typeof k==='string')||new Set(keys).size!==keys.length)throw Error('substitution ambiguë')
  const p=analyse(['forest',term,...entries.map(([,t])=>t)],'unit')
  const roots=p('Edge').filter(([x])=>x===0)
  return subst({...take(p,'Fun Bind Free Bound Edge'),Base:roots.filter(([,i])=>!i).map(([,,x])=>[x]),
    Range:roots.filter(([,i])=>i>0).map(([,i,x])=>[i,x]),Zero:[[0]],End:[[keys.length]],
    Entry:keys.map((v,i)=>[i,i+1,v]),Ne:different([...keys,...p('Var').map(r=>r[1])])})
}

// Une même induction sur l'arité vérifie le corps entier, puis chacun
// des renommages proposés par les variables rencontrées.
const lift=(test,extra,guard='Guard')=>[
  `${test} r s a b${extra},Head r s a b,Leaf a,${guard} r s${extra}`,
  `${test}Arg r s a b i${extra},Head r s a b,Edge a i x,Edge b i y,${test} r s x y${extra}`,
  `${test}Prefix r s a b i${extra},Start a i,${test}Arg r s a b i${extra}`,
  `${test}Prefix r s a b j${extra},${test}Prefix r s a b i${extra},After a i j,${test}Arg r s a b j${extra}`,
  `${test} r s a b${extra},${test}Prefix r s a b i${extra},End a i`
]
// Les gardes sans paramètre et avec paramètres ont des arités distinctes.
const concepts=program([[
  'Ancestor a b,Edge a i b','Ancestor a c,Ancestor a b,Edge b i c',
  'And a,Fun a f,Conjunction f',
  'Param r i v,And r,Ancestor r i,Free i v',
  'Param r i v,And r,Ancestor r i,Bound i p,Ancestor p r,Var i v',
  'Local r i p,And r,Bound i p,Ancestor r p',
  'Guard r s,And r,And s',
  'Pair r s r s,Guard r s',
  'Pair r s a b,Pair r s x y,Edge x i a,Edge y i b',
  'Head r s a b,Pair r s a b,Fun a f,Fun b f',
  'Head r s a b,Pair r s a b,Bind a v,Bind b w',
  'Linked r s a b,Pair r s a b,Local r a p,Local s b q,Pair r s p q',
  'Assoc r s a b v w,Pair r s a b,Param r a v,Param s b w',
  'Check r s v w,Assoc r s a b v w',
  'Test r s a b v w,Linked r s a b,Check r s v w',
  'Test r s a b v w,Assoc r s a b v w',
  'Test r s a b v w,Assoc r s a b x y,Check r s v w,Ne x v,Ne y w',
  ...lift('Test',' v w','Check'),
  'Agree r s a b,Linked r s a b',
  'Agree r s a b,Assoc r s a b v w,Test r s r s v w',
  ...lift('Agree',''),
  'Match r s,Agree r s r s',
  'Define r,Match r s,Diff r s',
  'Argument r v,Define r,Param r i v',
  'Call s r,Define r,Match r s',
  'Pass s r v w,Call s r,Check r s v w',
  'Body r i,Define r,Ancestor r i','Body r r,Define r'
]])
export function abstractions(laws){
  const p=analyse(laws.length?['forest',...laws]:'empty','unit')
  const input=take(p,'Fun Bind Var Edge Free Bound Ne Conjunction')
  return concepts({...input,...slots(input.Fun,input.Bind),Diff:different(input.Fun.map(r=>r[0]))})
}
