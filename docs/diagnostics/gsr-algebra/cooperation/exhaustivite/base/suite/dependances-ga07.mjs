// B198. N06. L'espace des configurations autorisées est fixé avant lecture.
import {program} from './strates.mjs'
import {synthesize} from './synthese-gi04.mjs'
import {names} from './archive.mjs'
import {different} from './termes.mjs'
import {take} from './machines-gi02.mjs'

const contrast=program([[
  'Input i p x,Index r i,Data r p x',
  'Response i v,Trial e a i v,Target a',
  'Received i,Response i v',
  'Estimate h i v,Index r i,Value h r v',
  'Reject h,Tree h n,Undefined h r',
  'Reject h,Tree h n,Value h r v,!Bit v'
],[
  'Delta i j p,Input i p x,Index r j,!Input j p x',
  'Other i j p,Delta i j q,Diff p q',
  'RejectData h i,Tree h n,Response i v,!Estimate h i v',
  'Contradicted h,RejectData h i'
],[
  'Pair p i j,Delta i j p,Input i p v,Zero v,!Other i j p',
  'Survivor h n,Tree h n,!Contradicted h,!Reject h',
  'Any,Survivor h n',
  'Definition h n a,Survivor h n,Digit h n a',
  'Definition h k a,Survivor h n,Digit h k a,Lt k n',
  'Changes h p i j,Pair p i j,Survivor h n,Estimate h i x,!Estimate h j x',
  'Flat h p i j,Pair p i j,Survivor h n,Estimate h i x,Estimate h j x',
  'Proposed p i j,Changes h p i j',
  'Coincidence p i j,Flat h p i j',
  'Test p i j,Proposed p i j,Coincidence p i j',
  'Pending p i j i,Proposed p i j,!Received i',
  'Pending p i j j,Proposed p i j,!Received j',
  'Missing p i j,Pending p i j k',
  'Measured p i j x y,Pair p i j,Response i x,Response j y',
  'Shorter h,Survivor h n,Survivor g k,Lt k n'
],[
  'Shortest h,Survivor h n,!Shorter h',
  'Outside,Zero z,!Any',
  'Predicted p i j,Proposed p i j,!Coincidence p i j',
  'Verified h p i j,Changes h p i j,!Missing p i j',
  'Depends p,Verified h p i j',
  'Needed p i j k,Test p i j,Pending p i j k',
  'OneMore p i j,Test p i j,Received i','OneMore p i j,Test p i j,Received j',
  'Cheap,OneMore p i j'
],[
  'Offer p i j k,Needed p i j k,OneMore p i j',
  'Offer p i j k,Needed p i j k,!Cheap'
]])
export function inventRelation(view,{target,grammar,settings},budget=4096){
  const ids=settings.map(s=>s.id)
  names(ids)
  if(!ids.length||new Set(settings.map(s=>JSON.stringify(s.args))).size!==ids.length)throw Error('configurations')
  const examples=settings.map(({args})=>{
    if(args.some(x=>![0,1].includes(x)))throw Error('commande')
    return {kind:'query',args}
  })
  const {Intervention:Trial}=view.tables('Intervention')
  for(const [,a,i,v] of Trial)if(a===target&&(!ids.includes(i)||![0,1].includes(v)))throw Error('intervention')
  const result=synthesize({...grammar,examples},budget)
  if(!result.proof)return result
  const positions=Array.from({length:grammar.arity},(_,i)=>i)
  return {status:'complete',op:result.Op,proof:contrast({...take(result.proof,'Data Tree Undefined Digit Lt Value'),
    Trial,Target:[[target]],Index:ids.map((id,i)=>[i,id]),Zero:[[0]],Bit:[[0],[1]],Diff:different(positions)})}
}
