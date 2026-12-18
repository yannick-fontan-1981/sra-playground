// B198. Une équation locale est une table fonctionnelle. Les clés des mondes
// restent (modèle, contexte, expérience) jusqu'aux contrastes inclus.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {take} from './machines-gi02.mjs'

const evaluate=program([[
  'Override q x,Force q x v','Override q x,Replacement q x g','Override q x,Pin q m u x v',
  'Run m u q,Model m,Context u,Scenario q'
],[
  'Rule m q x g,Base m x g,Scenario q,!Override q x',
  'Rule m q x g,Model m,Replacement q x g',
  'Parent m q p x,Rule m q x g,Slot g i j p',
  'Path m q p x,Parent m q p x','Path m q p y,Path m q p x,Parent m q x y',
  'Cycle m q x,Path m q x x',
  'Value m u q p v,Run m u q,Latent u p v',
  'Value m u q x v,Run m u q,Force q x v',
  'Value m u q x v,Pin q m u x v',
  'Read m u q g r z,Run m u q,Rule m q x g,Row g r v,Zero z',
  'Read m u q g r j,Read m u q g r i,Slot g i j p,Value m u q p w,Cell g r j w',
  'Value m u q x v,Read m u q g r n,End g n,Rule m q x g,Row g r v',
  'Has m u q x,Value m u q x v'
],[
  'Missing m u q x,Run m u q,Variable x,!Has m u q x'
]])

export function calculate({models,contexts},{Scenario,Force=[],replace=[],Pin=[]}){
  if(!models.length||!contexts.length)throw Error('famille vide')
  const Model=names(models.map(m=>m.id)),Context=names(contexts.map(u=>u.id))
  const vars=models[0].laws.map(t=>t.x),Variable=names(vars),exo=Object.keys(contexts[0].values)
  names([...vars,...exo])
  const Base=[],Latent=[],Row=[],Slot=[],End=[],Cell=[],Replacement=[]
  function table({x,parents,rows}){
    if(!vars.includes(x)||parents.some(p=>!vars.includes(p)&&!exo.includes(p)))throw Error('variable')
    names(parents)
    const g=End.length,seen=new Set()
    End.push([g,parents.length])
    parents.forEach((p,i)=>Slot.push([g,i,i+1,p]))
    rows.forEach((row,r)=>{
      const k=JSON.stringify(row.slice(0,-1))
      if(row.length!==parents.length+1||seen.has(k))throw Error('équation non fonctionnelle')
      seen.add(k);Row.push([g,r,row.at(-1)])
      row.slice(0,-1).forEach((v,i)=>Cell.push([g,r,i+1,v]))
    })
    return g
  }
  for(const {id,laws} of models){
    if(names(laws.map(t=>t.x)).length!==vars.length)throw Error('signature')
    for(const t of laws)Base.push([id,t.x,table(t)])
  }
  for(const {id,values} of contexts){
    if(Object.keys(values).length!==exo.length||exo.some(x=>!Object.hasOwn(values,x)))throw Error('contexte')
    for(const x of exo)Latent.push([id,x,values[x]])
  }
  for(const [q,t] of replace)Replacement.push([q,t.x,table(t)])
  const seen=new Set()
  for(const [q,x] of [...Force,...Replacement]){
    const k=JSON.stringify([q,x])
    if(!vars.includes(x)||seen.has(k))throw Error('intervention')
    seen.add(k)
  }
  const p=evaluate({Model,Context,Scenario,Force,Replacement,Pin,Variable,Base,Latent,Row,Slot,End,Cell,Zero:[[0]]})
  if(p('Cycle').length||p('Missing').length)throw Error('cycle ou loi incomplète')
  return p
}

const clamp=program([[
  'Pin q m u x v,Hold q x,Zero z,Value m u z x v'
]])
const compare=program([[
  'World m u,Model m,Context u',
  'Test q,Scenario q,!Zero q',
  'Contradiction m u e x,World m u,Evidence e x v,Zero z,!Value m u z x v',
  'Contradiction m u e x,World m u,Experiment e q x v,!Value m u q x v',
  'Out m u,Contradiction m u e x',
  'Changed m u q x a b,Zero z,Value m u z x a,Value m u q x b,!Value m u q x a',
  'Added m q x y,Parent m q x y,Zero z,!Parent m z x y',
  'Removed m q x y,Parent m z x y,Zero z,Scenario q,!Parent m q x y',
  'Lt a b,Next a b','Lt a c,Lt a b,Next b c',
  'Earlier q,Event q a,When b,Lt a b',
  'Lag q a z,Event q a,Zero z','Lag q b j,Lag q a i,Next a b,Tick i j',
  'Delay q d,Earlier q,When b,Lag q b d'
],[
  'Live m u,World m u,!Out m u',
  'Survives m,Live m u',
  'Recomputed q x v,Live m u,Value m u q x v,Variable x',
  'LostSupport q x v,Value m u q x v,Out m u,Variable x',
  'Disagrees q x v,Recomputed q x v,Live m u,!Value m u q x v',
  'Some,Live m u',
  'Answer m u q v,Live m u,Test q,Target y,Value m u q y v',
  'Total m u q,Live m u,Changed m u q y a b,Target y',
  'Direct m u q,Mediate q,Live m u,Test q,Target y,Zero z,Value m u z y a,!Locked m u q y a',
  'Indirect m u q,Mediate q,Answer m u q v,Target y,!Locked m u q y v',
  'Effect q,Total m u q',
  'Unchanged q,Answer m u q v,Target y,Zero z,Value m u z y v'
],[
  'Rejected m,Model m,!Survives m',
  'Withdrawn q x v,LostSupport q x v,!Recomputed q x v',
  'Consensus q x v,Recomputed q x v,!Disagrees q x v',
  'Inconsistent,Zero z,!Some',
  'D m u q,Direct m u q,!Indirect m u q',
  'I m u q,Indirect m u q,!Direct m u q',
  'Both m u q,Direct m u q,Indirect m u q',
  'Neither m u q,Mediate q,Answer m u q v,!Direct m u q,!Indirect m u q',
  'Possible q,Earlier q,Effect q',
  'Necessary q,Earlier q,Effect q,!Unchanged q',
  'Absent q,Earlier q,Some,!Effect q',
  'PossibleValue q v,Answer m u q v'
],[
  'Kind q k,D m u q,LabelD k','Kind q k,I m u q,LabelI k',
  'Kind q k,Both m u q,LabelBoth k','Kind q k,Neither m u q,LabelNone k',
  'Different q v,Answer m u q v,Live n w,!Answer n w q v'
],[
  'Certain q v,PossibleValue q v,!Different q v',
  'Ambiguous q,Kind q a,Kind q b,!Equal a b'
],[
  'Verdict q k,Kind q k,!Ambiguous q'
]])

export function causes(view,spec,{target,queries,times=[],at}){
  const variables=spec.models[0].laws.map(t=>t.x)
  if(!variables.includes(target))throw Error('cible')
  const Scenario=[[0],...names(queries.map(q=>q.id))],Force=[],replace=[],Hold=[],Event=[]
  if(new Set(times).size!==times.length)throw Error('dates')
  for(const {id,set={},change=[],lock=[],time} of queries){
    const changed=[...Object.keys(set),...change.map(t=>t.x)]
    names([...changed,...lock])
    if(lock.some(x=>!variables.includes(x)||x===target))throw Error('médiateur')
    for(const [x,v] of Object.entries(set))Force.push([id,x,v])
    for(const t of change)replace.push([id,t])
    for(const x of lock)Hold.push([id,x])
    if(time!==undefined){
      if(!times.includes(time)||!times.includes(at))throw Error('date')
      Event.push([id,time])
    }
  }
  const actual=calculate(spec,{Scenario,Force,replace})
  const {Evidence,Experiment}=view.tables('Evidence Experiment')
  for(const [,q] of Experiment)if(!queries.some(t=>t.id===q))throw Error('expérience inconnue')
  const {Zero,Value}=take(actual,'Zero Value')
  const locked=Hold.length?calculate(spec,{Scenario,Force,replace,Pin:clamp({Hold,Zero,Value})('Pin')}):actual
  const labels=['direct','mediated','both','none']
  const proof=compare({...take(actual,'Model Context Scenario Parent Variable'),Zero,Value,Locked:locked('Value'),Evidence,Experiment,
    Mediate:queries.filter(q=>q.lock!==undefined).map(q=>[q.id]),Tick:times.map((t,i)=>[i,i+1]),
    Event,Next:times.slice(1).map((t,i)=>[times[i],t]),When:at===undefined?[]:[[at]],Target:[[target]],
    LabelD:[[labels[0]]],LabelI:[[labels[1]]],LabelBoth:[[labels[2]]],LabelNone:[[labels[3]]],
    Equal:labels.map(k=>[k,k])})
  return {actual,locked,proof}
}
