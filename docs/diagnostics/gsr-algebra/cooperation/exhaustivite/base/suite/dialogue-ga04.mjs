import {program} from './strates.mjs'
import {name,names} from './archive.mjs'
import {pastRules,timeline} from './prefixe.mjs'

// Les révisions sont strictement ordonnées. Une question suit les événements
// à sa date. Les besoins d'une phrase ne sont satisfaits que par le passé strict.
const resolve=program([[...pastRules,
  'Earlier a b,Next a b','Earlier a c,Earlier a b,Next b c',
  'Inside s s,Frame s k t,Past t',
  'Inside s r,Inside s p,Parent p r',
  'Accessible x t,Here h,Inside h s,Mention s t x,Past t',
  'Actual x,Root s,Mention s t x,Past t',
  'Imagined x s,Mention s t x,Past t,Inside s p,Frame p k i,Intention k',
  'Asserted f,Root s,Fact s t f,Past t',
  'Denied f,Parent s p,Root p,Frame s k i,Negative k,Fact s t f,Past t',
  'Before s t f,Fact s i f,Earlier i t',
  'Self x x,Entity x','Same v v,Trait x a v',
  'Fails x,Entity x,Want a v,!Trait x a v'
],[
  'Demand s t f,Need s t f,Past t',
  'Demand p t f,Demand s t f,Parent s p,!Before s t f',
  'Visible x t,Accessible x t,!Fails x',
  'Exists,Visible x t',
  'Older t,Visible x t,Visible y u,Earlier t u',
  'Projected t f,Demand s t f,Root s,!Before s t f',
  'Satisfied s t f,Demand s t f,Before s t f'
],[
  'Candidate x,Visible x t,!Previous',
  'Candidate x,Visible x t,Previous,!Older t',
  'Provisional x,Prototype x,Repair,!Fails x,!Exists',
  'Candidate x,Provisional x',
  'Found,Candidate x',
  'Pair x y,Candidate x,Candidate y,!Self x y',
  'Ambiguous,Pair x y',
  'Distinguish x y a,Pair x y,Trait x a v,Trait y a w,!Same v w',
  'Ask a,Distinguish x y a',
  'Useful,Ask a'
],[
  'FailsPair a,Ask a,Pair x y,!Distinguish x y a'
],[
  'Identifies a,Ask a,!FailsPair a',
  'Refer x,Candidate x,!Ambiguous,!Provisional x',
  'Accommodate x,Provisional x,!Ambiguous',
  'Indistinct,Ambiguous,!Useful',
  'Conflict,Repair,!Found',
  'Unresolved,!Repair,!Found'
]])
export function dialogue({ticks,asOf,frames,here,entities,traits,mentions,
  facts=[],needs=[],prototypes=[],want=[],previous=false,repair=false,closed}){
  const {times,Next,Cut}=timeline(ticks,asOf)
  if(closed!==true||!frames.length||!times.has(asOf))throw Error('contexte incomplet')
  const opened=new Map(),Frame=[],Parent=[]
  for(const [s,parent,kind,t] of frames){
    if(!name(s)||opened.has(s)||!times.has(t))throw Error('portée invalide')
    if(!opened.size){
      if(parent!==null||kind!=='real')throw Error('racine requise')
    }else{
      if(!opened.has(parent)||opened.get(parent)>t||
        !['negative','intention','conditional','local'].includes(kind))throw Error('parent invalide')
      Parent.push([s,parent])
    }
    opened.set(s,t)
    Frame.push([s,kind,t])
  }
  if(!opened.has(here)||opened.get(here)>asOf)throw Error('portée inaccessible')
  const Entity=names(entities),Prototype=names(prototypes),keys=new Set()
  if(!prototypes.every(x=>entities.includes(x)))throw Error('prototype inconnu')
  for(const row of traits){
    const [x,a,v]=row,key=JSON.stringify([x,a])
    if(row.length!==3||!entities.includes(x)||!name(a)||!name(v)||keys.has(key))throw Error('trait invalide')
    keys.add(key)
  }
  const valid=([s,t,x,...extra])=>!extra.length&&opened.has(s)&&times.has(t)&&t>=opened.get(s)&&name(x)
  if(!mentions.every(r=>valid(r)&&entities.includes(r[2])&&!prototypes.includes(r[2]))||
    !facts.every(valid)||!needs.every(valid)||!want.every(r=>r.length===2&&r.every(name)))throw Error('acte invalide')
  return resolve({Next,Cut,Frame,Parent,Here:[[here]],Root:[[frames[0][0]]],Entity,Prototype,
    Trait:traits,Mention:mentions,Fact:facts,Need:needs,Want:want,Previous:previous?[[]]:[],
    Repair:repair?[[]]:[],Intention:[['intention']],Negative:[['negative']]})
}
