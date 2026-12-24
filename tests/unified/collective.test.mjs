import assert from 'node:assert/strict';
import test from 'node:test';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { Capacity, lift } from '../../src/gsa/contact-strength.mjs';
import { mixedField, compareSites } from '../../src/gsa/polarity.mjs';
import { approach } from '../../src/gsa/approach.mjs';
import { Roster } from '../../src/gsa/reduced-roster.mjs';
import { coveredButtons, meeting } from '../../src/gsa/rendezvous.mjs';
import { concealedReflectors } from '../../src/gsa/occluded-layers.mjs';

const index=p=>[p%64,p>>6].join();
const pose=(actors,loads=[],reflectors=[])=>({actors,loads,reflectors,supports:[]});
const scene=(tiles,plates,extra={})=>({
  shape:{floor:1,backing:9,pitch:3,mask:[1,3,4,5,7],phase:[0,0],inks:[6,8]},
  scene:{tiles:new Map(tiles.map(([p,stamp,opts])=>[index(p),{
    pixels:[...stamp].map(Number),uniform:new Set(stamp).size===1,...opts}])),
    plates:plates.map(index),actors:[],goals:[],...extra}});
const model=(floor,water=[])=>({floor:new Set(floor),water:new Set(water),plate:null,gates:[],
  goals:[],arms:[],capacity:[2,2],trigger:'pulse',controls:[0,1].map(()=>[1,-1,64,-64].map(axis=>({axis,action:String(axis)})))});

test('A successful train and a refusal bound a role with a revisable interval',()=>{
  const k=new Knowledge(),c=new Capacity(k),m=model([11,12,13,14,15,16,17]);
  const start=pose([12],[13,14]);
  const testPush=(a,b,n)=>c.observe({model:m,role:'carrier',actor:0,axis:1,
    before:a,after:b,ref:'trial/'+n,source:'start/'+n});
  testPush(start,pose([13],[14,15]),1);
  const three=pose([12],[13,14,15]);
  assert.equal(c.bounds('carrier').min,2);
  assert.equal(c.project(['carrier','new'],[1,2],[{actor:1}]).capacity.join(),'2,0');
  assert.equal(lift(m,three,[c.bounds('carrier')])[0].next,3);
  testPush(three,three,2);
  assert.equal(c.bounds('carrier').max,2);
  assert.equal(lift(m,three,[c.bounds('carrier')]).length,0);
  testPush(three,pose([13],[14,15,16]),3);
  assert(c.bounds('carrier').conflict);
  assert.equal(c.bounds('stranger').min,0);
});
test('Do not infer a weak role from a solid barrier or an intervening participant',()=>{
  const c=new Capacity(new Knowledge()),m=model([12,13,14]);
  for(const x of [pose([12],[13,14]),pose([12,13])])
    c.observe({model:m,role:'new',actor:0,axis:1,before:x,after:x,ref:'r',source:'s'});
  assert.deepEqual(c.bounds('new').proofs,[]);
});
test('A blocked access path may require bridge material and an independent holder',()=>{
  const m=model([3,4,6,8,10,11],[5,7]);
  const s=pose([3],[4]);
  m.gates.push({cell:6,control:11,closedWhenPressed:false});
  assert.deepEqual(approach(m,s,8),{path:[4,5,6,7,8],gap:[5,7],controls:[11]});
  s.supports=[5];
  assert.deepEqual(approach(m,s,8).gap,[7]);
  s.reflectors=[6];
  assert.equal(approach(m,s,8),undefined);
});
test('Infer a concealed orientation by symmetry and reject a broken centre',()=>{
  const m=model([66]),s=pose([] ,[],[66]);
  m.arms=[[1,64]];
  const f=scene([[66,'220201011'],[73,'022102150'],[65,'131353131',{plateAccent:5}]],[65]);
  const [t]=concealedReflectors(m,s,f);
  assert.deepEqual(t.arms,[-1,64]);
  assert.equal(t.p,73);
  f.scene.tiles.get(index(73)).pixels[4]=8;
  assert.equal(concealedReflectors(m,s,f).length,0);
});
test('Resolve a common launch, rejecting a held control cleared too early',()=>{
  const m=model([130,131,132,134,135,136,258,264,259,263,320]);
  m.arms=[[1,64],[-1,64]];
  m.goals=[258,264];
  const s=pose([132,134],[320],[130,136]);
  m.water=new Set([194,200]);
  const locks=[{controls:[132,134,320]}];
  const meet=meeting(m,s,0,1,()=>true,locks);
  assert.deepEqual(meet.launch,[132,134]);
  assert.deepEqual(meet.hold,[320]);
  assert.equal(meet.path.length,1);
  assert.deepEqual(meet.path[0].after.actors,[258,264]);
  assert.equal(meeting(m,s,0,0,()=>true,locks),undefined);
  assert.equal(meeting(m,pose(s.actors,[],s.reflectors),0,5,()=>true,locks),undefined);
});
test('A known marker can cover a button, reversing initial occupancy',()=>{
  const f=scene([[105,'424242424'],[133,'324242323',{plateAccent:3,plate:true}],
    [143,'505060505',{gate:{accent:3,open:false}}]],[133]);
  const m=model([105]),s=pose([]);
  s.subjects=[105];
  m.gates=[{cell:143,control:133,closedWhenPressed:false}];
  assert.deepEqual(coveredButtons(m,s,f),[133]);
  assert.equal(m.gates[0].closedWhenPressed,true);
});
test('Opposing polarities disambiguate a loaded-looking surface before and after contact',()=>{
  const m=model([11,12,78]),s=pose([120],[78]);
  const f=scene([[11,'141484141',{plate:true,plateAccent:8}],[12,'141464141',{plate:true,plateAccent:6}],
    [76,'424282424'],[77,'424262424'],[78,'444484444',{object:true}],[79,'424262424']],[11,12]);
  const marks=mixedField(m,s,f);
  assert.equal(marks.length,4);
  assert.equal(s.loads.length,0);
  assert(!m.floor.has(78));
  const objects=[78];
  assert.deepEqual(compareSites(marks,f,objects,s).conflict,[]);
  assert.deepEqual(objects,[]);
  s.actors=[11];
  assert.deepEqual(compareSites(marks,f,objects,s).conflict.sort(),[76,78]);
  f.scene.tiles.get(index(78)).pixels=[4,2,4,2,8,2,4,2,4];
  f.scene.tiles.get(index(76)).pixels=[4,4,4,4,8,4,4,4,4];
  assert.deepEqual(compareSites(marks,f,objects,s).conflict,[]);
});
test('A destination template requires the credit of its terminal prediction',()=>{
  const k=new Knowledge(),r=new Roster(k);
  const f=scene([[135,'222212222'],[138,'222212222']],[],{goals:[index(135),index(138)],actors:[{},{}]});
  r.propose(f,'observed');
  r.credit({intent:{win:false}},'return');
  assert.equal(r.accepted.size,0);
  r.credit({intent:{win:true}},'credit');
  r.boundary();
  assert.equal(r.accepted.size,1);
  assert.equal(k.status(k.find('joint-destination')[0]).state,'supported');
});

test('Preserve a verified goal opportunity without shielding unsupported plans',async()=>{
  const {reserveBudget,rankClaims}=await import('../../src/gsa/forecast-arbiter.mjs');
  const claims=[
    {author:'act',command:'up',score:15,cost:17,predicts:true},
    {author:'investigate',command:'left',score:21,cost:4,predicts:true},
  ];
  const completion={intent:{inference:{method:'joint'},goals:[22],arrival:[22],route:[[0,'up']],horizon:17}};
  const bids=[{test:()=>true,induction:completion},
    {test:()=>true,induction:{revision:{objective:'verify',forecast:[1,1,1,1]}}}];
  assert.equal(rankClaims(reserveBudget(claims,bids,18))[0].author,'act');
  assert.equal(rankClaims(reserveBudget(claims,bids,60))[0].author,'investigate');
  assert.equal(claims[1].score,21);
  claims[1].command='up';
  assert.equal(reserveBudget(claims,bids,18)[1].score,21);
  claims[1].command='left';
  completion.intent.arrival=[20];
  assert.deepEqual(reserveBudget(claims,bids,18),claims);
});

test('The opposite end of a reflector must not be inferred through an obstruction',async()=>{
  const {alignments}=await import('../../src/gsa/approach.mjs');
  const s=pose([70],[],[141]);
  const m=model([70,71,72,136,137,138,139,140,141,142,144,14,13],[78,77,143]);
  m.arms=[[1,-64]];
  m.goals=[144];
  const free=alignments(m,s);
  assert(free.some(t=>t.to===142&&t.source===14&&t.arrival===144&&t.stance===140));
  m.water.delete(78);
  assert(!alignments(m,s).some(t=>t.to===142&&t.source===14));
});

test('A shared return is opt-in, command-specific and unique per verifier',async()=>{
  const {independent}=await import('../../src/gsa/forecast-arbiter.mjs');
  const command={action_ref:'ACTION6',data:{x:12,y:15}};
  const speaker={command,test:()=>false};
  const peer={command:{...command,data:{y:15,x:12}},test:()=>true,shareReturn:true};
  const other={...peer,command:{...command,data:{x:15,y:12}},test:()=>true};
  const same={...speaker,shareReturn:true};
  const silent={command,test:()=>true};
  const retained=independent(speaker,[other,speaker,same,silent,peer,{...peer}]);
  assert.deepEqual(retained,[peer]);
  assert.equal(retained[0].test(),true);
  assert.equal(speaker.test(),false);
});
