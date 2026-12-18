// B198. Toutes les parties sont engendrées avant la comparaison avec le rôle source.
import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {different} from './termes.mjs'
import {masks,order,strict,interrupted} from './logique-gi01.mjs'
import {calculate} from './mecanismes-ga07.mjs'
import {take} from './machines-gi02.mjs'

const build=program([[
  ...order,
  'Force h x v,In h x,On x v',
  'Force h x v,Out h x b,Off x v',
  'Nonempty h,In h x',
  'Extra h k x,Out h x b,In k x',
  'Many h k,Extra h k x,Extra h k y,Diff x y'
],[
  strict,
  'Add h x k,Extra h k x,!Outside h k,!Many h k',
  'Empty h,Case h,!Nonempty h',
  'Composite h,In h x,In h y,Diff x y'
]])
const classify=program([[
  'Response m u h v,Value m u h x v,Output x',
  'Success m u h,Response m u h v,Goal v',
  'Square h x y l r k,Add h x l,Add h y r,Add l y k,Diff x y',
  'Dominated m u k,Success m u h,Strict h k,Success m u k'
],[
  'Minimal m u h,Success m u h,!Dominated m u h',
  'Joint m u h x y,Square h x y l r k,Success m u k,!Success m u h,!Success m u l,!Success m u r',
  'Substitute m u h x y,Square h x y l r k,Success m u k,Success m u l,Success m u r,!Success m u h'
]])
export function combinations(spec,{controls,output,goal},budget=4096){
  const ids=controls.map(([x])=>x)
  names(ids)
  if(controls.some(([x,a,b])=>a===b))throw Error('deux niveaux requis')
  const m=masks(ids,budget)
  if(!m)return interrupted
  const sets=build({...m,Diff:different(ids),Off:controls.map(([x,a])=>[x,a]),On:controls.map(([x,a,b])=>[x,b])})
  const run=calculate(spec,{Scenario:m.Case,Force:sets('Force')})
  if(!run('Variable').some(([x])=>x===output))throw Error('sortie')
  const proof=classify({...take(sets,'Strict Add'),Diff:different(ids),Value:run('Value'),Output:[[output]],Goal:[[goal]]})
  return {status:'complete',sets,run,proof}
}
const map=program([[
  'Ref u b v,Source m u b x v,Signal x',
  'Rest u v,Ref u b v,Zero b',
  'Activated u v,Ref u b v,One b',
  'OffMismatch m,Rest u v,Model m,Empty e,!Response m u e v',
  'OnMismatch m h u,Activated u v,Model m,Scenario h,!Response m u h v'
],[
  'Contrast u,Activated u v,!Rest u v',
  'Failed m h,OnMismatch m h u'
],[
  'Align m h,Model m,Scenario h,Contrast u,!OffMismatch m,!Failed m h',
  'Redundant m h,Align m h,Align m k,Strict k h'
],[
  'Minimal m h,Align m h,!Redundant m h',
  'Mechanism m h,Minimal m h,Composite h',
  'Removal m h x k u,Minimal m h,Add k x h,OnMismatch m k u',
  'Found m,Minimal m h'
],[
  'None m,Model m,!Found m'
]])
// Les identifiants des contextes expriment la correspondance entre univers.
export function analogy(target,{source,control,signal}){
  if(!target.proof)return interrupted
  const [x,off,on]=control
  if(source.models.length!==1||off===on)throw Error('source')
  const run=calculate(source,{Scenario:[[0],[1]],Force:[[0,x,off],[1,x,on]]})
  if(!run('Variable').some(([p])=>p===signal))throw Error('signal')
  const ids=new Set(run('Context').map(([u])=>u))
  if(target.run('Context').length!==ids.size||target.run('Context').some(([u])=>!ids.has(u)))throw Error('alignement')
  return {status:'complete',proof:map({...take(target.sets,'Strict Empty Composite Add'),
    ...take(target.run,'Model Scenario'),Response:target.proof('Response'),Source:run('Value'),
    Signal:[[signal]],Zero:[[0]],One:[[1]]})}
}

export {build as factorSets,classify as classifyRoles}
