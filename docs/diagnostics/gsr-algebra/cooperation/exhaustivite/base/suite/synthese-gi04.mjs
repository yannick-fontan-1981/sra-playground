// B180. Arbres postfixés de longueur bornée. Un symbole par argument ou opération.
// Les tables partielles décrivent les gardes, absence de ligne = refus.
import {program} from './strates.mjs'
import {tuples} from './motifs-gi06.mjs'
import {names} from './archive.mjs'
import {take} from './machines-gi02.mjs'

const evaluate=program([[
  'Span h i j,Digit h j a,Leaf a,Slot i j',
  'Span h i j,Digit h j a,Unary a,Slot k j,Span h i k',
  'Span h i j,Digit h j a,Binary a,Slot k j,Span h i m,Span h m k',
  'Pad h n,Row h,Limit n',
  'Pad h i,Pad h j,Digit h j a,Filler a,Slot i j',
  'Tree h j,Span h z j,Zero z,Pad h j',
  'Read h i j r x,Digit h j a,Slot i j,Input a p,Data r p x',
  'Read h i j r x,Digit h j a,Slot i j,Const a x,Example r',
  'Read h i j r y,Digit h j a,Slot k j,Unary a,Read h i k r x,One a x y',
  'Read h i j r y,Digit h j a,Slot k j,Binary a,Read h i m r x,Read h m k r w,Two a x w y',
  'Value h r v,Tree h j,Zero z,Read h z j r v',
  'Enabled h r,Value h r v',
  'Lt i j,Slot i j','Lt i k,Lt i j,Slot j k',
  'Argument h p,Tree h j,Digit h i a,Input a p,Lt i j',
  'Argument h p,Tree h j,Digit h j a,Input a p',
  'Match h r,Value h r x,Want r x'
],[
  'Undefined h r,Tree h j,Example r,!Enabled h r',
  'Wrong h r,Tree h j,Want r x,!Match h r',
  'Wrong h r,Denied r,Enabled h r',
  'Conflict h,Seed r,Wrong h r',
  'Fail h i,Check i r,Wrong h r',
  'BadPrefix h j,Fail h i,Before i j',
  'BadPrefix h j,BadPrefix h i,Before i j',
  'Fails h,Fail h i'
],[
  'Compatible h n,Tree h n,!Conflict h',
  'Counter h i,Fail h i,!BadPrefix h i',
  'Correct h,Tree h j,!Fails h',
  'Pass h i,Tree h j,Check i r,!Fail h i',
  'Possible r v,Compatible h n,Query r,Value h r v',
  'PossibleOff r,Compatible h n,Query r,Undefined h r',
  'Alternative h p,Compatible h n,Argument h p',
  'Omit p,Compatible h n,Input a p,!Argument h p',
  'Any,Compatible h n'
],[
  'Required p,Any,Input a p,!Omit p',
  'Ask r,Possible r v,PossibleOff r',
  'Ask r,Possible r v,Compatible h n,Value h r w,!Value h r v'
]])

// Parcours d'abord par taille puis par indice du mot, sans tri des candidats dans l'hôte.
// Les seules informations qui passent à l'étape suivante sont les tests déjà imposés.
const revise=program([[
  'Next n h n g,Length n,Across h g',
  'Next n h m z,Length n,Slot n m,Last h,Zero z',
  'Skip n h,Length n,Row h,!Compatible h n',
  'Enter n z,Zero z,Slot z n',
  'Unused n z i,Zero z,Slot z n,Check i r',
  'Scan n h z,Enter n h,Compatible h n,Zero z',
  'Scan n h j,Scan n h i,Before i j,Unused n h j',
  'Scan n h j,Scan n h i,Before i j,Pass h j',
  'Rejected n h,Chosen n h i,Fail h i,Compatible h n',
  'Attempt h n,Scan n h m,End m',
  'Solved h n,Attempt h n,Correct h',
  'Learn n h i,Attempt h n,Counter h i',
  'Feedback h r,Learn n h i,Check i r',
  'Again n h,Enter n h,Skip n h',
  'Again n h,Rejected n h',
  'Again n h,Learn n h i',
  'Enter m g,Again n h,Next n h m g',
  'Chosen m g i,Learn n h i,Next n h m g',
  'Chosen m g i,Chosen n h i,Again n h,Next n h m g',
  'Unused m g i,Unused n h i,Again n h,Next n h m g,!Counter h i',
  'Unused m g i,Unused n h i,Enter n h,Skip n h,Next n h m g',
  'Unused m g i,Unused n h i,Rejected n h,Next n h m g',
  'Exhausted,Again n h,Limit n,Last h'
]])

const steps=n=>Array.from({length:n},(_,i)=>[i,i+1])
export function synthesize({arity,operations,examples,horizon},budget=4096){
  if(!Number.isSafeInteger(horizon)||horizon<1||!Number.isSafeInteger(arity)||arity<0)throw Error('taille')
  names(operations.map(o=>o.id))
  const Input=[],Leaf=[],Const=[],Unary=[],Binary=[],One=[],Two=[],symbols=[]
  for(let p=0;p<arity;p++){
    const a=String(symbols.length)
    symbols.push(a);Input.push([a,p]);Leaf.push([a])
  }
  const Op=[]
  for(const {id,arity:k,table} of operations){
    if(![0,1,2].includes(k))throw Error('arité')
    const a=String(symbols.length)
    symbols.push(a);Op.push([a,id]);[Leaf,Unary,Binary][k].push([a])
    const seen=new Set()
    for(const row of table){
      const key=JSON.stringify(row.slice(0,k))
      if(row.length!==k+1||seen.has(key))throw Error('table')
      seen.add(key);[Const,One,Two][k].push([a,...row])
    }
  }
  if(!symbols.length)throw Error('alphabet')
  const words=tuples(symbols,horizon,budget)
  if(!words)return {status:'interrupted'}
  const Example=[],Data=[],Seed=[],Query=[],Check=[],Want=[],Denied=[]
  for(const [r,{args,kind,value}] of examples.entries()){
    if(args.length!==arity)throw Error('arguments')
    Example.push([r]);args.forEach((x,p)=>Data.push([r,p,x]))
    if(kind==='query'){Query.push([r]);continue}
    if(kind==='seed')Seed.push([r])
    else if(kind==='check')Check.push([Check.length+1,r])
    else throw Error('usage')
    if(value===null)Denied.push([r])
    else Want.push([r,value])
  }
  const Zero=[[0]],Slot=steps(horizon),Limit=[[horizon]],Before=steps(Check.length)
  const proof=evaluate({...words,Zero,Slot,Limit,Before,Input,Leaf,Const,Unary,Binary,One,Two,
    Filler:[[Leaf[0]?.[0]??symbols[0]]],Example,Data,Seed,Query,Check,Want,Denied})
  const size=words.Row.length
  const loop=revise({Zero,Slot,Limit,Before,Check,Length:Slot.map(([,i])=>[i]),
    End:[[Check.length]],Last:[[size-1]],Across:steps(size-1),Row:words.Row,
    ...take(proof,'Compatible Pass Fail Correct Counter')})
  return {status:'complete',Op,proof,loop}
}
