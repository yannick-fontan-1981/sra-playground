import {program} from './strates.mjs'

// Registres complets hors ligne. Chaque méthode a au plus une version par bras.
// Les deux métriques sont orientées pour que le signe + favorise sa présence.
const auditRules=program([[
  'Pair i j,Run i s e g b,Run j s e g b,!Same i j',
  'Diff i j m v,Pair i j,Method i m v,!Method j m v',
  'More i j,Diff i j m v',
  'Id m m,Method i m v',
  'Metric i c n,Score i n l,Axes c a',
  'Metric i a l,Score i n l,Axes c a',
  'At i t,Log i t o a p',
  'Common i j t,Pair i j,Log i t o a p,Log j t o b q',
  'Match i j t,Pair i j,Log i t o a p,Log j t u a p',
  'Earlier t u,Next t u','Earlier t v,Earlier t u,Next u v',
  'Logs i j,Pair i j,Logged i,Logged j',
  'Prefix i j t,Logs i j,At i t','Prefix i j t,Logs i j,At j t',
  'Plus x z x,Number x,Zero z',
  'Plus x b y,Plus x a u,Succ a b,Succ u y'
],[
  'Multiple i j,Diff i j m v,Diff i j n w,!Id m n',
  'Equal i j,Pair i j,!More i j,!More j i',
  'ObsDiff i j t,Prefix i j t,!Common i j t',
  'ActDiff i j t,Prefix i j t,!Match i j t',
  'Prior i j u,ActDiff i j t,Earlier t u',
  'Changed i j t,ObsDiff i j t','Changed i j u,ObsDiff i j t,Earlier t u',
  'InputDiff i j u,Pair i j,Taped i,Taped j,Tape i u v,!Tape j u v',
  'InputDiff i j u,Pair i j,Taped i,Taped j,Tape j u v,!Tape i u v'
],[
  'Remove i j m v,Diff i j m v,!Multiple i j,!More j i',
  'Square i j k h m n,Remove i j m v,Remove i k n w,Remove j h n w,Remove k h m v,!Id m n',
  'Single i j r x y,Remove i j m v,Metric i r x,Metric j r y',
  'Cross i j k h r a b,Square i j k h m n,Metric i r x,Metric j r y,Metric k r z,Metric h r w,Plus x w a,Plus y z b',
  'Pass i j t,Reference i,Prefix i j t,Match i j t,!Prior i j t',
  'First i j t,Reference i,ActDiff i j t,!Prior i j t',
  'Fail i j t,Reference i,ActDiff i j t',
  'Fail i j t,Reference i,Prefix i j t,Prior i j t',
  'Future i j t,InputDiff i j u,Earlier t u',
  'Altered i j t,InputDiff i j t','Altered i j t,InputDiff i j u,Earlier u t'
],[
  'Probe i j t,Equal i j,Common i j t,Future i j t,!Changed i j t,!Altered i j t,!Prior i j t',
  'Leak i j t,Probe i j t,ActDiff i j t',
  'Agrees i j t,Probe i j t,Match i j t',
  'Tested i t,Probe i j t',
  'WantDiff r x y,Single i j r x y','WantDiff r x y,Cross i j k h r x y',
  'Delta a x y s d,WantDiff a x y,Axes c a,Plus y d x,Positive s,Nonzero d',
  'Delta a x y s d,WantDiff a x y,Axes c a,Plus x d y,Negative s,Nonzero d',
  'Delta c x y s d,WantDiff c x y,Axes c a,Plus x d y,Positive s,Nonzero d',
  'Delta c x y s d,WantDiff c x y,Axes c a,Plus y d x,Negative s,Nonzero d',
  'Delta r x x z z,WantDiff r x x,Zero z',
  'Gain i j r s d,Single i j r x y,Delta r x y s d',
  'Interaction i j k h r s d,Cross i j k h r x y,Delta r x y s d',
  'Evidence m v r s,Remove i j m v,Gain i j r s d',
  'Conflict m v r,Evidence m v r x,Evidence m v r y,Positive x,Negative y',
  'Paired i,Gain i j r s d','Paired j,Gain i j r s d'
],[
  'Untested i t,At i t,!Tested i t',
  'Unpaired i,Run i s e g b,!Paired i'
]])
export function audit({p,tables,requireTogether,visible},scale){
  requireTogether('Run','Method')
  for(const {tables:t={}} of visible){
    if(!('Run' in t))continue
    if(t.Run.length!==1||new Set(t.Method.map(([m])=>m)).size!==t.Method.length||
       (t.Score&&t.Score.length!==1))throw Error('essai ambigu')
    for(const key of ['Tape','Log'])if(t[key]&&new Set(t[key].map(([x])=>x)).size!==t[key].length)
      throw Error('instant ambigu')
  }
  // Chaîne de nombres explicitement déployée jusqu'au double de la borne.
  if(!scale.length||!Array.from(scale).every((x,i)=>x===i))throw Error('échelle invalide')
  const data=tables('Run Method Score Log Reference Tape')
  const times=new Set([p('Cut')[0][0],...p('Next').flat()])
  if([...data.Log,...data.Tape].some(([,t])=>!times.has(t)))throw Error('instant hors horloge')
  if(data.Score.some(([,x,y])=>![x,y].every(n=>Number.isSafeInteger(n)&&n>=0&&2*n<scale.length)))
    throw Error('échelle trop courte')
  const NumberRows=scale.map(x=>[x])
  const present=k=>visible.filter(e=>Array.isArray(e.tables?.[k])).map(e=>[e.id])
  return auditRules({...data,Logged:present('Log'),Taped:present('Tape'),Next:p('Next'),Same:p('Same'),Zero:[[0]],Axes:[['commands','levels']],
    Positive:[[1]],Negative:[[-1]],Number:NumberRows,Nonzero:NumberRows.slice(1),
    Succ:scale.slice(1).map((x,i)=>[i,x])})
}
