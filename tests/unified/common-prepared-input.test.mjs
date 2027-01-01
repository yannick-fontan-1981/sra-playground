import assert from 'node:assert/strict';
import test from 'node:test';
import {initialEffort} from '../../src/gsa/knowledge/atlas/projects.mjs';
import {measure} from '../../src/gsa/knowledge/atlas/address-effort.mjs';
import {meter} from '../../src/gsa/knowledge/common/surface-search.mjs';
import {geometry,advance} from '../../src/gsa/knowledge/common/surface-facts.mjs';
import {realize} from '../../src/gsa/knowledge/common/surface-program.mjs';
import {repetition} from '../../src/gsa/knowledge/common/repeated-service.mjs';
import {packet} from '../../src/gsa/knowledge/common/relations.mjs';
import {probeInput} from '../../src/gsa/knowledge/common/prepared-input.mjs';
import {policies,names} from '../../scripts/unified/prepared-study.mjs';
import {policies as before} from '../../scripts/unified/contact-study.mjs';

const push={from:[1,0],to:[2,0],translation:true,permute:false,axial:true};
const pull={...push,from:[-1,0],to:[0,0]};
function world(){
  const places=Array.from({length:49},(_,i)=>[i%7,Math.floor(i/7)]);
  const walls=places.map((_,i)=>i).filter(i=>![8,9,10,11,12,15,22,29,36].includes(i));
  return {relation:'mobility',places,
    pool:{w:7,walls,water:[9,10,11,29],conditions:[],gates:[],
      reflectors:[{directions:[2,4],incline:-1}],simultaneous:false,disproved:[]},
    marks:[{site:12,role:'agent',layer:null}],
    state:{turn:0,agents:[15],crates:[22],mirrors:[8],threats:[],bridges:[]},laws:[[pull,push]]};
}
const setup=(x=world(),overrides={})=>{
  const [relation]=packet([x]);
  const task={id:'obligation',relation,law:{members:[0],missing:[0]}};
  const cost=measure({...initialEffort(),...overrides}),memo={};
  return {relation,items:[task],g:geometry(relation),cost,context:{cost,memo,menu:[1,2,3,4,5,6],remaining:12}};
};

const compile=(ops,budget={})=>repetition(['powered','loaded','connected'],ops,3,
  meter(measure({...initialEffort(),...budget})));
const rules=[
  {name:'supply',gain:['powered']},
  {name:'connect',gain:['connected']},
  {name:'load',need:['connected'],gain:['loaded']},
  {name:'send',need:['powered','loaded'],lose:['loaded'],delivers:true}
];
test('a new supply is required for each unit, a durable link can be reused',()=>{
  const policy=compile(rules);
  assert.equal(policy.query(2,[]).depth,6);
  assert.equal(policy.query(3,[]).depth,8);
  assert.deepEqual(policy.query(0,[]),{depth:0,available:[]});
  assert.deepEqual(policy.query(1,['powered','loaded']),{depth:1,available:['send']});
  assert.deepEqual(new Set(policy.query(3,[]).available),new Set(['supply','connect']));
  const stable=compile(rules.map(o=>({...o,lose:[]})));
  assert.equal(stable.query(3,[]).depth,6);
  const broken=compile(rules.filter(o=>o.name!=='connect'));
  assert.equal(broken.query(1,['powered','loaded']).depth,1);
  assert.equal(broken.query(2,['powered','loaded']).depth,-1);
  assert.equal(policy.query(4,[]),undefined);
});

test('the compiler agrees with forward exploration from every possible starting point',()=>{
  for(const program of [rules,rules.slice().reverse(),rules.slice(1),rules.map(o=>({...o,
    lose:o.name==='send'?['powered','connected']:o.lose}))]){
    const facts=['connected','loaded','powered'],query=compile(program).query;
    const visit=(start,due)=>{
      const queue=[{state:new Set(start),due,depth:0}],seen=new Set();
      for(const {state,due,depth}of queue){
        if(!due)return depth;
        const stamp=due+' '+[...state].sort().join();
        if(seen.has(stamp))continue;
        seen.add(stamp);
        for(const op of program)if(!op.need||op.need.every(k=>state.has(k))){
          const next=new Set(state);
          for(const k of op.lose??[])next.delete(k);
          for(const k of op.gain??[])next.add(k);
          queue.push({state:next,due:due-Number(!!op.delivers),depth:depth+1});
        }
      }
      return -1;
    };
    for(let mask=0;mask<8;mask++)for(let n=0;n<4;n++){
      const f=facts.filter((_,i)=>mask&(1<<i));
      assert.equal(query(n,f).depth,visit(f,n));
    }
  }
});

test('budget pressure never converts partial propagation into a recommendation',()=>{
  for(const b of [{search:23},{edges:3},{walks:0}])assert.equal(compile(rules,b),undefined);
  assert.throws(()=>compile([...rules,{name:'unsupported',gain:['missing']}]));
});

test('a stance across a gap is constructible with a smaller stock than the walking target',()=>{
  const {items,context,cost}=setup();
  const {offers:[o],attempts:[a]}=realize(items,context,{prepareInput:true});
  assert.equal(a.demand.required,3);
  assert.equal(a.demand.inventory,1);
  assert.deepEqual(a.preparation.point.units,[29]);
  assert.equal(a.preparation.point.from,36);
  assert.deepEqual(a.preparation.witness,{vacates:true,stays:true});
  assert.deepEqual(a.preparation.domains,[1]);
  assert.deepEqual(a.preparation.entry.available,['connect']);
  assert.deepEqual(o.steps.map(t=>t.d),[2,2,2,5]);
  assert.deepEqual(o.ending.agents,[12]);
  assert.equal(cost.report().spent.search,a.expanded);
  assert(cost.report().spent.edges>=a.transitions);
  const x=world(),g=geometry(x);
  let s=x.state;
  for(const {d}of o.steps)s=advance(g,s,d,[push]);
  assert.deepEqual(s,o.ending);
});

test('the absence of control, the actual stock and a contradictory projection restrict use',()=>{
  const simulate=(world,menu=[1,2,3,4,5,6],options={})=>{
    const {items,context}=setup(world);
    context.menu=menu;
    return realize(items,context,{prepareInput:true,...options});
  };
  const w=world();
  assert.equal(simulate(w,[1,2,3,4]).offers.length,0);
  assert.equal(simulate(w,undefined,{certainOnly:true}).attempts[0].preparation.length,undefined);
  w.state.crates=[];
  assert.equal(simulate(w).offers.length,0);
  const {g,relation,cost}=setup();
  assert.equal(probeInput(g,relation.state,{mirror:0,at:8,from:36,to:11},meter(cost)),undefined);
  const blocked=world();
  blocked.pool.walls.push(10);
  assert.equal(simulate(blocked).offers.length,0);
});

test('prepared movement must still be verified within the native command allowance',()=>{
  const {context,items}=setup();
  context.remaining=3;
  assert.equal(realize(items,context,{prepareInput:true}).offers.length,0);
  const {context:b,items:c}=setup();
  const r=realize(c,b,{prepareInput:true,sumService:true});
  assert.equal(r.attempts[0].preparation.states,0);
  assert.equal(r.offers[0].steps.length,4);
});

test('factorial controls preserve both ancestors and remove only the intended rights',()=>{
  assert.equal(names.length,18);
  assert.equal(policies.population,before.prior);
  assert.equal(policies.prior,before.model);
  assert.deepEqual(policies.withoutContact.surface,{...before.prior.surface,prepareInput:true});
  assert.deepEqual(policies.model.surface,{...before.model.surface,prepareInput:true});
  assert.deepEqual(policies.sever.surface,{...policies.model.surface,withoutInputLink:true});
});