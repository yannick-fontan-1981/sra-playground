import {program} from './strates.mjs'
import {names} from './archive.mjs'
import {fixed,key,index} from './fixes-gi02.mjs'
import {training} from './sources-gi05.mjs'

const explain=program([[
  'True x,Fact x g,Least g',
  'Possible x,Fact x g,Greatest g',
  'Fired h r,Head r h,Gate r g,Least g',
  'Arc h p,Head r h,Body r p',
  'Path x y,Arc x y','Path x z,Path x y,Arc y z',
  'Cycle x,Path x x',
  'Live h p,Head r h,Gate r g,Greatest g,Body r p',
  'Walk x y,Live x y','Walk x z,Walk x y,Live y z',
  'Link h p,Fired h r,Body r p',
  'Proof x x,True x','Proof x z,Proof x y,Link y z',
  'Alternative x r,Proof x y,Fired y r',
  'Document x i,Proof x y,Train i y',
  'Leaf x o,Document x i,Support i o',
  'Assumed x y,Proof x y,Assume y',
  'Above x y,Higher x y','Above x z,Above x y,Higher y z',
  'Invalid,Above x x',
  'Applies x s v,Argument x s v,True x',
  'Beats x y,Applies x s v,Applies y s u,Above x y',
  'Beaten y,Beats x y',
  'Self v v,Argument x s v'
],[
  'Unsupported x,Fact x g,!True x',
  'Circular x,Walk x x,!True x',
  'Unfounded x,Possible x,!True x',
  'Missing r p,Body r p,!True p',
  'Obstacle x x,Unsupported x',
  'Obstacle x p,Obstacle x h,Head r h,Missing r p',
  'Blocked x r p,Obstacle x h,Head r h,Missing r p',
  'Wins x s v,Applies x s v,!Beaten x,!Invalid',
  'Conflict s,Wins x s v,Wins y s u,!Self u v',
  'Decisive x y,Compare x y,True x,Unsupported y',
  'ExtraLeaf x y o,Compare x y,Leaf x o,!Leaf y o',
  'ExtraRule x y r,Compare x y,Alternative x r,!Alternative y r',
  'ExtraDoc x y i,Compare x y,Document x i,!Document y i'
],[
  'Verdict s v,Wins x s v,!Conflict s',
  'ExtraBlock x y r p,Compare x y,Blocked x r p,!Blocked y r p'
]])
// Les règles de fond et leur vocabulaire sont indépendants du corpus réservé.
export function derive({facts,rules,arguments:args=[],higher=[],compare=[]},{Train,Support},assume=[]){
  const Fact=names(facts).map(([x])=>[x,key('f',x)])
  const Head=[],Gate=[],Body=[],equations=[['top','and',[]]],wires=[]
  const domain=new Set(facts)
  function check(x){if(!domain.has(x))throw Error('fait inconnu')}
  names(rules.map(([r])=>r))
  for(const [r,h,body] of rules){
    check(h)
    const g=key('r',r)
    Head.push([r,h]);Gate.push([r,g]);wires.push([h,g])
    equations.push([g,'and',body.map(x=>{
      check(x);Body.push([r,x]);return key('f',x)
    })])
  }
  const Assume=names(assume)
  for(const [,x] of Train){check(x);wires.push([x,'top'])}
  for(const [x] of Assume){check(x);wires.push([x,'top'])}
  for(const [x] of args)check(x)
  for(const pair of compare)pair.forEach(check)
  const inputs=index(wires)
  for(const [x,g] of Fact)equations.push([g,'or',inputs(x).flat()])
  const f=fixed(equations)
  return explain({Fact,Gate,Head,Body,Train,Support,Assume,Least:f('Least'),Greatest:f('Greatest'),
    Argument:args,Higher:higher,Compare:compare.flatMap(([x,y])=>[[x,y],[y,x]])})
}

export function revise(view,policy,theory){
  return derive(theory,training(view,policy))
}
