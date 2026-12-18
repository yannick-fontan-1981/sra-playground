import assert from 'node:assert/strict'
import {replay,eliminate} from './noyau-ga03.mjs'
import {seq,rows} from './juge-gi03.mjs'
const f=id=>['fact',id],arrow=(a,b)=>['->',a,b],mp=(a,b)=>['mp',a,b]
const hyp=(x,t)=>['hyp',x,t],intro=(x,t,b)=>['intro',x,t,b],pair=(a,b)=>['pair',['*','A','A'],a,b]
const facts=[{id:'a',type:'A',issued:1,linear:true},{id:'b',type:'A',issued:0,linear:true},
  {id:'r',type:arrow('A','B'),issued:0}]
const term=mp(f('r'),f('a')),base={facts,term,goal:'B'}
const ticks=seq(6)
let histories=0
for(const read of ticks)for(const recorded of ticks)for(const decision of ticks){
  const trace={ticks,decision,reads:[['a',read],['r',0]],records:[[term,recorded]]}
  const z=replay({...base,trace})
  assert.equal(z.valid,read>=1&&read<recorded&&recorded<decision)
  if(z.valid)rows(z.proof,'Source',[[0,'r',0],[0,'a',read],[1,'r',0],[2,'a',read]])
  histories++
}
const trace={ticks,decision:5,reads:[['a',1],['r',0]],records:[[mp(f('r'),f('b')),3]]}
assert(!replay({...base,trace}).valid)
assert(!replay({...base,goal:'A'}).valid)
assert(!replay({...base,term:mp(f('a'),f('r'))}).valid)
assert(!replay({...base,term:hyp('h','B')}).valid)
const goal=arrow('A','A'),id=intro('h',goal,hyp('h','A'))
assert(replay({facts:[],term:id,goal}).valid)
assert(!replay({facts:[],term:intro('h',arrow('B','A'),hyp('h','A')),goal:arrow('B','A')}).valid)
assert(!replay({facts:[],term:intro('h',goal,hyp('x','A')),goal}).valid)
assert(!replay({facts:[],term:intro('h',goal,hyp('h','B')),goal}).valid)
assert(!replay({facts:[],term:intro('x',arrow('A',['*','A','A']),pair(hyp('x','A'),hyp('x','A'))),goal:arrow('A',['*','A','A'])}).valid)
let footprints=0
for(const linear of [true,false])for(const x of ['a','b'])for(const y of ['a','b']){
  const z=replay({facts:facts.map(v=>({...v,linear})),term:pair(f(x),f(y)),goal:['*','A','A']})
  assert.equal(z.valid,!linear||x!==y);footprints++
}
rows(replay(base).proof,'Frame',[['b']])
const hole=i=>['slot',i],call=(id,...args)=>['call',id,args]
const app={id:'app',premises:['A',arrow('A','B')],goal:'B',body:mp(hole(1),hole(0))}
const apply={id:'apply',premises:[arrow('A','B'),'A'],goal:'B',body:call('app',hole(1),hole(0))}
const macro={...base,rules:[app,apply],term:call('apply',f('r'),f('a'))}
const z=eliminate(macro)
assert(z.valid);assert.deepEqual(z.base,term);assert(replay({...base,term:z.base}).valid)
assert.throws(()=>replay(macro))
assert(!eliminate({...macro,term:call('app',f('r'),f('a'))}).valid)
for(const body of [f('a'),call('app',hole(0),hole(1)),hole(0),mp(hole(0),hole(1)),pair(hole(0),hole(0))]){
  assert.throws(()=>eliminate({...macro,rules:[{...app,body}]}))
}
const identity={id:'id',premises:[],goal,body:id}
const twice=eliminate({rules:[identity],facts:[],term:['pair',['*',goal,goal],call('id'),call('id')],goal:['*',goal,goal]})
assert(twice.valid)
const weaken={id:'w',premises:['A'],goal,body:intro('h',goal,hole(0))}
// Le nom h de l'appelant ne peut pas être déchargé par la règle w.
assert(!eliminate({facts:[],rules:[weaken],goal,term:call('w',hyp('h','A'))}).valid)
assert(eliminate({facts:[],rules:[weaken],goal:arrow('A',goal),term:intro('h',arrow('A',goal),call('w',hyp('h','A')))}).valid)
console.log(JSON.stringify({histories,footprints,rejectedTemplates:5,nestedRules:2}))
