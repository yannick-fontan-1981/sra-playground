// B201. U01. Une procédure apprise est une suite de rôles et une mémoire
// de transitions élémentaires. Les variables libres sont les rôles de commande.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {guard} from './flux-ga05.mjs'
import {ticks} from './correspondances-gi01.mjs'
import {take} from './machines-gi02.mjs'
import {channel,interact,journal} from './essais-ga08.mjs'

const simulate=program([[
  'Command i j a,Step i j r,Bind r a',
  'At z x,Start x,Zero z',
  'Pred j a v,At i x,Command i j a,Memory x a v y',
  'At j y,At i x,Command i j a,Memory x a v y',
  'EndState x,Last n,At n x',
  'Reached,EndState x,Goal x',
  'ModeOK,Mode m,Learned m'
],[
  'Plan i a v,Reached,ModeOK,Pred i a v',
  'Unknown,Ready,!Reached','DifferentMode,Ready,!ModeOK'
]])
const compile=program([[
  'Step j b u,Plan j a v,Action a b,Signal v u',
  'Present j,Step j b u',
  'Same,Mode m,ExpectedMode m,Start x,ExpectedStart x',
  'Reused,Session e,Prior e'
],[
  'Gap j,Next i j,!Present j',
  'Invalid,Gap j','Invalid,Reused','Invalid,Ready,!Same'
],[
  'Allowed,Ready,!Invalid'
]])
const execute=program([[
  'Valid z,Zero z',
  'Valid j,Valid i,Next i j,Step j a v,Read j a v',
  'Observed j,Read j a v',
  'Fail j,Next i j,Valid i,Step j a v,Read j a w,!Step j a w',
  'Complete,Valid n,Last n'
],[
  'Request a,Allowed,Valid i,Next i j,Step j a v,!Observed j',
  'Forecast a v,Request a,Valid i,Next i j,Step j a v,!Observed j'
]])
const seal=program([[
  'Confirmed,Complete,Validated,Allowed',
  'Disproved j,First j a b,Allowed'
]])
function dictionary(rows){
  names(rows.map(([x])=>x));names(rows.map(([,x])=>x))
  return rows
}
function run(io,template,{actions,signals,limit},prior=[]){
  const {mode,start,session}=channel(io)
  const {length,plan}=template,Next=ticks(length)
  const translation=compile({Next,Plan:plan,Action:dictionary(actions),Signal:dictionary(signals),
    Mode:[[mode]],ExpectedMode:[[template.mode]],Start:[[start]],ExpectedStart:[[template.start]],
    Session:[[session]],Prior:prior,Ready:[[]]})
  const packet={...take(translation,'Step Allowed'),Next,Zero:[[0]],Last:[[length]]}
  const trial=interact(io,{menu:actions.map(([,b])=>[b,1]),limit},Read=>execute({...packet,Read}))
  const trace=journal(trial)
  const checked=guard(trace,{plan:session,length})
  const receipt=seal({Complete:trial.proof('Complete'),Validated:checked('Complete'),
    First:checked('First'),Allowed:translation('Allowed')})
  return {...trial,template,translation,checked,receipt,trace}
}

export function perform(io,{mode,steps,bindings,memory,goal,...options}){
  const {start}=channel(io)
  if(!steps.length)throw Error('procédure vide')
  names(bindings.map(([r])=>r))
  const pairs=new Set()
  for(const [x,a,v,y] of memory){
    const key=JSON.stringify([x,a])
    if(pairs.has(key))throw Error('mémoire non fonctionnelle')
    pairs.add(key)
  }
  const prediction=simulate({Mode:[[io.mode]],Learned:[[mode]],Start:[[start]],Goal:[[goal]],Bind:bindings,
    Step:steps.map((r,i)=>[i,i+1,r]),Memory:memory,Zero:[[0]],Last:[[steps.length]],Ready:[[]]})
  const plan=Object.freeze(prediction('Plan').map(r=>Object.freeze([...r])))
  const template=Object.freeze({mode,start,length:steps.length,plan})
  return {...run(io,template,options),prediction}
}

// X02. Le rejeu ne reçoit que le plan scellé. Aucun accès à la mémoire d'apprentissage.
export function replay(io,original,options){
  return run(io,original.template,options,[[original.meta.session]])
}

// AA10. Une famille de relectures porte sur le même cas figé.
const revise=program([[
  'Support e,Confirmed e',
  'Withdraw,Disproved e i',
  'Any,Support e'
],[
  'Retained,Any,!Withdraw',
  'Pending,Ready,!Any,!Withdraw',
  'Stored i a v,Retained,Plan i a v'
]])
export function retain(original,...replays){
  const Confirmed=[],Disproved=[]
  for(const run of [original,...replays]){
    if(run.template!==original.template)throw Error('cas différent')
    const e=run.meta.session
    for(const [] of run.receipt('Confirmed'))Confirmed.push([e])
    for(const [i] of run.receipt('Disproved'))Disproved.push([e,i])
  }
  return revise({Confirmed,Disproved,Ready:[[]],Plan:original.template.plan})
}
