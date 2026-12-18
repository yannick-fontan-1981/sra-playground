// B216. N07. Énumérer les transitions d'une mémoire de taille croissante.
// La sortie se déduit des occurrences d'apprentissage. Un état inédit peut rester muet.
import {program} from './strates.mjs'
import {tuples} from './motifs-gi06.mjs'
import {interrupted} from './logique-gi01.mjs'
import {names} from './archive.mjs'
import {cardinal} from './contraintes-ga01.mjs'
import {geometry} from './reperes-ga01.mjs'

const infer=program([[
  'Sample a b e j,Train e j b,Step e i j a',
  'Delta h x a y,Digit h i y,Slot i x a',
  'At h e z s,Row h,Episode e,Zero z,Start s',
  'At h e j y,At h e i x,Step e i j a,Delta h x a y',
  'Emit h x a b,At h e i x,Step e i j a,Train e j b',
  'Bad h,Emit h x a b,Emit h x a v,Opposite b v'
],[
  'Live h,Row h,!Bad h','Found,Live h',
  'Predict h e j b,Live h,At h e i x,Step e i j a,Held e,Emit h x a b',
  'Known h e j,Predict h e j b'
],[
  'Missing e j,Live h,Held e,Step e i j a,!Known h e j',
  'Disagree e j,Predict h e j b,Predict k e j v,Opposite b v'
],[
  'Forecast e j b,Predict h e j b,!Missing e j,!Disagree e j'
]])
const check=program([[
  'Constant a b,Vote a b q,More q',
  'Verified e j,Forecast e j b,Actual e j b',
  'Refuted e j,Forecast e j b,Actual e j v,Opposite b v',
  'Gain e j,Verified e j,Step e i j a,Actual e j b,Constant a v,Opposite b v',
  'Loss e j,Refuted e j,Step e i j a,Actual e j b,Constant a b'
]])
export function invent({actions,episodes,maximum},budget=4096){
  names(actions)
  if(!actions.length||!Number.isSafeInteger(maximum)||maximum<1)throw Error('borne')
  const Episode=names(episodes.map(e=>e.id)),Step=[],Train=[],Held=[],Actual=[]
  for(const {id,held,trace} of episodes){
    if(typeof held!=='boolean')throw Error('partition')
    if(held)Held.push([id])
    for(const [i,[a,b]] of trace.entries()){
      if(!actions.includes(a)||![0,1,null].includes(b))throw Error('lecture')
      Step.push([id,i,i+1,a])
      if(b!==null)(held?Actual:Train).push([id,i+1,b])
    }
  }
  const Opposite=[[0,1],[1,0]]
  const states=[],Slot=[],attempts=[]
  for(let n=1;n<=maximum;n++){
    const state=String(n-1)
    states.push(state)
    for(const a of actions)Slot.push([Slot.length+1,state,a])
    const words=tuples(states,Slot.length,budget)
    if(!words)return interrupted
    const proof=infer({...words,Slot,Episode,Step,Train,Held,Zero:[[0]],Start:[['0']],Opposite})
    attempts.push(proof)
    if(!proof('Found').length)continue
    // Le prédicteur sans mémoire vote sur les sorties apprises de chaque action.
    const c=geometry(),Vote=[]
    for(const a of actions){
      const count=b=>c.scalar([cardinal(proof('Sample').filter(([u,v])=>u===a&&v===b)),'1'])
      const x=count(0),y=count(1)
      Vote.push([a,0,c.cmp(x,y)],[a,1,c.cmp(y,x)])
    }
    const audit=check({Forecast:proof('Forecast'),Actual,Step,Opposite,Vote,More:c.solve().tests.More})
    return {status:'complete',states:n,proof,audit,attempts}
  }
  return {status:'outside',attempts}
}
