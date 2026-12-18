// B201. J11, T03, T07. Un essai par condition, réinitialisation attestée.
import {program} from './strates.mjs'
import {take} from './machines-gi02.mjs'
import {different} from './termes.mjs'
import {masks,interrupted} from './logique-gi01.mjs'
import {arithmetic,natural,scale} from './echelle-ga06.mjs'
import {factorSets,classifyRoles} from './roles-ga07.mjs'
import {interact} from './essais-ga08.mjs'

const sample=program([[
  'Measured a v,Read i a v',
  'Seen a,Measured a v',
  'Invalid,Measured a v,!Allowed v,Restricted'
],[
  'Gap a,Arm a,!Seen a','Missing,Gap a',
  'Request a,Gap a,!Invalid',
  'Forecast a v,Request a,Allowed v'
],[
  'Complete,Ready,!Missing,!Invalid'
]])
function collect(io,menu,limit,allowed){
  const base={Arm:menu.map(([a])=>[a]),Allowed:allowed??[],Restricted:allowed?[[]]:[],Ready:[[]]}
  return interact(io,{menu,limit,reset:true},Read=>sample({...base,Read}))
}

const compare=program([[
  'Spontaneous x y,Initial x,Passive a,Measured a y,!Initial y',
  'WaitEffect x y,Passive a,Wait b,Measured a x,Measured b y,!Measured a y',
  'ActionEffect x y,Wait a,Act b,Measured a x,Measured b y,!Measured a y',
  'AgainstPassive x y,Passive a,Act b,Measured a x,Measured b y,!Measured a y',
  'Same a b,Measured a x,Measured b x'
]])
export function contrast(io,{initial,action,window,limit=3}){
  if(!natural(window))throw Error('durée nulle')
  const menu=[['passive',1,{window}],['wait',1,{window}],['act',1,{window,action}]]
  const trial=collect(io,menu,limit)
  const effects=compare({Measured:trial.proof('Measured'),Initial:[[initial]],Passive:[['passive']],Wait:[['wait']],Act:[['act']]})
  return {...trial,effects}
}

// Diff(l,h) = Diff(l+x,h) - Diff(l,h-x). Deux rails pour les sommes signées.
const differences=program([[
  ...arithmetic,
  'Result h v,Code h a,Measured a v,Allowed v',
  'Input m u h x v,Model m,Context u,Output x,Complete,Result h v',
  'Sum h h v z,Result h v,Positive v,Zero z',
  'Sum h h z d,Result h v,Negative v d,Zero z',
  'Split l h i j,Strict l h,Raise l x i,Raise j x h',
  'Sum l h p n,Split l h i j,Sum i h a b,Sum l j c d,Add a d p,Add b c n',
  'Delta l h v,Strict l h,Sum l h p n,Add n v p',
  'Delta l h v,Strict l h,Sum l h p n,Add p d n,Negative v d',
  'Effect l x h v,Raise l x h,Delta l h v',
  'Interaction l h v,Delta l h v,Split l h i j,Strict i h'
]])
export function factorial(io,{factors,limit,bound=1},budget=4096){
  const m=masks(factors,budget)
  if(!m)return interrupted
  const levels=b=>factors.map(x=>[x,b])
  const Diff=different(factors)
  const sets=factorSets({...m,Diff,Off:levels(0),On:levels(1)})
  const Code=m.Case.map(([h])=>[h,String(h)])
  const vectors=new Map(Code.map(([h])=>[h,[]]))
  for(const [h,x,b] of sets('Force'))vectors.get(h).push([x,b])
  const menu=Code.map(([h,a])=>[a,1,vectors.get(h)])
  const {Unit:Positive}=scale(bound)
  const {Inc,Unit,Zero}=scale(bound*menu.length)
  const Negative=Unit.slice(1).map(([d])=>[-d,d])
  const allowed=[...Positive,...Positive.slice(1).map(([d])=>[-d])]
  const trial=collect(io,menu,limit,allowed)
  const Output=[['y']]
  const effects=differences({Code,Inc,Unit,Zero,Negative,Positive,Raise:sets('Add'),Strict:sets('Strict'),
    ...take(trial.proof,'Measured Complete Allowed'),Model:[['trial']],Context:[['fixed']],Output})
  const roles=classifyRoles({...take(sets,'Strict Add'),Diff,Output,Goal:[[1]],Value:effects('Input')})
  return {...trial,effects,roles,sets}
}
