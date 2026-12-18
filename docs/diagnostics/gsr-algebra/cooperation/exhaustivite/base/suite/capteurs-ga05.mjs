// B192. Grammaire B180 fixe. La numérotation des mots ne dépend pas des lectures.
import {program} from './strates.mjs'
import {synthesize} from './synthese-gi04.mjs'
import {inspect} from './sources-gi05.mjs'
import {take} from './machines-gi02.mjs'
import {names} from './archive.mjs'
import {ticks} from './correspondances-gi01.mjs'

// Les ensembles de formation et de contrôle sont désignés avant lecture.
const freeze=program([[
  'Disagrees h i,Value h r v,Seed r,Data r i x,!Data r i v',
  'Has h b,Value h r b,Seed r',
  'Literal h i a,Tree h j,Digit h i a,Lt i j',
  'Literal h j a,Tree h j,Digit h j a'
],[
  'Copy h,Compatible h n,Column i,!Disagrees h i'
],[
  'Candidate h,Compatible h n,One a,Zero b,Has h a,Has h b,!Copy h',
  'Definition h i a,Candidate h,Literal h i a'
]])
const validate=program([[
  'Late a b,Learn a,Reserve b,When a i,When b j,!Earlier i j',
  'Risk a b,Learn a,Reserve b,!Independent a b',
  'Untrusted,Risk a b','Untrusted,Late a b',
  'Failed h b,Candidate h,Test r b v,!Value h r v',
  'Fails h,Failed h b'
],[
  'Validated h,Candidate h,!Untrusted,!Fails h',
  'Rejected h,Candidate h,!Untrusted,Fails h',
  'Unknown h,Candidate h,Untrusted'
]])
export function discover(view,{grammar,learn,reserve,separate=[]},budget=4096){
  if(!learn.length||!reserve.length)throw Error('deux ensembles requis')
  const Learn=names(learn),Reserve=names(reserve)
  const reports=new Map(view.visible.map(e=>[e.id,e.example]))
  const ids=[...learn,...reserve]
  if(ids.some(id=>!reports.has(id)||!reports.get(id)))return {status:'unknown'}
  const examples=ids.map((id,i)=>{
    const {args,label}=reports.get(id)
    if(![0,1].includes(label))throw Error('étiquette')
    return i<learn.length?{args,kind:'seed',value:label}:{args,kind:'query'}
  })
  const s=synthesize({...grammar,examples},budget)
  if(!s.proof)return s
  const f=freeze({...take(s.proof,'Tree Compatible Digit Lt Value Seed Data'),
    Column:ticks(grammar.arity).map(([i])=>[i]),Zero:[[0]],One:[[1]]})
  const p=inspect(view,{separate})
  const proof=validate({Learn,Reserve,Independent:p('Independent'),Candidate:f('Candidate'),
    Earlier:view.p('Before'),When:view.p('OriginOf').map(([e,v,c,t])=>[e,t]),Value:s.proof('Value'),
    Test:reserve.map((id,i)=>[learn.length+i,id,reports.get(id).label])})
  return {status:'complete',frozen:f,proof,op:s.Op}
}

// Comptage positionnel d'une fibre par réponse. Le coût est le rang maximal
// des sondes nécessaires en parallèle sur tous les mondes encore possibles.
const select=program([[
  'Accessed r p,Price r p c'
],[
  'Excluded r,World r,Reading e h v,!Value h r v',
  'Excluded r,World r,Reading e h v,Argument h p,!Accessed r p',
  'Less i j,Next i j','Less i k,Less i j,Next j k',
  'Cheaper a b,Rank a b','Cheaper a c,Cheaper a b,Rank b c'
],[
  'Live r,World r,!Excluded r',
  'Some,Live r',
  'Blocked h,Tree h n,Live r,!Enabled h r',
  'Blocked h,Argument h p,Live r,!Accessed r p',
  'Cost h c,Argument h p,Live r,Price r p c',
  'Cost h c,Tree h n,Floor c',
  'Predict h r v,Value h r v,Live r',
  'Output h v,Predict h r v'
],[
  'Split h,Output h v,Live r,!Predict h r v',
  'Low h c,Cost h c,Cost h d,Cheaper c d',
  'Count h v z z,Output h v,Zero z',
  'Count h v j d,Count h v i c,Slot i j r,Predict h r v,Next c d',
  'Count h v j c,Count h v i c,Slot i j r,!Predict h r v',
  'Size h v c,Count h v n c,Last n',
  'Small h c,Size h v c,Size h w d,Less c d',
  'Outside,Zero z,!Some'
],[
  'Score h c t,Split h,!Blocked h,Size h v c,!Small h c,Cost h t,!Low h t'
],[
  'Worse h,Score h c t,Score g d u,Less d c',
  'Worse h,Score h c t,Score g c u,Cheaper u t'
],[
  'Choose h c t,Score h c t,!Worse h',
  'Offer,Choose h c t',
  'Definition h j a,Choose h c t,Tree h j,Digit h j a',
  'Definition h i a,Choose h c t,Tree h j,Digit h i a,Lt i j'
],[
  'NoSplit,Some,!Offer'
]])
export function design({tables},{grammar,worlds,tariffs},budget=4096){
  if(!tariffs.length||new Set(tariffs).size!==tariffs.length)throw Error('tarifs')
  const Price=[]
  const examples=worlds.map(({args,cost},r)=>{
    if(cost.length!==grammar.arity)throw Error('disponibilité')
    cost.forEach((c,p)=>{
      if(c===null)return
      if(!tariffs.includes(c))throw Error('coût')
      Price.push([r,p,c])
    })
    return {kind:'query',args}
  })
  const s=synthesize({...grammar,examples},budget)
  if(!s.proof)return s
  const n=worlds.length
  const proof=select({...tables('Reading'),Price,Rank:tariffs.slice(1).map((x,i)=>[tariffs[i],x]),
    Floor:[[tariffs[0]]],World:worlds.map((_,i)=>[i]),Slot:ticks(n).map(([i,j])=>[i,j,i]),
    Next:ticks(n),Zero:[[0]],Last:[[n]],...take(s.proof,'Tree Value Argument Enabled Digit Lt')})
  return {status:'complete',proof,op:s.Op}
}
