// D07, L07. Le squelette (identité, provenance, arguments) est commun aux codes.
import {program} from './strates.mjs'
import {synthesize} from './synthese-gi04.mjs'
import {geometry} from './reperes-ga01.mjs'
import {minimize,cardinal} from './contraintes-ga01.mjs'
import {take} from './machines-gi02.mjs'

const corrections=program([[
  'Exception h i v,Tree h n,Observed i v,!Value h i v',
  'Symbol h i a,Tree h n,Digit h i a,Lt i n',
  'Symbol h n a,Tree h n,Digit h n a'
]])
const restore=program([[
  'Mismatch h,Tree h n,Code i x,!Digit h i x',
  'Override i,Patch i v'
],[
  'Output i v,Patch i v',
  'Output i v,Tree h n,Length n,!Mismatch h,Value h i v,!Override i'
]])
const queries=(grammar,skeleton,budget)=>synthesize({...grammar,
  examples:skeleton.map(({args})=>({kind:'query',args}))},budget)
export function compress(view,grammar,budget){
  const data=view.tables('Datum').Datum,Observed=[],skeleton=[]
  const source=new Map(view.p('Source')),origin=new Map(view.p('OriginOf').map(([i,...meta])=>[i,meta]))
  for(const [i,[id,...tuple]] of data.entries()){
    if(tuple.length!==grammar.arity+1)throw Error('donnée')
    Observed.push([i,tuple.pop()])
    skeleton.push({id,source:source.get(id),origin:origin.get(id),args:tuple})
  }
  const r=queries(grammar,skeleton,budget)
  if(!r.proof)return r
  const p=corrections({...take(r.proof,'Digit Tree Value Lt'),Observed})
  const c=geometry(),size=rs=>c.scalar([cardinal(rs),'1'])
  const gates=[['literal',c.add(c.one,size(data))]],packets=new Map()
  packets.set('literal',{skeleton,literal:Observed.map(([,v])=>v)})
  const of=(key,h)=>p(key).filter(([k])=>k===h).map(([,i,x])=>[i,x])
  for(const [h,n] of p('Tree')){
    const patch=of('Exception',h),code=of('Symbol',h),s=size(patch)
    gates.push([h,c.add(c.add(c.one,c.one),c.add(c.scalar(n),c.add(s,s)))])
    packets.set(h,{skeleton,code,patch})
  }
  return {status:'complete',...minimize(c,gates),packets}
}
// Paquets issus de compress. Aucune valeur d'entraînement ne passe par la grammaire.
export function decode({skeleton,literal,code,patch},grammar,budget){
  let values=literal
  if(!literal){
    const r=queries(grammar,skeleton,budget)
    if(!r.proof)return r
    const p=restore({...take(r.proof,'Tree Digit Value'),Code:code,Length:[[code.length]],Patch:patch})
    const out=new Map(p('Output'))
    values=skeleton.map((_,i)=>out.get(i))
  }
  return {status:'complete',data:skeleton.map((row,i)=>({...row,value:values[i]}))}
}
