// B237. E14-07. Une majorité est un masque comportant plus de présences que d'absences.
import {subsets,pick} from './retraits-plans.mjs'
import {scale,arithmetic} from './echelle-ga06.mjs'
import {names} from './archive.mjs'
import {program} from './strates.mjs'
import {interrupted} from './logique-gi01.mjs'

const voters=program([[
  pick,...arithmetic,
  'Count h z z z,Case h,Zero z',
  'Count h j u b,Count h i a b,Inc i j,Digit h j v,One v,Inc a u',
  'Count h j a u,Count h i a b,Inc i j,Digit h j v,Off v,Inc b u',
  'Major h,Count h n a b,End n,Less b a',
  'Member h x,Major h,In h x'
]])
function major(group,budget){
  if(!names(group).length)throw Error('configuration vide')
  const m=subsets(group,budget)
  if(!m)return null
  return voters({...m,...scale(group.length),Off:[['0']],End:[[group.length]]})
}
const change=program([[
  'Common i j x,OldIn i x,NewIn j x',
  'Overlap i j,Common i j x','Joint i j,Old i,New j',
  'Unfenced i,OldIn i x,!Fence x',
  'Later a,Before a b','Before a b,Next a b','Before a c,Before a b,Next b c',
  'Lost a i,OldIn i x,Commit a,!Stored x a'
],[
  'Disjoint i j,Joint i j,!Overlap i j',
  'Frozen i,Old i,!Unfenced i',
  'Latest a,Commit a,!Later a',
  'Durable a i,Commit a,Old i,!Lost a i',
  'Recorded a,Durable a i'
],[
  'NoRecord a,Commit a,!Recorded a',
  'Stale j x,NewIn j x,Latest a,!Installed x a',
  'Missing j,Stale j x','BadLog,NoRecord a',
  'UnsafeDirect,Disjoint i j'
],[
  'Switch i j a,Joint i j,Frozen i,Latest a,!Missing j,!BadLog',
  'DirectIntersection,Old i,New j,!UnsafeDirect'
]])
// Un identifiant de commit désigne tout son préfixe. Le journal s'arrête à la barrière.
export function reconfigure({old,next,commits,fenced,installed},budget=4096){
  const a=major(old,budget),b=major(next,budget)
  if(!a||!b)return interrupted
  const Commit=names(commits.map(x=>x.id)),Fence=names(fenced),Stored=[]
  if(!Commit.length||fenced.some(x=>!old.includes(x)))throw Error('barrière')
  for(const {id,acks} of commits)for(const [x] of names(acks)){
    if(!old.includes(x))throw Error('ancien membre')
    Stored.push([x,id])
  }
  names(installed.map(([x])=>x))
  for(const [x,id] of installed)if(!next.includes(x)||!commits.some(c=>c.id===id))throw Error('installation')
  const proof=change({Old:a('Major'),OldIn:a('Member'),New:b('Major'),NewIn:b('Member'),
    Commit,Stored,Fence,Installed:installed,Next:commits.slice(1).map(({id},i)=>[commits[i].id,id])})
  return {status:'complete',a,b,proof}
}

// E14-11. Une ligne manquante empêche la certification, même sans contre-exemple.
const laws=program([[
  'Id x x,State x','Defined x y,Merge x y z',
],[
  'Missing x y,State x,State y,!Defined x y',
  'Asym x y,Merge x y a,Merge y x b,!Id a b',
  'Repeat x,Merge x x y,!Id x y',
  'Assoc x y z a b,Merge x y l,Merge l z a,Merge y z r,Merge x r b,!Id a b',
  'Decrease x y,Update x y,!Merge x y y',
  'Pending v i,Replica v,Event i x,!Received v i',
  'Fold z x,First z x','Fold j y,Fold i x,Step i j b,Merge x b y',
  'Value x,Fold n x,End n',
  'Broken,Missing x y','Broken,Asym x y','Broken,Repeat x','Broken,Assoc x y z a b',
  'Loss,Decrease x y','Late,Pending v i'
],[
  'Semilattice,Ready,!Broken',
  'Conditional,Ready,!Broken,!Loss',
  'Converged x,Value x,!Broken,!Loss,!Late'
]])
export function replicas({states,merge,updates=[],replicas=[],events=[],received=[]}){
  const State=names(states),Replica=names(replicas),Event=events.map((x,i)=>[i,x])
  const seen=new Set()
  for(const [x,y,z] of merge){
    const key=JSON.stringify([x,y])
    if(seen.has(key)||![x,y,z].every(v=>states.includes(v)))throw Error('fusion')
    seen.add(key)
  }
  if(!states.length||updates.flat().concat(events).some(x=>!states.includes(x)))throw Error('état')
  if(events.length&&!replicas.length)throw Error('répliques')
  for(const [x,i] of received)if(!replicas.includes(x)||!Number.isSafeInteger(i)||i<0||i>=events.length)throw Error('livraison')
  return laws({State,Merge:merge,Update:updates,Replica,Event,Received:received,Ready:[[]],
    First:Event.slice(0,1),Step:events.slice(1).map((x,i)=>[i,i+1,x]),End:events.length?[[events.length-1]]:[]})
}
