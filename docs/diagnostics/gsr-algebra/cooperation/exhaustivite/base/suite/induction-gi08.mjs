// B174. Un choix par emplacement syntaxique. Toutes les variantes d'une
// clause partagent le même câblage B141 sur chaque structure.
import {program} from './strates.mjs'
import {ruleTables,instantiate} from './regles-gi02.mjs'
import {tuples} from './motifs-gi06.mjs'
import {key} from './fixes-gi02.mjs'
import {take} from './machines-gi02.mjs'
import {closure} from './cloture-gi08.mjs'

const choose=program([[
  'Valid h i,Digit h i v,Allowed i v',
  'Use h r,Row h,Required r',
  'Use h r,Digit h i v,Switch r i,On v'
],[
  'Invalid h,Row h,Slot i,!Valid h i',
  'Invalid h,Digit h i v,Position r j i,!Use h r,!Off v'
],[
  'Case h,Row h,!Invalid h',
  'Active h r,Case h,Use h r',
  'Pick h r j l,Active h r,Position r j i,Digit h i v,Option i v l',
  'Omit h r j,Active h r,Position r j i,Digit h i v,Empty i v',
  'Depends h p q,Pick h r j l,Clause r p,Predicate r l q',
  'Depends h p t,Depends h p q,Depends h q t',
  'Recursive h p,Depends h p p'
]])
const wire=program([[
  'Edge h x x,Active h r,Instance r x',
  'Edge h x x,Case h,Fact r,Instance r x',
  'Skip h x i,Omit h r i,Instance r x',
  'Alt h x i y,Pick h r i l,Instance r x,Match x l y',
  'Node x,Instance r x,Clause r p',
  'Node x,Instance r x,Fact r',
  'End x n,Instance r x,Length r n',
  'Step x i j,Instance r x,Next r i j'
]])
const evaluate=program([[
  'Entails h q,Query q r,Instance r x,Match x i y,Reached h y',
  'FalsePositive h q,Negative q,Entails h q'
],[
  'FalseNegative h q,Case h,Positive q,!Entails h q',
  'Bad h,FalsePositive h q','Bad h,FalseNegative h q'
],[
  'Fits h,Case h,!Bad h'
]])
const decide=program([[
  'Rejected h,Failure s h'
],[
  'Accepted h,Case h,!Rejected h',
  'Witness h r i l,Accepted h,Pick h r i l',
  'Found,Accepted h'
],[
  'Exhausted,Ready,!Found'
]])

function generate(grammar,budget){
  const Allowed=[],Position=[],Switch=[],Required=[],Option=[],Empty=[],Predicate=[],Clause=[],Slot=[]
  let radix=1
  function slot(n){
    if(n<1)throw Error('emplacement vide')
    const i=Slot.length+1
    Slot.push([i])
    for(let k=0;k<n;k++)Allowed.push([i,String(k)])
    radix=Math.max(radix,n)
    return i
  }
  const rules=grammar.map((clause,r)=>{
    const {head,body,optional=false}=clause
    if(!Array.isArray(body)||typeof optional!=='boolean'||
      Object.keys(clause).some(k=>!['head','body','optional'].includes(k)))
      throw Error('clause hors grammaire positive')
    Clause.push([r,head[0]])
    if(optional)Switch.push([r,slot(2)])
    else Required.push([r])
    const flat=[]
    body.forEach((alternatives,j)=>{
      if(!Array.isArray(alternatives))throw Error('alternatives attendues')
      const i=slot(alternatives.length)
      Position.push([r,j+1,i])
      alternatives.forEach((a,v)=>{
        if(a===null)Empty.push([i,String(v)])
        else{
          flat.push(a)
          Option.push([i,String(v),flat.length])
          Predicate.push([r,flat.length,a[0]])
        }
      })
    })
    return {head,body:flat}
  })
  const all=tuples(Array.from({length:radix},(_,i)=>String(i)),Slot.length,budget)
  if(!all)return null
  const programs=choose({...all,Slot,Allowed,Position,Switch,Required,Option,Empty,Predicate,Clause,
    Off:[['0']],On:[['1']]})
  return {rules,programs}
}

function structure({domain,facts,positive,negative},grammar,{rules,programs},budget){
  const Fact=[],Query=[],Positive=[],Negative=[],all=[...rules]
  for(const atom of [...facts,...positive,...negative])
    if(!Array.isArray(atom)||atom.slice(1).some(v=>!domain.includes(v)))throw Error('atome non clos')
  for(const atom of facts){
    Fact.push([all.length])
    all.push({head:atom})
  }
  for(const [questions,tag] of [[positive,Positive],[negative,Negative]])for(const atom of questions){
    const q=Query.length
    Query.push([q,all.length])
    tag.push([q])
    // Aucun arc de preuve n'est créé pour une requête.
    all.push({head:atom,body:[atom]})
  }
  const {raw}=ruleTables({domain,rules:all},true)
  const ground=instantiate(raw,budget-1)
  if(ground.interrupted)return null
  const Instance=ground('Row').map(([r,a])=>[r,key(r,a)])
  const Match=ground('Match').map(([r,a,l,s,b])=>[key(r,a),l,key(s,b)])
  const Length=grammar.map(({body},r)=>[r,body.length]).concat(Fact.map(([r])=>[r,0]))
  const Next=grammar.flatMap(({body},r)=>body.map((_,i)=>[r,i,i+1]))
  const inputs=wire({Instance,Match,Fact,Length,Next,...take(programs,'Case Clause Active Pick Omit')})
  const proof=closure({Case:programs('Case'),...take(inputs,'Node Edge Alt Skip Step End')})
  const check=evaluate({Query,Positive,Negative,Instance,Match,
    Reached:proof('Reached'),Case:programs('Case')})
  return {ground,inputs,proof,check}
}

export function learn({grammar,structures},budget=4096){
  if(!structures.length||structures.some(s=>!s.domain.length))throw Error('structure non vide requise')
  const pending={status:'interrupted'}
  const generated=generate(grammar,budget)
  if(!generated)return pending
  const {programs}=generated,tests=[],Failure=[]
  for(const [s,data] of structures.entries()){
    const t=structure(data,grammar,generated,budget)
    if(!t)return pending
    tests.push(t)
    for(const [h] of t.check('Bad'))Failure.push([s,h])
  }
  const verdict=decide({...take(programs,'Case Pick'),Failure,Ready:[[]]})
  return {status:'complete',programs,tests,verdict}
}
