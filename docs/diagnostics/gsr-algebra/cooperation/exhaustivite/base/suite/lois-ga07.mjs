// B198. Comparaison exacte par populations équipondérées. Les répétitions
// de contextes ou de strates encodent les masses rationnelles.
import {program} from './strates.mjs'
import {take} from './machines-gi02.mjs'
import {names} from './archive.mjs'
import {assign} from './contraintes-gi04.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {interrupted} from './logique-gi01.mjs'

const distributions=program([[
  'Diff a u b w,Zero z,Observed x,Value a u z x v,Model b,Context w,!Value b w z x v',
  'Vector a u,Model a,Context u',
  'Atom q v,Scenario q,Target x,Value a u q x v',
  'Hit a q v u,Target x,Value a u q x v',
  'O a u b z z,Vector a u,Model b,Zero z',
  'T a q v z z,Model a,Atom q v,Zero z',
],[
  'Prefix a u b i c,O a u b i c',
  'Prefix a u b j c,Prefix a u b i c,Slot i j w,Diff a u b w',
  'Prefix a u b j d,Prefix a u b i c,Slot i j w,!Diff a u b w,Inc c d',
  'Count a u b c,Prefix a u b n c,Size n',
  'Sum a q v i c,T a q v i c',
  'Sum a q v j c,Sum a q v i c,Slot i j u,!Hit a q v u',
  'Sum a q v j d,Sum a q v i c,Slot i j u,Hit a q v u,Inc c d',
  'Mass a q v c n,Sum a q v n c,Size n'
],[
  'Separate a b,Count m u a c,Model b,!Count m u b c',
  'EffectGap a b q v,Mass a q v c n,Model b,!Mass b q v c n'
],[
  'Equivalent a b,Model a,Model b,!Separate a b',
  'Counter a b q v,Equivalent a b,EffectGap a b q v',
  'Unidentified a q,Counter a b q v'
],[
  'Identified a q,Model a,Scenario q,!Unidentified a q'
]])
export function identify(actual,{observed,target}){
  const input=take(actual,'Model Context Zero Value Scenario')
  const vars=actual('Variable').map(([x])=>x)
  if(!vars.includes(target)||observed.some(x=>!vars.includes(x)))throw Error('projection')
  const n=input.Context.length
  return distributions({...input,Observed:names(observed),Target:[[target]],Size:[[n]],Inc:ticks(n),
    Slot:input.Context.map(([u],i)=>[i,i+1,u])})
}

const commute=program([[
  'Image m q u c d,Zero z,Class x,Value m u z x c,Value m u q x d',
  'ValueClass m q u d,Image m q u c d'
],[
  'Counter m q u v,Image m q u c d,Image m q v c e,!ValueClass m q v d',
  'Broken m q,Counter m q u v'
],[
  'Compatible m q,Model m,Scenario q,!Broken m q',
  'Macro m q c d,Compatible m q,Image m q u c d'
]])
export function abstraction(actual,variable){
  if(!actual('Variable').some(([x])=>x===variable))throw Error('classe absente')
  return commute({...take(actual,'Model Scenario Zero Value'),Class:[[variable]]})
}

const extend=program([[
  'Support s,Source s v',
  'Bad h,Solution h,Source s v,!Value h s v',
  'Bad h,Solution h,Target s v,!Value h s v',
  'Positive s,Slot i j s'
],[
  'Law h,Solution h,!Bad h',
  'Exists,Law h',
  'Outside s,Positive s,!Support s',
  'Count h z z,Law h,Zero z',
  'Count h j d,Count h i c,Slot i j s,Value h s v,One v,Inc c d',
  'Count h j c,Count h i c,Slot i j s,Value h s v,Off v',
  'Total h c n,Count h n c,Size n',
  'Counter s h k,Outside s,Law h,Law k,Value h s v,!Value k s v',
  'Ambiguous s,Counter s h k'
],[
  'GlobalGap h k,Total h c n,Law k,!Total k c n',
  'VariableRate,GlobalGap h k',
  'Fixed s v,Outside s,Law h,Value h s v,!Ambiguous s',
  'Inconsistent,Zero z,!Exists'
],[
  'Identified c n,Total h c n,!VariableRate'
]])
export function transport({strata,source,target=[],units,constraints=[]},budget=4096){
  names(strata)
  if(!units.length||units.some(s=>!strata.includes(s)))throw Error('population cible')
  for(const [s,v] of [...source,...target])if(!strata.includes(s)||!['0','1'].includes(v))throw Error('effet')
  const t=assign(strata,['0','1'],constraints,false,budget)
  if(!t.proof)return interrupted
  return {status:'complete',proof:extend({...take(t.proof,'Solution Value'),Source:source,Target:target,
    Zero:[[0]],One:[['1']],Off:[['0']],Inc:ticks(units.length),Size:[[units.length]],
    Slot:units.map((s,i)=>[i,i+1,s])})}
}
