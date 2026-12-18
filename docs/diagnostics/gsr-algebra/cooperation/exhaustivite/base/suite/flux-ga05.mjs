// B192. Les dates sont celles de réception de la vue, jamais celles annoncées par le modèle.
import {program} from './strates.mjs'
import {strategy,take} from './machines-gi02.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {inspect} from './sources-gi05.mjs'
import {names} from './archive.mjs'

const dates=({p})=>({When:p('OriginOf').map(([e,v,c,t])=>[e,t]),Earlier:p('Before')})
const verify=program([[
  'Prior j a b,Plan p,Forecast a p j v,Actual b p j u,When a i,When b k,Earlier i k',
  'Equal j a b,Prior j a b,Plan p,Forecast a p j v,Actual b p j v',
  'Mismatch j a b,Prior j a b,Plan p,Actual b p j u,!Forecast a p j u',
  'Observed j,Actual b p j u,Plan p',
  'Known j,Prior j a b',
  'Start i t,Actual b p i v,Plan p,When b t',
  'Ordered i j,Next i j,Zero i',
  'Ordered i j,Next i j,Start i t,Start j u,Earlier t u',
  'Before i j,Next i j','Before i k,Before i j,Next j k',
  'PastGap j,Observed k,Before j k',
  'Valid z,Zero z',
  'Valid j,Valid i,Next i j,Ordered i j,Equal j a b',
  'First j a b,Valid i,Next i j,Ordered i j,Mismatch j a b',
  'Complete,Valid n,Last n'
],[
  'Wait j,Valid i,Next i j,!Observed j',
  'Invalid j,Valid i,Next i j,Observed j,!Known j',
  'Invalid j,Valid i,Next i j,Observed j,!Ordered i j',
  'Invalid j,Wait j,PastGap j',
  'Permit j a,Wait j,Plan p,Forecast a p j v,!PastGap j'
]])
export function guard(view,{plan,length}){
  if(!Number.isSafeInteger(length)||length<0)throw Error('longueur')
  const t=view.tables('Forecast Actual')
  for(const rows of Object.values(t)){
    const seen=new Set()
    for(const [,p,j] of rows)if(p===plan){
      if(seen.has(j)||!Number.isSafeInteger(j)||j<1||j>length)throw Error('indice de plan')
      seen.add(j)
    }
  }
  return verify({...t,...dates(view),Next:ticks(length),Zero:[[0]],Last:[[length]],Plan:[[plan]]})
}

const rolling=program([[
  'Old e,State e x,When e t,State f y,When f u,Earlier t u',
  'Reported,State e x'
],[
  'Now e x,State e x,!Old e',
  'Ambiguous,Now e x,Now f y,!State f x',
  'Missing,Ready,!Reported',
  'Stop e,Now e x,Goal x',
  'Impossible e,Now e x,Lost x',
  'Later e,Now e x,WorstTime x d,!Within d'
],[
  'NextAction e a d,Now e x,Choose x a,WorstTime x d,Within d,!Ambiguous'
]])
export function roll(view,{model,horizon}){
  if(!Number.isSafeInteger(horizon)||horizon<0)throw Error('horizon')
  const r=strategy(model)
  if(r.status!=='complete')return {status:'unknown'}
  const {State}=view.tables('State')
  names(State.map(([id])=>id))
  for(const [,x] of State)if(!Number.isSafeInteger(x)||x<0||x>=model.size)throw Error('état')
  const proof=rolling({...dates(view),State,Ready:[[]],Goal:r.p('Goal'),
    ...take(r.proof,'Choose WorstTime Lost'),Within:[[0],...ticks(Math.min(model.size,horizon)).map(([,i])=>[i])]})
  return {status:'complete',proof}
}

// Les mesures ne sont jointes qu'après la fermeture du rejeu.
const run=program([[
  'Prior e,Model m,When m a,Test e,When e b,Earlier a b',
  'Shared e,Model m,Test e,Overlap m e',
  'IndependentTest e,Model m,Test e,Independent m e'
],[
  'Admit e,Prior e,IndependentTest e',
  'Unverified e,Test e,!Prior e',
  'Unverified e,Test e,!IndependentTest e',
  'At e z x,Admit e,Zero z,Initial e x',
  'At e j y,At e i x,Next i j,Command e j a,Model m,Transition m x a y',
  'Prediction e j f v,At e j x,Model m,Output m x f v,Field f,Next i j'
]])
const measure=program([[
  'Compared e j f,Prediction e j f v,ActualValue e j f u',
  'Error e j f,Prediction e j f v,ActualValue e j f u,!ActualValue e j f v',
  'Total j f z z z,Next i j,Field f,Zero z'
],[
  'Gap e j f,Admit e,Next i j,Field f,!Compared e j f',
  'Incomplete j f,Gap e j f',
  'Incomplete j f,Next i j,Field f,Unverified e',
  'Tally j f i c d,Total j f i c d',
  'Tally j f k c d,Tally j f i c d,Slot i k e,!Compared e j f',
  'Tally j f k u d,Tally j f i c d,Slot i k e,Compared e j f,!Error e j f,Inc c u',
  'Tally j f k u v,Tally j f i c d,Slot i k e,Error e j f,Inc c u,Inc d v',
  'Coverage j f d c,Tally j f n c d,End n'
],[
  'Rate j f d c,Coverage j f d c,Inc a c,!Incomplete j f'
]])
export function audit(view,{model,episodes,fields,horizon,separate=[]}){
  if(!Number.isSafeInteger(horizon)||horizon<0)throw Error('horizon')
  const Field=names(fields),Test=names(episodes),Next=ticks(horizon),Zero=[[0]]
  const p=inspect(view,{separate})
  const raw=view.tables('Initial Command Transition Output ActualValue')
  for(const rows of Object.values(raw)){
    const keys=new Set()
    for(const row of rows){
      const k=JSON.stringify(row.slice(0,-1))
      if(keys.has(k))throw Error('table non fonctionnelle')
      keys.add(k)
    }
  }
  const {ActualValue,...input}=raw
  const simulation=run({...dates(view),...input,...take(p,'Independent Overlap'),
    Model:[[model]],Test,Field,Next,Zero})
  const proof=measure({...take(simulation,'Prediction Admit Unverified'),ActualValue,Field,Next,Zero,
    Slot:episodes.map((e,i)=>[i,i+1,e]),Inc:ticks(episodes.length),End:[[episodes.length]]})
  return {simulation,proof}
}
