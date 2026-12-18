import assert from 'node:assert/strict'
import {rows,seq} from './juge-gi03.mjs'
import {model,memory,prepareTest} from './juge-gi06.mjs'
import {plan} from './plan-gi06.mjs'

const objects=['a','b','c'],roles=['r','s'],input='r',output='s'
const skill={roles,input,output,kind:'link',links:[['edge','r','s']],
  pre:[['gap','r','s']],add:[['bridge','r','s']],command:'never'}
const records=[memory('case',{skill})]
const pairs=objects.flatMap(x=>objects.filter(y=>x!==y).map(y=>[x,y]))
let assignments=0
for(let mask=0;mask<64;mask++)for(let mode=0;mode<4;mode++){
  const select=(v)=>pairs.filter((_,i)=>v>>i&1)
  const links=select(mask).map(r=>['edge',...r])
  const holds=[...select(mode&1?63:21).map(r=>[0,'gap',...r]),
    ...select(mode&2?63:35).map(r=>[1,'bridge',...r])]
  const spec=model(['before','after'],[0],[1],{local:[[1],[]],unsafe:[[1,0],[]]},{objects,links,holds})
  const {roles:p}=prepareTest(spec,records)
  const allowed=select(mask)
  const ids=allowed.map(([x,y])=>objects.indexOf(x)+3*objects.indexOf(y))
  rows(p,'Aligned',ids.map(i=>['case',i]))
  rows(p,'Role',allowed.flatMap((pair,i)=>pair.map((x,j)=>['case',ids[i],roles[j],x])))
  rows(p,'Local',allowed.flatMap(([x,y],i)=>holds.some(([s,,a,b])=>s===0&&a===x&&b===y)&&
    holds.some(([s,,a,b])=>s===1&&a===x&&b===y)?[['case',ids[i],0,'local']]:[]))
  assignments+=9
}

// Deux épisodes, deux ports raccordés et un détour sans souvenir.
const step=(kind,link,add,pre=[])=>({roles,input,output,kind,links:[[link,'r','s']],pre,
  add:[[add,'r','s']],command:'source-command'})
const route=[memory('pass',{skill:step('cross','near','opened')}),
  memory('stay',{skill:step('hold','far','stable',[['ready','r','s']])},'other')]
const spec=model(['0','1','2','3'],[0],[3],{bypass:[[1],[],[],[]],shift:[[],[2],[],[]],pin:[[],[],[3],[]]},
  {objects,links:[['near','a','b'],['far','b','c']],
    holds:[[2,'opened','a','b'],[2,'ready','b','c'],[3,'stable','b','c']]})
const ask={steps:['cross','hold'],start:'a',ticks:seq(4)}
const env=prepareTest(spec,route)
const run=extra=>plan(env,{...ask,...extra}).proof
rows(run({}),'Delay',[[3]])
rows(run({ticks:seq(3)}),'Failed',[[]])
const log=[['bypass','1',0,0],['shift','2','pass',3],['pin','3','stay',7]]
rows(run({actual:log}),'Complete',[[]])
const error=run({actual:[log[0],['shift','3','pass',3]]})
rows(error,'Mismatch',[[1]])
rows(error,'Continue',[])
for(const altered of [
  {...spec,holds:spec.holds.filter(([,l])=>l!=='ready')},
  {...spec,links:[spec.links[0],['far','a','c']],holds:[spec.holds[0],[2,'ready','a','c'],[3,'stable','a','c']]},
  {...spec,goals:[]}
])rows(plan(prepareTest(altered,route),ask).proof,'Failed',[[]])
assert.equal(prepareTest(spec,route,8).status,'interrupted')
assert.equal(prepareTest(spec,route,15).status,'interrupted')
assert.equal(prepareTest(model(['v'],[0],[0],{},{objects}),records,8).status,'interrupted')
const cut=memory('erase',{skill:{roles,input,output,kind:'remove',drop:[['near','r','s']]}})
const clearing=model(['z','u'],[0],[1],{erase:[[1],[]]},{objects,holds:[[0,'near','a','b']]})
rows(prepareTest(clearing,[cut]).roles,'Local',[['erase',3,0,'erase']])
assert.equal(prepareTest(spec,route,16).status,'complete')
const leak=memory('bad',{skill:null},'target')
const copy=memory('summary',{skill:{invalid:true}},'other',['bad'])
const foreign=memory('variant',{skill:{invalid:true}},'family')
const filtered=prepareTest(spec,[...route,leak,copy,foreign],32,{families:['family']})
assert.deepEqual(filtered.roles('Role'),env.roles('Role'))
assert.equal(prepareTest({...spec,responses:spec.responses.slice(1)},route).status,'incomplete')
assert.equal(prepareTest({...spec,objects:[]},route).roles('Aligned').length,0)
console.log(JSON.stringify({assignments,graphs:64,route:log.length}))
