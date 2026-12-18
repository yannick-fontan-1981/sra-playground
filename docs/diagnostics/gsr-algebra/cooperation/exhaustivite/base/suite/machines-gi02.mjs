import {program} from './strates.mjs'
import {range} from './reductions.mjs'
import {graphProof} from './chemins-gi02.mjs'
import {fixed,index,key} from './fixes-gi02.mjs'

export function model({size,actions,responses,initial,goals=[],safe}){
  if(!Number.isSafeInteger(size)||size<=0||!initial.length)throw Error('modèle vide')
  const allowed=range(size)
  return graphProof({size,allowed,actions,responses,initial,goals,safe:safe??allowed})
}
export const take=(p,s)=>Object.fromEntries(s.split(' ').map(k=>[k,p(k)]))

const pairs=program([[
  'Self x x,Vertex x',
  'Pair x y,Vertex x,Vertex y',
  'Same x y,Output x o,Output y o',
  'Test x y a u,Pair x y,Edge x a u',
  'Has x a,Edge x a u'
],[
  'Mismatch x y,Pair x y,!Same x y',
  'Incomplete x a,Vertex x,Action a,!Has x a',
  'Competing x a,Edge x a u,Edge x a v,!Self u v',
  'Gap,Incomplete x a','Gap,Competing x a'
]])
const classes=program([[
  'Eq x y,P x y k,Greatest k',
  'Separated x y,P x y k,Excluded k',
  'Earlier x y,Next x y','Earlier x z,Earlier x y,Next y z',
  'Smaller x,Eq x y,Earlier y x',
  'Accessible x,Reached s x',
  'Suffix x y a u v,P x y k,Choice b k m,TestKey x y a u m,Edge y a v',
  'Suffix x y a u v,P x y k,Choice b k m,TestKey y x a v m,Edge x a u',
  'Challenge x y a u,P x y k,Choice b k m,TestKey x y a u m',
  'Challenge y x a v,P x y k,Choice b k m,TestKey y x a v m',
  'Reply x y a u v,TestKey x y a u m,Edge y a v,Eq u v,Eq x y',
  'Diff x,Eq x y,Earlier x y','Diff x,Smaller x',
  'Hidden,Diff x',
  'Unreachable s x,Initial s,Vertex x,!Reached s x',
  'Partial s,Unreachable s x',
  'DeterministicTotal,Mode z,!Gap'
],[
  'Representative x r,Eq x r,!Smaller r',
  'ClassEdge r a t,Representative x r,Edge x a y,Representative y t',
  'ClassOutput r o,Representative x r,Output x o',
  'Memory x r,DeterministicTotal,Accessible x,Representative x r',
  'MemoryState r,Memory x r',
  'MemoryEdge r a t,Memory x r,Edge x a y,Memory y t',
  'ControlsAll s,Initial s,!Partial s',
  'Observable,DeterministicTotal,!Hidden',
  'DistinguishingStep x y a u v,DeterministicTotal,Suffix x y a u v'
]])
export function behavior(spec){
  const p=model(spec)
  if(!p('Closed').length)return {status:'unknown',p}
  const {observations}=spec
  if(observations.length!==spec.size||!Array.from(observations).every(o=>typeof o==='string'))
    throw Error('observation manquante')
  const Output=observations.map((o,x)=>[x,o])
  const wiring=pairs({...take(p,'Vertex Action Edge'),Output})
  const P=wiring('Pair').map(([x,y])=>[x,y,key('pair',x,y)])
  const TestKey=wiring('Test').map(row=>[...row,key('test',...row)])
  const mismatch=key('false'),wires=[]
  for(const [x,y] of wiring('Mismatch'))wires.push([key('pair',x,y),mismatch])
  for(const [x,y,a,u,k] of TestKey)wires.push([key('pair',x,y),k],[key('pair',y,x),k])
  const children=index(wires),outputs=index(p('Edge').map(([y,a,v])=>[key(y,a),v]))
  const f=fixed([[mismatch,'or',[]],
    ...P.map(([x,y,k])=>[k,'and',children(k).flat()]),
    ...TestKey.map(([x,y,a,u,k])=>[k,'or',outputs(key(y,a)).map(([v])=>key('pair',u,v))])
  ],{ranked:true})
  const proof=classes({...take(p,'Vertex Mode Next Edge Initial Reached'),...take(f,'Greatest Excluded Choice'),
    P,TestKey,Output,Gap:wiring('Gap')})
  return {status:'complete',p,wiring,proof,f}
}

const plan=program([[
  'Stop x,Vertex x,Goal x',
  'Play x,Vertex x,!Goal x',
  'Enabled x a,Play x,Safe x,Edge x a y'
]])
const policy=program([[
  'Won x,State x g,Least g',
  'Delay z i,Zero z,Tick z i',
  'Delay b k,Delay a i,Next a b,Tick i j,Tick j k',
  'WorstTime x d,State x g,Rank p g i,Positive p,Delay d i',
  'Choose x a,State x g,Choice p g k,Positive p,Option x a k'
],[
  'Lost x,State x g,!Won x',
  'Reply x a y,Lost x,Option x a k,Edge x a y,Lost y'
]])
export function strategy(spec){
  const p=model(spec)
  if(!p('Closed').length)return {status:'unknown',p}
  const w=plan(take(p,'Vertex Edge Safe Goal'))
  const State=p('Vertex').map(([x])=>[x,key('state',x)])
  const Option=w('Enabled').map(([x,a])=>[x,a,key('option',x,a)])
  const choices=index(Option),outputs=index(p('Edge').map(([x,a,y])=>[key(x,a),y]))
  const f=fixed([
    ...w('Stop').map(([x])=>[key('state',x),'and',[]]),
    ...w('Play').map(([x])=>[key('state',x),'or',choices(x).map(([,k])=>k)]),
    ...Option.map(([x,a,k])=>[k,'and',outputs(key(x,a)).map(([y])=>key('state',y))])
  ],{ranked:true})
  const proof=policy({State,Option,...take(p,'Edge Next Zero'),...take(f,'Least Rank Choice Tick'),Positive:[[1]]})
  return {status:'complete',p,proof,f}
}
