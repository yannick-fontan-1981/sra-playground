import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {tuples} from './motifs-gi06.mjs'
import {pick,subsets} from './retraits-plans.mjs'
import {take} from './machines-gi02.mjs'

const steps=n=>Array.from({length:n},(_,i)=>[i,i+1])
const order=['Lt i j,Next i j','Lt i k,Lt i j,Next j k']
// Chaque mémoire retient la dernière valeur dont la catégorie est sélectionnée.
const fitting=[
  'Error h j,Case h,Expected j x,!State h j x',
  'Refuted h j,Error h j','Refuted h j,Refuted h i,Next i j'
]
const memory=program([[
  pick,'Read h j x,Event j k x,In h k','Write h j,Read h j x'
],[
  'State h z x,Case h,Zero z,Initial x',
  'State h j x,Read h j x',
  'State h j x,State h i x,Next i j,!Write h j',
  'Last h j j,Write h j',
  'Last h j t,Last h i t,Next i j,!Write h j'
],fitting,[
  'Compatible h i x,State h i x,!Refuted h i',
  'Filter i h k,Compatible h i x,In h k'
]])
export function history(kinds,initial,events,expected,budget=4096){
  names(kinds)
  if(events.some(([k])=>!kinds.includes(k))||expected.some(([j])=>!Number.isInteger(j)||j<0||j>events.length))
    throw Error('journal')
  const masks=subsets(kinds,budget)
  if(!masks)return {status:'interrupted'}
  return {status:'complete',proof:memory({...masks,Zero:[[0]],Initial:[[initial]],Expected:expected,
    Next:steps(events.length),Event:events.map(([k,x],i)=>[i+1,k,x])})}
}

// Variante générale. Énumérer toutes les transitions sur les états nommés
// en laissant libre toute partie de la table qui n'a pas encore été éprouvée.
const finite=program([[
  'Delta h s k t,Digit h i t,Place i s k',
  'State h z s,Case h,Zero z,Initial s',
  'State h j t,State h i s,Next i j,Letter j k,Delta h s k t'
],fitting,['Compatible h i s,State h i s,!Refuted h i']])
export function memories(states,alphabet,letters,expected,budget=4096){
  names(states);names(alphabet)
  if(!states.length||letters.some(k=>!alphabet.includes(k))||
    expected.some(([i,s])=>!Number.isInteger(i)||i<0||i>letters.length||!states.includes(s)))throw Error('journal')
  const Place=[]
  for(const s of states)for(const k of alphabet)Place.push([Place.length+1,s,k])
  const words=tuples(states,Place.length,budget)
  if(!words)return {status:'interrupted'}
  return {status:'complete',proof:finite({Place,Case:words.Row,Digit:words.Digit,Zero:[[0]],
    Next:steps(letters.length),Letter:letters.map((k,i)=>[i+1,k]),Expected:expected,Initial:[[states[0]]]})}
}

// Distances exactes, puis prédécesseurs de toutes les trajectoires minimales.
const segment=program([[
  ...order,
  'Law h x y,Digit h j y,Key j x',
  'Correct h i,Obs i x y,Law h x y',
  'Shift c z c,Number c,Zero z',
  'Shift c j d,Shift c i b,Next i j,Next b d',
  'Penalty c d,Shift c p d,Price p',
  'Self h h,Row h'
],[
  'Move h h c c,Row h,Number c',
  'Move h g c d,Row h,Row g,Penalty c d,!Self h g',
  'Pay h i c c,Correct h i,Number c',
  'Pay h i c d,Row h,Obs i x y,!Correct h i,Next c d',
  'Loss i h d,First i,Zero z,Pay h i z d',
  'Loss j g e,Loss i h c,After i j,Move h g c d,Pay g j d e',
  'Worse i h c,Loss i h c,Loss i h d,Lt d c',
  'Beaten i c,Loss i h c,Loss i g d,Lt d c'
],[
  'Best i h c,Loss i h c,!Worse i h c',
  'Winner i h c,Loss i h c,!Beaten i c',
  'Prev j g h,Best j g e,After i j,Best i h c,Move h g c d,Pay g j d e',
  'Change j g h,Prev j g h,!Self h g',
  'Mistake i h,Best i h c,!Correct h i'
]])
export function periods(keys,outputs,observations,penalty,budget=4096){
  names(keys);names(outputs)
  if(!outputs.length||!Number.isSafeInteger(penalty)||penalty<0||
    observations.some(([k,y])=>!keys.includes(k)||!outputs.includes(y)))throw Error('lois')
  const words=tuples(outputs,keys.length,budget)
  if(!words)return {status:'interrupted'}
  // Au temps i, la meilleure trajectoire finissant par h coûte au plus i
  // (garder h depuis le début). Aucune somme supérieure à n n'est utile.
  const n=observations.length,NumberTable=Array.from({length:n+1},(_,i)=>[i])
  return {status:'complete',proof:segment({...words,Key:keys.map((x,i)=>[i+1,x]),
    Obs:observations.map(([x,y],i)=>[i+1,x,y]),Number:NumberTable,Next:steps(n),
    Price:[[penalty]],
    After:steps(n).slice(1),First:[[1]],Zero:[[0]]})}
}

// Un essai comporte la prédiction de chaque méthode, son coût et une vérité commune.
// Les résultats réservés ne figurent dans aucune prémisse de la sélection.
const train=program([[
  ...order,
  'Train j x,Trial j f x,!Held f',
  'Seen x,Train j x',
  'Win j m,Train j x,Result j m y c,Truth j y,!LtBudget c',
  'Count x m z z,Context x,Method m,Zero z',
  'Point x m j,Train j x,Win j m'
],[
  'Sum x m i c,Count x m i c',
  'Sum x m j c,Sum x m i c,Next i j,!Point x m j',
  'Sum x m j d,Sum x m i c,Next i j,Point x m j,Next c d',
  'Score x m c,Sum x m n c,Last n',
  'Out x m,Score x m c,Score x p d,Lt c d'
],[
  'Selected x m,Score x m c,Seen x,!Out x m',
  'Abstain x,Context x,!Seen x'
]])
const audit=program([[
  'Test j m,Trial j f x,Held f,Selected x m',
  'Success j m,Test j m,Result j m y c,Truth j y,!LtBudget c'
],[
  'Failure j m,Test j m,!Success j m'
]])
// Chaque méthode doit se prononcer sur les mêmes essais. Coûts entiers en unités.
export function strategies(methods,contexts,held,trials,limit){
  if(!methods.length||!Number.isSafeInteger(limit)||limit<0)throw Error('méthodes ou limite')
  const Trial=[],Result=[],Truth=[]
  let max=limit
  for(const [i,{family,context,actual,runs}] of trials.entries()){
    if(!contexts.includes(context)||runs.length!==methods.length)throw Error('appariement')
    Trial.push([i+1,family,context]);Truth.push([i+1,actual])
    runs.forEach(([y,c],k)=>{
      if(!Number.isSafeInteger(c)||c<0)throw Error('coût')
      max=Math.max(max,c);Result.push([i+1,methods[k],y,c])
    })
  }
  const compare=costs({Step:steps(max),Limit:[[limit]]})
  const data={Trial,Result,Truth,Held:names(held),...take(compare,'LtBudget')}
  const selection=train({...data,Method:names(methods),Context:names(contexts),Next:steps(trials.length),
    Last:[[trials.length]],Zero:[[0]]})
  return {selection,audit:audit({...data,Selected:selection('Selected')})}
}
const costs=program([['LtBudget c,Limit b,Step b c','LtBudget c,LtBudget b,Step b c']])
