// B219. E23-07 et E23-08.
import {program} from './strates.mjs'
import {theories} from './clauses-ga03.mjs'
import {names} from './archive.mjs'
import {interrupted} from './logique-gi01.mjs'
import {binaryCircuit,signs} from './ratios-binaires.mjs'
import {observe} from './canaux-ga09.mjs'

const scrutin=program([[
  'Model h,World h,Legal h',
  'Mismatch i h,Ballot i x v,Model h,!Bit h x v',
  'Major x b,Vote x q,More q,One b','Major x b,Vote x q,Less q,Zero b',
  'Tie x,Vote x q,Equal q',
  'Miss h x,Model h,Major x b,!Bit h x b',
  'Disagrees h,Miss h x'
],[
  'Valid i,Voter i,Model h,!Mismatch i h',
  'Extension h,Model h,!Disagrees h','Coherent,Extension h'
],[
  'Invalid i,Voter i,!Valid i','Incoherent,Ready,!Coherent'
]])
const repair=program([[
  'Lost i,Compare i j p q,More p','Lost j,Compare i j p q,Less p',
  'Lost i,Compare i j p q,Equal p,More q','Lost j,Compare i j p q,Equal p,Less q'
],[
  'Chosen i,Model i,!Lost i','Result i x v,Chosen i,Bit i x v'
]])
export function judgment({variables,clauses,ballots,priority},budget=4096){
  names(priority)
  if(!ballots.length||priority.some(x=>!variables.includes(x)))throw Error('scrutin')
  const t=theories(variables,[{id:'hard',clauses}],budget)
  if(!t)return interrupted
  const c=binaryCircuit(),Voter=[],Ballot=[]
  ballots.forEach((row,i)=>{
    if(row.length!==variables.length||row.some(b=>![0,1].includes(b)))throw Error('bulletin')
    Voter.push([i]);row.forEach((b,k)=>Ballot.push([i,variables[k],b]))
  })
  const count=(b,k)=>c.sum(ballots.filter(row=>row[k]===b).map(()=>c.word('1')))
  const Vote=variables.map((x,k)=>[x,c.ask(count(1,k),count(0,k))])
  const proof=scrutin({World:t.World,Legal:t.db('Model').map(([,h])=>[h]),Voter,Ballot,Bit:t.Bit,
    Vote,...signs(c.run().order),One:[[1]],Zero:[[0]],Ready:[[]]})
  if(proof('Invalid').length)return {status:'invalid',proof}
  const d=binaryCircuit(),Compare=[]
  const costs=proof('Model').map(([h])=>[h,...[true,false].map(first=>d.sum(proof('Miss')
    .filter(([i,x])=>i===h&&priority.includes(x)===first).map(()=>d.word('1'))))])
  costs.forEach(([i,a,b],k)=>costs.slice(0,k).forEach(([j,x,y])=>Compare.push([i,j,d.ask(a,x),d.ask(b,y)])))
  const choice=repair({Model:proof('Model'),Bit:t.Bit,Compare,...signs(d.run().order)})
  return {status:'complete',proof,choice}
}

const policy=program([[
  'Act s a,Test s q,More q,First a','Act s b,Test s q,Less q,Second b',
  'Act s x,Test s q,Equal q,Tie x',
  'Possible s,Weight s q,More q',
],[
  'Different,Possible s,Possible t,Act s x,!Act t x',
  'Chosen a,Possible s,Act s a'
],[
  'Cascade a,Chosen a,!Different'
]])
// Deux états. L'action cherche à deviner l'état. Signaux privés iid conditionnellement.
export function cascade({states,prior,signals,weights,tie,observations}){
  if(names(states).length!==2||!names(signals).length||!states.includes(tie)||prior.length!==2||
    weights.length!==2||weights.some(w=>w.length!==signals.length)||
    observations.some(a=>!states.includes(a)))throw Error('canal')
  const pos=xs=>xs.some(x=>x.includes('1'))&&xs.every(x=>/^[01]+$/.test(x))
  if(!pos(prior)||!weights.every(pos))throw Error('masses')
  let publicMass=prior
  const trace=[]
  for(const reading of observations){
    const c=binaryCircuit(),rows=weights.map(w=>w.map(c.word)),sums=rows.map(c.sum)
    const Weight=[],Test=[]
    signals.forEach((s,k)=>{
      const [x,y]=rows.map((row,i)=>c.times(c.times(c.word(publicMass[i]),row[k]),sums[1-i]))
      Test.push([s,c.ask(x,y)]);Weight.push([s,c.ask(c.plus(x,y),c.zero)])
    })
    const proof=policy({Test,Weight,...signs(c.run().order),First:[[states[0]]],Second:[[states[1]]],Tie:[[tie]]})
    const law=proof('Act').flatMap(([s,a])=>states.map((x,i)=>[x,a,weights[i][signals.indexOf(s)]]))
    const r=observe({priors:states.map((x,i)=>[x,publicMass[i]]),signals:states,reading,law,
      support:states.flatMap(x=>states.map(a=>[x,a]))})
    trace.push({proof,reading,posterior:r.posterior})
    if(r.proof('Impossible').length)return {status:'impossible',trace}
    publicMass=states.map(x=>r.posterior.find(([y])=>x===y)[1].replace(/^0+(?=.)/,''))
  }
  return {status:'complete',trace,publicMass}
}
