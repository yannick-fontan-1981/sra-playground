// B177. Occurrences libres B107, signature (nom unique, types des arguments, résultat).
import {positions,different} from './termes.mjs'
import {program} from './strates.mjs'
import {archive,archiveRules,names} from './archive.mjs'
import {take} from './machines-gi02.mjs'

function signature(rows){
  names(rows.map(([f])=>f))
  return {Decl:rows.map(([f,args,t])=>[f,args.length,t]),
    Wants:rows.flatMap(([f,args])=>args.map((t,j)=>[f,j,t]))}
}
const syntax=program([[
  'Typed x t,Var x v,Kind v t',
  'Read x z,Fun x f n,Decl f n t,Zero z',
  'Read x j,Read x i,Step x i j,Fun x f n,Edge x i a,Wants f i t,Typed a t',
  'Typed x t,Read x n,Fun x f n,Decl f n t',
  'Valid x,Typed x t','Constant x f t,Typed x t,Fun x f z,Zero z',
  'Atom i f n,Root i x,Fun x f n,Typed x t,Truth t',
  'Part x x,Node x','Part x b,Part x a,Edge a j b',
  'Same x y,Var x v,Var y v,Valid x',
  'Ident x y z,Fun x f n,Fun y f n,Valid x,Valid y,Zero z',
  'Ident x y j,Ident x y i,Step x i j,Edge x i a,Edge y i b,Same a b',
  'Same x y,Ident x y n,Fun x f n',
  'Eq x y,Same x y',
  'Eq x y,Given i j,Root i x,Root j y,Typed x t,Typed y t',
  'Eq y x,Eq x y','Eq x z,Eq x y,Eq y z',
  'Cong x y z,Fun x f n,Fun y f n,Valid x,Valid y,Zero z,!Opaque f',
  'Cong x y j,Cong x y i,Step x i j,Edge x i a,Edge y i b,Eq a b',
  'Eq x y,Cong x y n,Fun x f n',
  'Equal i j,Root i x,Root j y,Eq x y',
  'Accepted i j,Given i j,Root i x,Root j y,Typed x t,Typed y t'
],[
  'Invalid i,Root i x,!Valid x','Rejected i j,Given i j,!Accepted i j'
]])
export function terms({trees,signature:decl,variables=[],opaque=[],equal=[],truth='bool'}){
  const {Node,Root,Fun,Edge,Var,Bind}=positions(...trees)
  if(Bind.length)throw Error('termes libres requis')
  names(variables.map(([v])=>v))
  return syntax({...signature(decl),Node,Root,Fun:Fun.map(([x,l])=>[x,...JSON.parse(l)]),
    Edge,Var,Kind:variables,Truth:[[truth]],Opaque:names(opaque),Given:equal,
    Step:Edge.map(([x,i])=>[x,i,i+1]),Zero:[[0]]})
}

// Une archive contient des termes racines, un par occurrence. Les migrations
// portent sur les constructeurs et prédicats, les variables gardent leur portée.
const record=program([[
  ...archiveRules,
  'Object e x,Visible e,Index e i,Root i x,Typed x t',
  'Assert e x,Object e x,Fact e,Index e i,Atom i f n',
  'Cited e x,Object e x,Quote e',
  'Mentions e i,Cited e x,Index a i,Object a y,Same x y',
  'Follow e a,Visible a,Ref a e,Object e x,Before t u,OriginOf e v s t,OriginOf a w s u',
  'Hit i j,Mentions e i,Order e k j',
  'Count i z z,Index a i,Object a x,Zero z',
  'Source f,Decl f n t','Target g,New g n t',
  'Mapped f,Map f g','Covered g,Map f g',
  'Member e y,Object e x,Part x y'
],[
  'Fail,Map f g,!Source f','Fail,Map f g,!Target g',
  'Fail,Source f,!Mapped f','Fail,Target g,!Covered g',
  'Fail,Map f g,Map f h,Diff g h','Fail,Map f g,Map h g,Diff f h',
  'Fail,Map f g,Decl f n t,!New g n t',
  'Fail,Map f g,Wants f i t,!Needs g i t',
  'Fail,Visible e,Index e i,Invalid i'
],[
  'Move e v w x g,Member e x,Fun x f n,Map f g,Head v,To w,!Fail',
  'Back e w v x f,Move e v w x g,Map f g',
  'Keep e x i y,Member e x,Edge x i y,!Fail',
  'KeepVar e x a,Member e x,Var x a,!Fail',
  'Skip i j,Root i x,Order e k j,!Hit i j',
  'Sum i k c,Count i k c',
  'Sum i j c,Sum i k c,Order e k j,Skip i j',
  'Sum i j d,Sum i k c,Order e k j,Hit i j,Order a c d',
  'Total i c,Sum i n c,Last n'
]])

export function records(spec,{to,decl,map}){
  const {facts}=archive(spec),events=spec.events
  const t=terms({...spec,trees:events.map(e=>e.term)})
  const {Decl:New,Wants:Needs}=signature(decl)
  const keys=[...spec.signature,...decl,...map].map(([f])=>f).concat(map.map(([,g])=>g))
  return record({...facts,...take(t,'Root Typed Atom Invalid Same Decl Wants Part Fun Edge Var'),
    New,Needs,Diff:different(keys),Map:map,To:[[to]],Zero:[[0]],Last:[[events.length]],
    Index:events.map(({id},i)=>[id,i]),Order:events.map(({id},i)=>[id,i,i+1]),
    Ref:events.flatMap(({id,refs=[]})=>refs.map(e=>[id,e])),
    Fact:events.filter(e=>!e.quote).map(e=>[e.id]),Quote:events.filter(e=>e.quote).map(e=>[e.id])})
}
