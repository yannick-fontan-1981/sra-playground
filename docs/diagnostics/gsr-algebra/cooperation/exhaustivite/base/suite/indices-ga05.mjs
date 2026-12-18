// B192. Titres de légende et objets sont dans des positions typées distinctes.
import {program} from './strates.mjs'
import {different} from './termes.mjs'
import {names} from './archive.mjs'
import {tuples} from './motifs-gi06.mjs'
import {interrupted} from './logique-gi01.mjs'

const links=program([[
  'Pick h s v,Digit h i v,Slot i s',
  'Seen e s v b,Sample e d s v b,Domain d',
],[
  'Clash h,Pick h s v,Pick h t v,Diff s t,Inject',
  'Invalid h,Pick h s v,!Target v',
  'Invalid h,Row h,Seen e s v b,One b,!Pick h s v',
  'Invalid h,Seen e s v b,Zero b,Pick h s v'
],[
  'Valid h,Row h,!Invalid h,!Clash h',
  'Possible s v,Valid h,Pick h s v',
  'Other s v,Valid h,Slot i s,Target v,!Pick h s v',
  'Exists,Valid h'
],[
  'Forced s v,Possible s v,!Other s v',
  'Ambiguous s v,Possible s v,Other s v',
  'Refuted s v,Other s v,!Possible s v',
  'Inconsistent,Domain d,!Exists'
]])
export function legend({tables},{domain,signs,objects,injective=false},budget=4096){
  const Target=names(objects)
  names(signs)
  const {Sample}=tables('Sample')
  for(const [,d,s,v,b] of Sample)if(d===domain&&(!signs.includes(s)||!objects.includes(v)||![0,1].includes(b)))
    throw Error('lien hors domaine')
  const t=tuples(objects.length?objects:['empty'],signs.length,budget)
  if(!t)return interrupted
  return {status:'complete',proof:links({...t,Target,Sample,Domain:[[domain]],One:[[1]],Zero:[[0]],
    Inject:injective?[[]]:[],Slot:signs.map((s,i)=>[i+1,s]),Diff:different(signs)})}
}

const contrast=program([[
  'Joint a b x k u v,Pair a b,Fact a x k u,Fact b x k v',
  'Conflict a b x k u v,Joint a b x k u v,!Fact b x k u',
  'Agreement a b x k u,Joint a b x k u u',
  'Compared a b,Joint a b x k u v',
  'Issue a b,Conflict a b x k u v'
],[
  'Compatible a b,Compared a b,!Issue a b',
  'Unknown a b,Pair a b,!Compared a b'
]])
export const compare=({tables},left,right)=>contrast({...tables('Fact'),Pair:[[left,right]]})

// Une ligne par rapport. Le contexte fixe les autres causes et les commandes.
const role=program([[
  'Unit e x,Trial e x c a v u w',
  'Setting e a,Trial e x c a v u w',
  'Look e v,Trial e x c a v u w',
  'UI e u,Trial e x c a v u w',
  'World e w,Trial e x c a v u w'
],[
  'Pair x e f,Trial e x c a v u w,Trial f x c b r i z,!Setting f a,!Look f v',
  'Active x e f,Pair x e f,World e w,!World f w',
  'Interface x e f,Pair x e f,World e w,World f w,UI e u,!UI f u',
  'Decor x e f,Pair x e f,World e w,World f w,UI e u,UI f u',
  'A x,Active x e f','I x,Interface x e f','D x,Decor x e f'
],[
  'OnlyActive x,A x,!I x,!D x',
  'OnlyInterface x,I x,!A x,!D x',
  'OnlyDecor x,D x,!I x,!A x',
  'Mixed x,A x,I x','Mixed x,A x,D x','Mixed x,I x,D x',
  'Unknown x,Unit e x,!A x,!I x,!D x'
]])
export function roles({tables}){
  const {Trial}=tables('Trial')
  names(Trial.map(([e])=>e))
  return role({Trial})
}
