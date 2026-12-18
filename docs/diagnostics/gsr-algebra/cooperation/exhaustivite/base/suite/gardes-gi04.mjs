// B180. Généralisation des bornes B113–114 à des relations d'observation.
// Les questions réservées ont des entrées, jamais une étiquette d'entraînement.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {take} from './machines-gi02.mjs'
import {different} from './termes.mjs'

const constants={Yes:[[1]],No:[[0]],Flip:[[0,1],[1,0]]}
const train=program([[
  'Pos i,Sample i e,Label i b,Yes b,!Held e',
  'Neg i,Sample i e,Label i b,No b,!Held e',
  'Used e,Sample i e,Pos i','Used e,Sample i e,Neg i',
  'Multiple,Used e,Used f,Different e f',
  'Repeat,Pos i,Pos j,Sample i e,Sample j f,Different e f',
  'Drop k b,Column k b,Pos i,!Has i k b',
  'Known,Used e',
  'Test i,Sample i e,Held e'
],[
  'Common k b,Column k b,!Drop k b',
  'Missing i k b,Sample i e,Common k b,!Has i k b',
  'Miss i,Missing i k b',
  'Separates i n,Has i k b,Common k b,Neg n,!Has n k b',
  'Several i,Missing i k b,Missing i l c,Distinct k l'
],[
  'Clash n,Neg n,!Miss n','Bad,Clash n',
  'MustReject i,Sample i e,Neg n,!Separates i n',
  'Only i k b,Neg i,Missing i k b,!Several i',
  'OtherGap i j k,Only i k b,Pos j,Has j l c,Distinct k l,!Has i l c'
],[
  'Fit,Known,!Bad',
  'Guard k b,Common k b,Fit',
  'Discriminant k b,Guard k b,Neg i,!Has i k b',
  'True i,Sample i e,Fit,!Miss i','False i,Fit,MustReject i',
  'Open i,Fit,Miss i,!MustReject i',
  'Default i,False i','Defeated i,True i',
  'Stable,Fit,Repeat',
  'Near i k b,Fit,Only i k b,Pos j',
  'Twin i j k,Fit,Only i k b,Pos j,!OtherGap i j k',
  'Prediction i b,Test i,True i,Yes b','Prediction i b,Test i,False i,No b',
  'Correct i,Prediction i b,Label i b',
  'Wrong i,Prediction i b,Label i c,Flip b c'
],[
  'Gap i,Test i,Label i b,!Correct i',
  'Failure,Gap i'
],[
  'Validated,Multiple,Fit,Test i,Label i b,!Failure'
]])
function learn(rows,held,features,labels){
  const {Column,Has}=features
  return train({...constants,Sample:rows.map(({episode},i)=>[i,episode]),Held:names(held),
    Different:different(rows.map(r=>r.episode)),Column,Has,Label:labels,
    Distinct:different(Column.map(([k])=>k))})
}
function matrix(rows,k){
  const width=rows[0]?.[k].length??0
  if(rows.some(r=>r[k].length!==width))throw Error('largeur')
  return rows.flatMap((r,i)=>Array.from(r[k],(v,j)=>[i,j,v]))
}
function bits(rows,signed){
  const Has=matrix(rows,'bits')
  if(Has.some(([, ,x])=>x!==0&&x!==1))throw Error('bit')
  return {Has,Column:(rows[0]?.bits??[]).flatMap((_,j)=>signed?[[j,0],[j,1]]:[[j,1]])}
}
const labels=rows=>rows.flatMap(({label},i)=>{
  if(label==null)return []
  if(label!==0&&label!==1)throw Error('étiquette')
  return [[i,label]]
})
export function rule(rows,{held=[],signed=true}={}){
  return learn(rows,held,bits(rows,signed),labels(rows))
}

// Les indices de paires sont syntaxiques. La valeur de vérité se déduit des objets.
const relate=program([[
  'Has i k b,Part i j x,Pair k j l,Part i l x,Yes b',
  'Has i k b,Part i j x,Pair k j l,Part i l y,No b,!Part i l x'
]])
export function relations(rows,held=[]){
  const Pair=[]
  for(let l=0;l<(rows[0]?.parts.length??0);l++)for(let j=0;j<l;j++)Pair.push([Pair.length,j,l])
  const p=relate({Part:matrix(rows,'parts'),Pair,Yes:[[1]],No:[[0]]})
  return {Pair,proof:learn(rows,held,{Has:p('Has'),Column:Pair.flatMap(([k])=>[[k,0],[k,1]])},labels(rows))}
}

const compare=program([[
  'Same i j,Expected i j x,Actual i j x',
  'Mismatch i j,Expected i j x,!Actual i j x',
  'Failed i,Mismatch i j'
],[
  'Exception i b,Failed i,Yes b',
  'Exception i b,Observed i,!Failed i,No b',
  'Disagree i k,Same i j,Mismatch k j','Disagree i k,Mismatch i j,Same k j'
],[
  'Analog i k,Observed i,Observed k,!Disagree i k'
]])
// Les rôles sont les colonnes alignées. Chaque colonne est obligatoire.
export function symptoms(rows){
  const Expected=matrix(rows,'expected'),Actual=matrix(rows,'actual')
  if(Expected.length!==Actual.length)throw Error('rôles')
  return compare({Expected,Actual,Observed:rows.map((_,i)=>[i]),Yes:[[1]],No:[[0]]})
}
const choose=program([[
  'Dominated i a,Certain i a,Certain i b,Higher b a',
  'Risk i a,Certain i a,Unknown i b,Higher b a'
],[
  'Selected i a,Certain i a,!Dominated i a,!Risk i a',
  'Any i,Selected i a'
],[
  'Abstain i,Ask i,!Any i'
]])

const policy=program([[
  'Pass i,False i','Pass i,InvertedTrue i,!Fit',
  'Deny i,True i','Deny i,InvertedFalse i,!Fit',
  'Repeatable,Repeat,Fit','Repeatable,Repeat,OtherFit',
  'Withdraw i,Deny i,Repeatable',
  'Conflict i,Pass i,Deny i'
],[
  'Certain i a,Ask i,Method a,Pass i,!Conflict i',
  'Unknown i a,Method a,Ask i,!Pass i,!Withdraw i',
  'Unknown i a,Method a,Conflict i'
]])
// Procédures ordonnées par priorité décroissante. Un rang peut être partagé.
export function procedures(ranks,observed,queries){
  const methods=ranks.flat()
  names(methods)
  const Ask=queries.map((_,i)=>[observed.length+i]),Higher=[],Certain=[],Unknown=[],proofs=[]
  const rows=[...observed,...queries],features=bits(rows,true),check=symptoms(observed)
  const Invert=program([['Success i b,Exception i c,Flip c b']])
  const success=Invert({Exception:check('Exception'),Flip:constants.Flip})('Success')
  for(const [rank,level] of ranks.entries())for(const a of level){
    for(const b of ranks.slice(rank+1).flat())Higher.push([a,b])
    const on=([i])=>observed[i].method===a
    const negative=learn(rows,[],features,check('Exception').filter(on))
    const positive=learn(rows,[],features,success.filter(on))
    const decision=policy({...take(negative,'True False Fit Repeat'),InvertedTrue:positive('True'),
      InvertedFalse:positive('False'),OtherFit:positive('Fit'),Ask,Method:[[a]]})
    proofs.push({a,positive,negative,decision})
    Certain.push(...decision('Certain'));Unknown.push(...decision('Unknown'))
  }
  return {proofs,check,verdict:choose({Ask,Higher,Certain,Unknown})}
}

// Un groupe d'apprentissage par action. Les états sont des vecteurs de propriétés.
const measure=program([[
  'Kept i j,Allowed i b,Yes b,Before i j x,After i j x',
  'Change i j x y,Allowed i b,Yes b,Before i j x,After i j y,!After i j x',
  'Effect i j b,Change i j x y,Yes b','Effect i j b,Kept i j,No b',
  'Result i j y,Allowed i b,Yes b,After i j y',
  'Value j y,Result i j y,Episode i e,!Held e',
  'Outcome i j y b,Result i j y,Value j y,Yes b',
  'Outcome i j y b,Result i j x,Value j y,No b,!After i j y'
]])
export function action(rows,held=[]){
  const features=bits(rows,true),Allowed=labels(rows)
  const Before=matrix(rows,'before'),After=matrix(rows,'after')
  if(Before.length!==After.length)throw Error('états')
  const trace=measure({Allowed,Before,After,Episode:rows.map(({episode},i)=>[i,episode]),
    Held:names(held),Yes:[[1]],No:[[0]]})
  const Value=trace('Value')
  const allowed=learn(rows,held,features,Allowed)
  const effects=(rows[0]?.before??[]).map((_,j)=>{
    const learnRows=records=>learn(rows,held,features,records.map(r=>[r[0],r.at(-1)]))
    const change=learnRows(trace('Effect').filter(r=>r[1]===j))
    const outcomes=new Map([...new Set(Value.filter(([k])=>k===j).map(([,v])=>v))].map(v=>
      [v,learnRows(trace('Outcome').filter(r=>r[1]===j&&r[2]===v))]))
    return {j,change,outcomes}
  })
  return {trace,allowed,effects}
}
