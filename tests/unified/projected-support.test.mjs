import test from 'node:test';
import assert from 'node:assert/strict';
import {conditioned} from '../../src/gsa/factors/observed-channels.mjs';
import {carrierPositions,projectedSupport,reachUsingParticipant} from '../../src/gsa/factors/projected-support.mjs';
import {consistent} from '../../src/gsa/factors/participant-support.mjs';
import {asCompletion} from '../../src/gsa/factors/completion-binding.mjs';

test('arbitrary finite transitions can supply a missing permission and revoke another',()=>{
  const world={sites:['request','review','release'].map(id=>({id})),start:'request',goal:{at:'release'},
    transitions:[{input:'advance',from:'request',to:'review'},{input:'advance',from:'review',to:'release'}]};
  const c={ids:['review','release'],states:[[false,false],[true,false],[true,true]],index:0,
    moves:[{from:0,to:1,input:'assign'},{from:1,to:0,input:'withdraw'},{from:1,to:2,input:'sign'}]};
  const active=channel=>conditioned(world,[channel],v=>v);
  const result=asCompletion(active(c));
  assert.equal(result.steps.length,4);
  assert.deepEqual(result.steps.filter(t=>t!=='advance'),['assign','sign']);
  assert.equal(asCompletion(active({...c,moves:c.moves.slice(0,2)})).status,'impossible');
  for(const extra of [{from:0,to:2,input:'assign'},{from:2,to:4,input:'new'},{from:1,to:0,input:'advance'}])
    assert.equal(active({...c,moves:[...c.moves,extra]}),undefined);
  assert.equal(active({...c,states:[[],...c.states.slice(1)]}),undefined);
  assert.equal(conditioned(world,[c,c],v=>v),undefined);
});

test('infer unvisited offsets only on the exposed material and require a complete footprint',()=>{
  for(const vertical of [false,true])for(const d of [1,3])for(const sign of [1,-1]){
    const pos=(i,j=0)=>vertical?[9+j,18+i*d*sign]:[18+i*d*sign,9+j],id=i=>pos(i).join(',');
    const vec=vertical?[0,d*sign]:[d*sign,0],rev=vec.map(x=>-x);
    const scene={label:p=>({color:[0,1,2].some(i=>pos(i,4).join(',')===p.join(','))?11:99})};
    const binding={field:{color:99,bbox:[0,0,39,39]}};
    const anchor=pos(1);
    const partner={x:anchor[0],y:anchor[1],a:2,b:1,mask:[[0,0],[1,0]],color:8};
    const body={p:pos(1,4),color:13};
    const lesson={body,partner,sites:new Map([0,1].map(i=>[id(i),pos(i,4)])),
      moves:new Map([['before',rev]]),suggested:{input:'later',predicted:vec}};
    const graph=carrierPositions(scene,binding,lesson);
    assert.equal(graph.positions.length,3);
    assert.equal(graph.surface,11);
    assert.equal(carrierPositions(scene,binding,lesson,2),undefined);
    const field={items:new Map([0,1,2,3].map(i=>[id(i),{id:id(i),p:pos(i)}]))};
    const actor={x:anchor[0],y:anchor[1],p:anchor,mask:[[0,0],[1,0]],a:2,b:1};
    const coverage=projectedSupport(field,actor,lesson,graph);
    assert.deepEqual(coverage.states,[[true,false,false],[false,true,false],[false,false,true]]);
    assert(!projectedSupport(field,actor,{body,partner:{...partner,mask:[[0,0]]}},graph));
  }
});
test('a travelling region can be required in sequence, including while the traveller is on it',()=>{
  for(const y of [false,true])for(const scale of [1,4]){
    const pos=i=>y?[5,9+i*scale]:[9+i*scale,5],id=i=>pos(i).join(',');
    const cells=[0,1,2,3,4].map(i=>({p:pos(i),id:id(i),samples:[i===0||i===4?1:5],open:i===0||i===4}));
    const chart={ids:[id(1),id(2),id(3)],states:[[true,true,false],[false,true,true]],moves:[{from:0,to:1,input:'transfer'}],
      index:0,excluded:[5],surface:5};
    const options={field:{items:new Map(cells.map(t=>[t.id,t])),start:id(0),target:id(4),stride:scale},
      binding:{field:{color:5}},chart,menu:y?[1,2,6]:[3,4,6],links:new Map(),blocked:new Set(),
      dormant:[],visited:new Set(),remaining:9};
    const result=reachUsingParticipant(options);
    const d=y?2:4;
    assert.deepEqual(result.best.steps,[d,d,'transfer',d,d]);
    for(const opts of [{excludePartner:true},{remaining:4},{forbidden:new Set(['0@transfer'])}]){
      assert(!reachUsingParticipant({...options,...opts}).best);
    }
  }
});
test('partial cover may be checked, complete cover or a different visible surface cannot be confirmed',()=>{
  const body={p:[7,1],shape:'a',color:4},partner={x:7,y:2,mask:[[0,0],[1,0]],color:3};
  const chart={positions:[[7,1]],index:0},actor={color:8};
  const inks=new Map([[4,[body]]]);
  const check=visible=>consistent({inks,label:([x])=>x===7?actor:visible},{body,partner},chart,{actor});
  assert(check(partner));
  assert(!check(actor));
  assert(!check({color:4}));
  inks.clear();assert(!check(partner));
});

import {orderedUses,TemporalUses} from '../../src/gsa/factors/temporal-uses.mjs';
import {MovingSupport} from '../../src/gsa/factors/participant-support.mjs';
import {Acquisition} from '../../src/gsa/factors/instrument-discovery.mjs';

test('a composite prediction can depend on both an observed cycle and moving support',()=>{
  const cells=Array.from({length:6},(_,i)=>({id:i+',0',p:[i,0],open:i===0||i===5,samples:[i===0||i===5?1:8]}));
  const chart={ids:['1,0','2,0','3,0'],states:[[true,true,false],[false,true,true]],
    moves:[{from:0,to:1,input:'carry'}],index:0,excluded:[8],surface:8};
  const c={input:'permit',ids:['4,0'],states:[['8'],['1']],index:0,period:2,transient:0};
  const options={field:{items:new Map(cells.map(t=>[t.id,t])),start:'0,0',target:'5,0',stride:1},
    chart,channels:[c],barred:new Set(),menu:[3,4,6],links:new Map(),blocked:new Set(),
    dormant:[],background:8,remaining:7};
  const result=orderedUses(options);
  assert.equal(result.best.steps.length,7);
  assert(result.best.steps.includes('permit'));
  assert(result.best.steps.includes('carry'));
  for(const opts of [{chart:undefined},{channels:[]},{remaining:6}]){
    assert(!orderedUses({...options,...opts}).best);
  }
  assert.equal(orderedUses({...options,channels:[{...c,ids:['3,0']}]}).conflict,true);
});

test('the original question survives the last uniform view but no appearance means no acquired role',()=>{
  const body={p:[7,1],shape:'a',color:4},partner={x:7,y:2,mask:[[0,0]],color:3};
  const lesson={body,partner,finding:{intervention:'affect'}};
  const mark={shape:'dial',signature:'first',point:[8,9],largeNeighbors:[]};
  const second={...mark,signature:'second',point:[4,9]};
  const prior={binding:{actor:{p:[1,1],x:1,y:1,mask:[[0,0]]},field:{color:0,bbox:[0,0,7,5]},
    example:[5],signatures:[{subject:mark,role:'8,9'}],channels:1}};
  const s={objects:[mark],rows:[[],[0,1,5]]};
  const after={...prior.binding,actor:{...prior.binding.actor,p:[2,1],x:2}};
  for(const retain of [true,false])for(const added of [true,false]){
    const a=new Acquisition(),m=new MovingSupport(undefined,{retain});
    const scene={objects:added?[mark,second]:[mark],inks:new Map([[4,[body]]]),label:()=>partner};
    m.pending={input:4,selected:'4',destination:'2,1',next:0,proof:{}};
    m.chart={positions:[[7,1]],index:0,moves:[]};m.plan={goal:{at:'2,1'},uses:[],steps:[4],index:0};
    const out=m.observe({prior,s,scene,after,command:{d:4},lesson,acquisition:a});
    assert.equal(a.counts.visits,+retain);assert.equal(out.signatures.length,1+Number(added&&retain));
    assert.equal(m.stats.novel,Number(added&&retain));assert.equal(a.counts.measured,0);
    assert(m.completedInquiry);
    const planner=new TemporalUses();
    assert(planner.reconsider(scene,out,lesson,m,new Set()));
    assert(!planner.reconsider(scene,out,lesson,m,new Set()));
    planner.boundary();m.boundary();assert(!planner.active&&!planner.chart&&!m.completedInquiry);
    assert(!planner.reconsider(scene,out,lesson,m,new Set()));
  }
});
