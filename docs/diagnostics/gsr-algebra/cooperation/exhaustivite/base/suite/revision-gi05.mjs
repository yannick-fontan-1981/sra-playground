import {program} from './strates.mjs'
import {training} from './sources-gi05.mjs'
import {derive} from './preuves-gi05.mjs'
import {audit} from './audit-gi03.mjs'

const review=program([[
  'Candidate h s x q a,Option h x q a u,OriginOf h v s t',
  'At h t,OriginOf h v s t',
  'By t t,Past t','By t u,Before t u,Past u',
  'Ready h i t,At h t,At i u,By u t',
  'Ready h i t,At h u,At i t,By u t',
  'Returned h i k b,Candidate h s x q a,Here i s,Result i x q k b t,Option h x q a u,Before u t',
  'Said h k,Expect h k v',
  'Agree h i k,Returned h i k b,Expect h k b',
  'Diff h i k,Returned h i k b,Expect h k v,!Expect h k b',
  'Contradiction h t,Diff h i k,Ready h i t',
  'Refuted h,Contradiction h t',
  'Preceded h t,Contradiction h u,Before u t',
  'Stuck h t,Chosen h,Candidate h s x q a,Here i s,Block i h x q v,Option h x q a u,Before u v,Ready h i t'
],[
  'Abstain h i k,Returned h i k b,!Said h k',
  'Survives h s x q a,Candidate h s x q a,!Refuted h',
  'First h t,Contradiction h t,!Preceded h t',
  'Review h t,Chosen h,First h t',
  'Review h t,Stuck h t',
  'Earlier h t,Review h u,Before u t'
],[
  'Trigger h t,Review h t,!Earlier h t',
  'Open h j a,Trigger h t,Candidate h s x q f,Survives j s x q a,!Same h j',
  'HasOption h,Open h j a'
],[
  'Exhausted h,Trigger h t,!HasOption h'
]])
// Les hypothèses sont locales aux branches. Aucune ne vient des données de fond.
export function reconsider(view,policy,theory){
  const {p,tables}=view
  const log=tables('Option Expect Chosen Result Block')
  const options=new Set()
  for(const [h] of log.Option){
    if(options.has(h))throw Error('hypothèse ambiguë')
    options.add(h)
  }
  const slots=new Set()
  for(const [h,k] of log.Expect){
    const slot=JSON.stringify([h,k])
    if(slots.has(slot))throw Error('prédiction ambiguë')
    slots.add(slot)
  }
  const proof=review({...log,Same:p('Same'),Before:p('Before'),Here:p('Here'),
    OriginOf:p('OriginOf'),Past:p('Past')})
  // Une hypothèse retenue peut avoir produit des résumés. N'en hériter
  // dans aucune autre branche, même lorsque le blocage seul a motivé la revue.
  const withdraw=[...new Set([...(policy?.withdraw??[]),...options])]
  const corpus=training(view,{...policy,withdraw})
  const branches=proof('Open').map(([h,j,a])=>({from:h,to:j,proof:derive(theory,corpus,[a])}))
  return {proof,branches}
}

const version=program([[
  'Different i j,Run i x e s b,Run j x e s b,Method i m v,!Method j m v',
  'CurrentAdvice a,Advice a i m v r d,Engine i n,Current n',
  'Target a i m v r d,Advice a i m v r d,Engine i u,Current n,!Current u,Method i m v',
  'Candidate a i j k r d,Target a i m v r d,Run i x e s b,Run j x e s b,Remove j k m v,Current n,Engine j n,Engine k n'
],[
  'Test a j k r d t c,Candidate a i j k r d,Gain j k r t c,!Different i j,!Different j i',
  'Seen a,Test a j k r d t c',
  'Match a,Test a j k r d d c',
  'Tie a,Test a j k r d t c,Zero t',
  'Opposite a,Test a j k r d t c,!Zero t,!Identity d t',
  'Mixed a,Match a,Tie a','Mixed a,Match a,Opposite a','Mixed a,Tie a,Opposite a'
],[
  'Confirmed a,Match a,!Mixed a',
  'Reversed a,Opposite a,!Mixed a',
  'Neutral a,Tie a,!Mixed a',
  'Unknown a,Advice a i m v r d,!Seen a,!CurrentAdvice a'
]])
export function recheck(view,scale,current){
  const data=view.tables('Run Method Engine Advice')
  const ids=new Set()
  for(const [i] of data.Engine){
    if(ids.has(i))throw Error('moteur ambigu')
    ids.add(i)
  }
  for(const [,,,,r,d] of data.Advice)
    if(!['levels','commands'].includes(r)||![1,-1].includes(d))throw Error('conseil invalide')
  const p=audit(view,scale)
  return version({...data,Remove:p('Remove'),Gain:p('Gain'),Current:[[current]],
    Zero:[[0]],Identity:[[-1,-1],[1,1]]})
}

// E14-14. Les opérations d'une version atomique partagent le même passé strict.
const merge=program([[
  'Prior a b,Parent b a','Prior a c,Prior a b,Parent c b',
  'SameKey i j,Add i x,Erase j x,OriginOf i v s t,OriginOf j w s u',
  'Saw j i,SameKey i j,OriginOf i v s t,OriginOf j w s u,Prior v w',
  'Later i j,SameKey i j,OriginOf i v s t,OriginOf j w s u,Prior w v',
  'Removed i,Saw j i'
],[
  'Concurrent i j,SameKey i j,!Saw j i,!Later i j',
  'Contested i,Concurrent i j',
  'ObservedRemove i s x,Add i x,Here i s,!Removed i'
],[
  'RemoveWins i s x,ObservedRemove i s x,!Contested i'
]])
export function reconcile({p,tables}){
  return merge({...tables('Add Erase'),Here:p('Here'),OriginOf:p('OriginOf'),Parent:p('Parent')})
}
