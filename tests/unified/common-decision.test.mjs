import assert from 'node:assert/strict';
import {test} from 'node:test';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {agenda,resolve} from '../../src/gsa/knowledge/common/agenda.mjs';
import {construct} from '../../src/gsa/knowledge/common/alternatives.mjs';
import {compare} from '../../src/gsa/knowledge/common/comparison.mjs';
import {materialize} from '../../src/gsa/knowledge/common/paths.mjs';
import {createCommon} from '../../src/gsa/knowledge/common/model.mjs';
import {detached} from '../../scripts/unified/detached-model.mjs';
import {development,machine} from '../../scripts/unified/indicator-world.mjs';
import {draw,cases,world} from '../../scripts/unified/order-world.mjs';

const frame=Array.from({length:6},()=>Array(6).fill(0));
const menu=[5,6];
const facts={relation:'contact',at:0,places:[[0,1],[1,1],[2,1],[3,1]],
  links:[[1,2,3],[3],[1],[]],open:[1,2,3],outlets:[3],visited:[0],residue:'possible',
  association:null,effects:1,accepted:0};
const binding={relation:'exchange',loose:[[0,0],[1,0],[2,0]],empty:[[0,4],[1,4],[2,4]],
  types:[0,1,2],targets:[{sense:1,contents:[0,1,2]},{sense:-1,contents:[0,2,1]}],
  changes:[],axis:0,response:null,bindings:[],held:null};
function select(fact,options={}){
  const input={frame,menu,remaining:options.remaining??9},cost=measure(initialEffort(),options);
  const {book,requests}=agenda(input,[fact],options),rs=requests.map(r=>resolve(book,r));
  const {offers}=construct(rs,{...input,cost,memo:{}});
  const result=compare({offers,requests:rs,input,cost,policy:options.policy});
  return {action:offers[result.chosen]?.steps[0],path:offers[result.chosen],result,cost:cost.report(),book};
}
test('one comparison protects a possible completion before any evidence of a trail',()=>{
  const a=select(facts),b=select(facts,{policy:'unlinked'});
  assert.deepEqual(a.path.legs,[2,1,3]);
  assert.deepEqual(b.path.legs,[3]);
  assert.equal(a.cost.branches,b.cost.branches);
  assert.deepEqual(a.cost.spent,b.cost.spent);
  assert.deepEqual(a.result.rows,b.result.rows);
  const r=select(facts,{without:['persistent-mark']});
  assert.deepEqual(r.action,b.action);
  assert.deepEqual(select({...facts,residue:'restored'}).action,b.action);
  assert.deepEqual(select(facts,{remaining:1}).action,b.action);
  assert.deepEqual(select(facts).action,a.action);
});
test('the two scenario protections derive from the measured relation and available time',()=>{
  const x={...facts,residue:'restored',association:{
    receiver:3,members:[1,2],touched:[],released:false,bounds:[1,2],constant:true}};
  assert.deepEqual(select(x).path.legs,[2,1,3]);
  assert.deepEqual(select(x,{without:['associated-release']}).path.legs,[3]);
  assert.deepEqual(select({...x,association:{...x.association,released:true}}).path.legs,[3]);
});
test('single common exchange, then a fork with no resolving witness',()=>{
  const a=select(binding),b={...binding,bindings:[[0,0]],held:[0,1]};
  assert.deepEqual(a.path.first,[0,0]);
  assert.equal(a.path.variants.length,2);
  assert.equal(select(b).result.lack,'ambiguous-without-witness');
  const c=direction=>({...b,changes:[{direction,changes:2,length:4}]});
  assert.deepEqual(select(c(1)).action.p,b.empty[2]);
  assert.deepEqual(select(c(-1)).action.p,b.empty[1]);
  assert(!select(c(1),{policy:'uncued'}).action);
  assert(!select(c(-1),{remaining:2}).action);
  assert.deepEqual(select({...c(-1),targets:b.targets.toReversed()}).action,select(c(-1)).action);
});
test('cannot combine parts of incompatible public outcomes into a single realization',()=>{
  const x={...binding,bindings:[[1,1],[2,0]]};
  assert(!select(x).action);
  assert(!select({...binding,bindings:[[1,1]],held:[0,1]}).action);
  const t=select({...binding,bindings:[[0,0],[1,2],[2,1]]});
  assert.deepEqual(t.action,{d:5});
});
test('same operational choices in a direct calculation with the same readings',()=>{
  for(const x of [facts,binding]){
    const a=select(x),b=select(x,{direct:true});
    assert.deepEqual(b.result,a.result);
    assert.deepEqual(b.cost.spent,a.cost.spent);
    assert.equal(b.cost.calls.length,0);
    assert(a.cost.calls.some(t=>t.term==='reasoning.optimize.lex'));
  }
});
test('exhaust all directed graphs on four vertices without loops, with independent finite witnesses',()=>{
  const edges=[];
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)if(i!==j)edges.push([i,j]);
  for(let mask=0;mask<1<<edges.length;mask++){
    const links=[[],[],[],[]];
    edges.forEach(([i,j],k)=>{if(mask&(1<<k))links[i].push(j)});
    const x={...facts,links,open:links[0]};
    const law={once:true,missing:[1,2,3],end:3};
    const {paths}=materialize([{relation:x,law,id:'a'}],3,measure(initialEffort()),{});
    const exact=[[1,2,3],[2,1,3]].filter(p=>p.every((v,i)=>links[p[i-1]??0].includes(v)));
    assert.deepEqual(paths.sort(),exact.sort(),'graph '+mask);
  }
});
const input=env=>{const {frame,menu,remaining}=env.show();return {frame,menu,remaining}};
test('closed imports, repeated consideration, an external command and a missing terminal image',async()=>{
  const {createCommon:closed,receipt}=await detached();
  assert(receipt['gsa/knowledge/atlas/address-reader.mjs'].parts.length);
  assert(!receipt['gsa/knowledge/atlas/placement-reader.mjs']);
  const a=createCommon(),b=closed();
  const env=machine(development()[0]);
  const state=input(env);
  const first=a.consider(state);
  assert.deepEqual(first,b.consider(state));
  assert(first?.command.p);
  const alt=first.proof.candidates.find(t=>t.first.p.join()!==first.command.p.join());
  assert(alt);
  const frozen=a.snapshot();
  first.command.p[0]++;
  assert.deepEqual(a.consider(state),b.consider(state));
  assert.deepEqual(a.snapshot(),frozen);
  for(const model of [a,b]){
    const r=model.commit({command:alt.first});
    assert(!r.aligned);
    assert.deepEqual(r.forecasts[0].to,alt.first.p);
    assert.throws(()=>model.commit({command:alt.first}));
  }
  const {frame,menu,credit}=env.send(alt.first);
  assert(!credit);
  assert.deepEqual(a.receive({frame,menu,credit}),b.receive({frame,menu,credit}));
  assert(!a.trace().review.continued);
  const next=a.consider(input(env));
  if(next){
    a.commit({command:next.command});
    const log=a.receive({credit:true});
    assert(log.reads.every(t=>t.status==='unmeasured'));
    assert.equal(a.snapshot().items.find(t=>t.id==='after').value.image,null);
  }
});
test('host restoration keeps the spent account and excludes an imposed question',()=>{
  const e=machine(development()[0]),a=createCommon(),v=input(e);
  assert.throws(()=>a.consider({...v,task:'reach'}));
  assert.throws(()=>createCommon({command:{d:5}}));
  const r=a.consider(v);
  a.boundary({host:'undo'});
  const z=a.consider(v);
  assert(z);
  assert.deepEqual(a.trace().before,r.proof.cost.left);
  a.boundary();
  a.consider(v);
  assert.deepEqual(a.trace().before,initialEffort());
});
test('public absence of discrimination does not hand a control choice to a specialist',()=>{
  const m=draw('demo')[0],e=world(m,cases(m)[0]),a=createCommon();
  assert.equal(a.consider(e.show()),undefined);
  assert.equal(a.trace().proof.lack,'ambiguous-without-witness');
});
