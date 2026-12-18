// B201. T04. Conclusion fictive de coût 1, jamais exécutée dans le monde.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {take} from './machines-gi02.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {decide} from './decisions-ga06.mjs'
import {synthesize} from './synthese-gi04.mjs'
import {interact} from './essais-ga08.mjs'

const follow=program([[
  'At z h,Root h,Zero z',
  'At j k,At i h,Tick i j,Read j a v,Command a t,Policy h t v k d',
  'Current h,At n h,End n',
  'Known,Current h',
  'Conclusion x,Current h,Optimal h t d,Answer t x',
  'Request a,Current h,Optimal h t d,Command a t',
  'Forecast a v,Current h,Command a t,Policy h t v k d',
  'NoPolicy,Impossible h'
],[
  'Unexpected,End n,!Known'
]])
export function investigate(io,{states,initial,forbidden=[],commands,moves,answers,limit},budget=4096){
  const ids=commands.map(([a])=>a),labels=[...new Set(answers.map(([,v])=>v))]
  names(ids);names(labels)
  const spec={states:[...states.map(x=>'s'+x),'end'],initial:initial.map(x=>'s'+x),
    forbidden:forbidden.map(x=>'s'+x),goals:['end'],limit:limit+1,
    acts:labels.map(v=>['!'+v,1]),probes:commands.map(([a,c])=>['?'+a,c]),
    moves:[...moves.map(([x,a,v,y])=>['s'+x,'?'+a,v,'s'+y]),
      ...answers.map(([x,v])=>['s'+x,'!'+v,'done','end'])]}
  const r=decide(spec,budget)
  if(!r.proof)return r
  const base={...take(r.proof,'Root Optimal Policy Impossible'),Command:ids.map(a=>[a,'?'+a]),
    Answer:labels.map(v=>['!'+v,v]),Zero:[[0]]}
  const trial=interact(io,{menu:commands,limit},Read=>
    follow({...base,Read,Tick:ticks(Read.length),End:[[Read.length]]}))
  return {...trial,policy:r.proof}
}

// M03. Les cas de la grammaire sont tous des requêtes sans étiquettes.
const discover=program([[
  'Seen a,Read i a v',
  'ForecastOf h a v,Case r a,Value h r v',
  'Incomplete h,Undefined h r',
  'Symbol h j a,Tree h j,Digit h j a',
  'Symbol h i a,Tree h j,Digit h i a,Lt i j'
],[
  'Counter h i,Tree h n,Read i a v,!ForecastOf h a v',
  'Failed h,Counter h i',
  'Open a,Case r a,!Seen a',
  'Pending,Open a'
],[
  'Live h n,Tree h n,!Incomplete h,!Failed h',
  'Some,Live h n',
  'Forecast a v,Live h n,ForecastOf h a v',
  'Long h,Live h n,Live g m,Lt m n',
  'Split a,Open a,Forecast a v,Live h n,!ForecastOf h a v',
  'Disagreement,Split a'
],[
  'Outside,Ready,!Some',
  'Request a,Split a',
  'Request a,Some,Open a,!Disagreement',
  'Verified h,Live h n,!Pending',
  'Identified,Some,!Disagreement',
  'Shortest h,Live h n,!Long h',
  'Definition h i a,Verified h,Symbol h i a'
]])
export function learn(io,{grammar,cases,limit},budget=4096){
  const menu=cases.map(({id,cost,args})=>[id,cost,args])
  if(!menu.length)throw Error('domaine vide')
  const r=synthesize({...grammar,examples:cases.map(({args})=>({args,kind:'query'}))},budget)
  if(!r.proof)return r
  const base={...take(r.proof,'Tree Digit Value Undefined Lt'),Case:cases.map(({id},i)=>[i,id]),Ready:[[]]}
  return {...interact(io,{menu,limit,reset:true},Read=>discover({...base,Read})),op:r.Op}
}
