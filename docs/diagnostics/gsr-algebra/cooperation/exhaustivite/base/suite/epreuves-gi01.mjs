import {program} from './strates.mjs'
import {searchRules,encodeBooleanCircuit} from './gi01-recherche.mjs'
import {names} from './archive.mjs'
import {order,strict,bits,interrupted} from './logique-gi01.mjs'
import {tuples} from './motifs-gi06.mjs'

const run=program([searchRules],{successor:true})
const shrink=program([[
  ...order,
  'Wrong h k,Perm x y,Mask h x b,Case k,!Mask k y b',
  'Added h,In h x,!Initial x',
  'Lost h,Initial x,Out h x z'
],[
  strict,
  'Image h k,Case h,Case k,!Wrong h k',
  'Invalid h,Image h k,Reference h b,Reference k d,Violation b d',
  'Unfounded,Invalid h',
  'Failure h,Image h k,Actual h b,Actual k d,Violation b d',
  'Reproduced h,Failure h,!Added h,!Lost h'
],[
  'Candidate h,Reproduced i,Failure h,!Added h,!Unfounded',
  'Larger h,Candidate h,Strict k h,Candidate k'
],[
  'Minimal h,Candidate h,!Larger h',
  'Deleted h x,Minimal h,Initial x,Out h x z',
  'Check h k,Minimal h,Strict k h,!Failure k'
]])
export function reduce({variables,reference,system,initial,permutation,invert=false},budget=4096){
  names(variables);names(permutation);names(initial)
  if(permutation.length!==variables.length||[...initial,...permutation].some(x=>!variables.includes(x)))
    throw Error('permutation ou sous-ensemble')
  if(!Number.isSafeInteger(budget)||budget<1)return interrupted
  const data={}
  for(const [k,c] of [['Reference',reference],['Actual',system]]){
    const facts=encodeBooleanCircuit({...c,variables})
    const p=run({...facts,Seek:[],Enumerate:[[]]},budget-1)
    if(!p('Exhausted').length)return interrupted
    data[k]=[...p('Accept').map(([i])=>[i,1]),...p('Reject').map(([i])=>[i,0])]
    data.Mask=p('Bit');data.Case=p('Seen')
  }
  return {status:'complete',proof:shrink({...data,...bits,Initial:names(initial),
    Perm:variables.map((x,i)=>[x,permutation[i]]),Violation:invert?[[0,0],[1,1]]:[[0,1],[1,0]]})}
}

// L08. Les candidats et l'historique passé sont les seules entrées.
// Chaque observation est émise par une transition. Les choix du monde peuvent être multiples.
const predict=program([[
  'Available x a,Move x a o y',
  'At h s z s,Word h n,Start s,Zero z',
  'Step h s j x a o y,At h s i x,Letter h i j a,Move x a o y',
  'At h s j y,Step h s j x a o y',
  'Sync h z x y,Word h n,Zero z,Left x,Right y',
  'Sync h j u v,Sync h i x y,Letter h i j a,Move x a o u,Move y a o v',
  'Common h i,Sync h i x y',
  'Same h r z,Word h n,Record r m,Zero z',
  'Same h r j,Same h r i,Letter h i j a,Past r i j a o',
  'Consulted h,Word h n,Same h r n',
  'Replay r s z s,Record r n,Start s,Zero z',
  'Replay r s j y,Replay r s i x,Past r i j a o,Move x a o y',
  'Agrees r s,Record r n,Replay r s n y'
],[
  'Rejected s r,Start s,Record r n,!Agrees r s',
  'Disqualified,Rejected s r',
  'Blocked h s i,At h s i x,Letter h i j a,!Available x a',
  'Unsafe h,Blocked h s i'
],[
  'Offer h,Word h n,Letter h i n a,Common h i,!Common h n,!Unsafe h,!Consulted h,!Disqualified',
  'Prediction h s j x a o y,Offer h,Step h s j x a o y',
  'Found,Offer h'
],[
  'None,Ready,!Disqualified,!Found'
]])
export function experiments({states,actions,moves,left,right,past=[],horizon},budget=4096){
  names(states);names(actions)
  if(!Number.isSafeInteger(horizon)||horizon<0||!states.includes(left)||!states.includes(right))
    throw Error('expérience')
  for(const [x,a,o,y] of moves)if(!states.includes(x)||!states.includes(y)||!actions.includes(a))
    throw Error('transition')
  const Word=[],Letter=[],Record=[],Past=[]
  for(let n=1;actions.length&&n<=horizon;n++){
    const w=tuples(actions,n,budget)
    if(!w||Word.length+w.Row.length>budget)return interrupted
    const base=Word.length
    for(const [h] of w.Row)Word.push([base+h,n])
    for(const [h,j,a] of w.Digit)Letter.push([base+h,j-1,j,a])
  }
  past.forEach((log,r)=>{
    Record.push([r,log.length])
    log.forEach(([a,o],i)=>{
      if(!actions.includes(a))throw Error('historique')
      Past.push([r,i,i+1,a,o])
    })
  })
  return {status:'complete',proof:predict({Word,Letter,Record,Past,Move:moves,Start:[[left],[right]],
    Left:[[left]],Right:[[right]],Ready:[[]],Zero:[[0]]})}
}
