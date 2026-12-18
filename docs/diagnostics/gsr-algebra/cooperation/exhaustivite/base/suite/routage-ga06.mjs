// B195. W05. Chaque code choisit des apports hypothétiques et des capacités.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {masks,interrupted} from './logique-gi01.mjs'
import {foldRules} from './couverture.mjs'

const route=program([[
  'In h x,Mask h x b,One b','Out h x,Mask h x b,Zero b',
  'Assume h p,In h x,Supply x p',
  'Use h c,In h x,Module x c',
  'Fact h p,Case h,Known p',
  'Fact h p,Assume h p',
  'Start h c z,Use h c,Zero z',
  'Pass h c j,Require c j p,Fact h p',
  ...foldRules('Prefix','h c','Start','Step c','Pass'),
  'Fires h c,Prefix h c n,End c n',
  'Fact h p,Fires h c,Produces c p',
  'Solves h,Fact h p,Ask p',
  'Possible,Solves h',
  'Needs c p,Require c j p,!Known p',
  'Waiting c,Needs c p',
  'Extra h k,Assume h p,Supply x p,Out k x',
  'More h k,Use h c,Module x c,Out k x'
],[
  'Inferior h,Solves h,Solves k,Extra h k,!Extra k h',
  'Inferior h,Solves h,Solves k,More h k,!More k h,!Extra h k,!Extra k h',
  'Impossible,Ask p,!Possible'
],[
  'Route h,Solves h,!Inferior h',
  'Request h p,Route h,Assume h p',
  'Call h c,Route h,Use h c,!Waiting c',
  'Depends h c p,Route h,Use h c,Needs c p',
  'Provides h c p,Route h,Fires h c,Produces c p'
]])
export function dispatch({known,question,inputs=[],modules},budget=4096){
  names(inputs);names(modules.map(m=>m.id))
  const Supply=inputs.map(p=>['+'+p,p]),Module=modules.map(({id})=>['@'+id,id])
  const m=masks([...Supply,...Module].map(([x])=>x),budget)
  if(!m)return interrupted
  const Step=[],End=[],Require=[],Produces=[]
  for(const {id,needs,gives} of modules){
    names(needs);names(gives)
    needs.forEach((p,i)=>{Step.push([id,i,i+1]);Require.push([id,i+1,p])})
    End.push([id,needs.length])
    gives.forEach(p=>Produces.push([id,p]))
  }
  return {status:'complete',proof:route({...m,Supply,Module,Step,End,Require,Produces,
    Known:names(known),Ask:[[question]]})}
}

// Y08 et Z12. Une interdiction explicite l'emporte sur une permission.
const policy=program([[
  'Possible a,Result a y',
  'Conflict a,Permit a,Ban a',
  'Authorized a,Permit a,!Ban a',
  'Unspecified a,Option a,!Permit a,!Ban a',
  'Breach a y p,Result a y,Due p,!Holds y p',
  'Unsafe a y p,Result a y,Hard p,!Holds y p',
  'Violates a,Breach a y p',
  'Risk a,Unsafe a y p',
  'Above a b,Prefer a b','Above a c,Above a b,Prefer b c',
  'Cycle a,Above a a'
],[
  'Unavailable a,Option a,!Possible a',
  'Denied a,Possible a,!Authorized a',
  'Legal a,Possible a,Authorized a,!Violates a',
  'Admissible a,Legal a,!Risk a',
  'Dominated a,Admissible a,Admissible b,Above b a',
  'Feasible,Admissible a',
  'Consistent,Legal a',
  'InvalidOrder,Cycle a'
],[
  'Choose a,Admissible a,!Dominated a,!InvalidOrder',
  'NoLegal,Ready,!Consistent',
  'Impossible,Ready,!Feasible'
]])
export function norms({options,results,permit=[],ban=[],due=[],hard=[],holds=[],prefer=[]}){
  if([...permit,...ban,...results.map(([a])=>a),...prefer.flat()].some(a=>!options.includes(a)))throw Error('option')
  return policy({Option:names(options),Result:results,Permit:names(permit),Ban:names(ban),
    Due:names(due),Hard:names(hard),Holds:holds,Prefer:prefer,Ready:[[]]})
}
