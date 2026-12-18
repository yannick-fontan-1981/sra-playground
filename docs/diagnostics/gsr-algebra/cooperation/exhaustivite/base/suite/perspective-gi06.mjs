import {program} from './strates.mjs'
import {model,take} from './machines-gi02.mjs'
import {tuples} from './motifs-gi06.mjs'

const beliefs=program([[
  'In b x,Digit b i v,One v,Pos i x',
  'Out b x,Digit b i v,Zero v,Pos i x',
  'Color b o,In b x,Signal x o',
  'Same o o,Signal x o',
  'Enabled x a,Edge x a y',
  'Start x,Initial x,Signal x o,First o',
  'Unsafe b,In b x,!Safe x',
  'Outside b,In b x,!Goal x',
  'Possible b c,In b x,Class x c',
  'Ident c c,Class x c'
],[
  'Mixed b,Color b o,Color b v,!Same o v',
  'Varied b,Possible b c,Possible b d,!Ident c d',
  'Wrong b,Start x,Out b x','Wrong b,In b x,!Start x',
  'Disabled b a,In b x,Action a,!Enabled x a',
  'Risk b a,In b x,Edge x a y,!Safe y'
],[
  'Belief b o,Color b o,!Mixed b,!Unsafe b',
  'Root b,Belief b o,!Wrong b',
  'Target b,Belief b o,!Outside b',
  'Separated b c,Belief b o,Possible b c,!Varied b',
  'Move b a,Belief b o,Action a,!Disabled b a,!Risk b a',
  'Forecast b a s y,Move b a,In b x,Edge x a y,Signal y s',
  'Outcome b a s,Forecast b a s y',
  'TooSmall b a d,Forecast b a s y,Belief d s,Out d y'
],[
  'TooLarge b a d,Outcome b a s,Belief d s,In d y,!Forecast b a s y'
],[
  'Next b a s d,Outcome b a s,Belief d s,!TooSmall b a d,!TooLarge b a d',
  'Past t b,Root b,Begin t',
  'Past u d,Past t b,Observed t u a s,Next b a s d',
  'Current b,Past t b,End t',
  'State x,Current b,In b x',
  'Received,Current b'
],[
  'Inconsistent,End t,!Received'
]])

// Le temps du journal est distinct de sa révision de réception.
// Une même observation peut être communiquée à plusieurs agents.
const witness=program([[
  'Event t a s,VisibleTo i k,Agent k,Observation i t a s,Past t',
  'When t,Event t a s','When z,Zero z',
  'Later t,When t,Before t u,When u',
  'Gap t u,When t,Before t v,When v,Before v u,When u'
],[
  'Observed t u a s,When t,Event u a s,Before t u,!Gap t u',
  'End t,When t,!Later t'
]])
export function journal({p,tables},agent){
  const w=witness({...tables('VisibleTo Observation'),Agent:[[agent]],Zero:[[0]],...take(p,'Before Past')})
  const events=w('Event')
  if(new Set(events.map(([t])=>t)).size!==events.length||events.some(([t])=>t===0))
    throw Error('journal subjectif ambigu')
  return take(w,'Observed End')
}

// Un état par monde. Les états d'une même famille explicative gardent leur
// étiquette le long des transitions, y compris si la loi interne change.
export function perspective(spec,budget){
  const p=model(spec)
  if(!p('Closed').length)return {status:'incomplete'}
  const {size,signals,first,past=[],classes}=spec
  if(typeof first!=='string'||signals.length!==size||!Array.from(signals).every(x=>typeof x==='string'))
    throw Error('signal incomplet')
  if(classes&&(classes.length!==size||!Array.from(classes).every(x=>typeof x==='string')||
     p('Edge').some(([x,,y])=>classes[x]!==classes[y])))throw Error('familles invalides')
  const all=tuples(['0','1'],size,budget)
  if(!all)return {status:'interrupted'}
  const proof=beliefs({...take(p,'Edge Initial Action Goal Safe'),Digit:all.Digit,
    Signal:signals.map((o,x)=>[x,o]),Pos:signals.map((_,x)=>[x+1,x]),
    One:[['1']],Zero:[['0']],First:[[first]],Class:(classes??[]).map((c,x)=>[x,c]),
    Begin:[[0]],...(spec.journal??{End:[[past.length]],Observed:past.map(([a,s],t)=>[t,t+1,a,s])})})
  return {status:proof('Received').length?'complete':'inconsistent',p,proof}
}
