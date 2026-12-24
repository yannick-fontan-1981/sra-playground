import assert from 'node:assert/strict';
import test from 'node:test';
import { Knowledge } from '../../src/gsa/knowledge.mjs';
import { Reciprocity, remoteTarget, displacedSite } from '../../src/gsa/reciprocity.mjs';
import { Closure, Switches, restoreControls, keepExits, activePanels, coveredCommand } from '../../src/gsa/conditional-evidence.mjs';
import { mechanicalQuestion, testImpulse, checkImpulse } from '../../src/gsa/impulse.mjs';
import { relayAxes } from '../../src/sic/observed-relay-plan.ts';

const label=p=>[p%64,p>>6].join();
const pose=(actors,loads=[],reflectors=[],subjects=[])=>({actors,loads,reflectors,supports:[],subjects});
const field=(tiles,controls=[])=>({
  shape:{floor:2,backing:9,pitch:3,mask:[1,3,4,5,7],inks:[6,8]},
  scene:{tiles:new Map(tiles.map(([p,stamp,opts])=>[label(p),{
    pixels:[...stamp].map(Number),uniform:new Set(stamp).size===1,...opts}])),
    plates:controls.map(label),actors:[],goals:[]}});
const model=(floor,water=[])=>({floor:new Set(floor),water:new Set(water),plate:null,gates:[],
  goals:[],arms:[],capacity:[1,1],trigger:'pulse',controls:[0,1].map(()=>relayAxes.map(axis=>({axis,action:'toward/'+axis})))});

test('A remote peer must return to the vacated site, with future uses bound to the role',()=>{
  const k=new Knowledge(),r=new Reciprocity(k);
  for(const [p,d,role] of [[72,1,'light'],[211,-64,'dark']]){
    const q=p+d*3,m=model([p,p+d,p+d*2,q]);
    const trial={model:m,before:pose([p,q]),role,actor:0,axis:d,source:'old'+p,ref:'both'+p};
    assert(!r.observe({...trial,after:pose([q,p+d])}));
    const hit=r.observe({...trial,after:pose([q,p])});
    assert(hit.confirmed);
    const effects=r.retrieve(['other',role]);
    assert.equal(effects[0],undefined);
    assert.equal(effects[1].actor,hit.id);
    assert.match(effects[1].cargo,/^by-analogy/);
    assert.equal(r.observe({...trial,after:pose([p+d,q]),ref:'adverse'+p}).confirmed,false);
    assert.equal(k.status(hit.id).state,'contested');
    assert(!r.retrieve([role]).some(Boolean));
  }
});
test('A bent exchange requires the correct direction and a matching return through the covered origin',()=>{
  const m=model([65,66,67,131,195]);
  m.arms=[[-1,64]];
  const s=pose([65],[195],[67]);
  assert(!remoteTarget(m,s,0,1,false));
  assert(!remoteTarget(m,s,0,-1,true));
  const k=new Knowledge(),r=new Reciprocity(k);
  const trial={model:m,before:s,after:pose([195],[],[67]),axis:1,actor:0,
    role:'mover',source:'before',ref:'after',prior:field([[195,'555575555']])};
  assert(!r.observe({...trial,field:field([[65,'333373333']])}));
  const hit=r.observe({...trial,field:field([[65,'353575353']])});
  assert(hit.bent);
  assert(!r.retrieve(['mover'],false).some(Boolean));
  assert.equal(r.retrieve(['mover'])[0].bent,hit.id);
  m.arms=[[1,64]];
  assert(!remoteTarget(m,s,0,1,true));
});
test('One forced opening is a testable prediction. Two possible outward directions remain ambiguous',()=>{
  const site=[15,'212111212',{preview:true,passable:true}];
  const f=field([site,[81,'333373333']]);
  const s=pose([16],[81]);
  const m=model([15,16,81],[80,82]);
  assert(!displacedSite(m,s,f));
  m.water.delete(80);
  assert.equal(displacedSite(m,s,f).target,82);
  assert.equal(m.gates[0].control,15);
});
test('An occupied trigger can maintain a gate open. An unrelated trigger cannot justify that inversion',()=>{
  const f=field([[72,'212151212',{plateAccent:5}],[75,'331223331',{gate:{open:true,accent:5}}]],[72]);
  const m=model([72,73,74,75,76]);
  m.gates=[{cell:75,control:72,closedWhenPressed:true}];
  assert(!restoreControls(m,pose([73]),f).length);
  assert.equal(restoreControls(m,pose([72]),f).length,1);
  assert.equal(m.gates[0].closedWhenPressed,false);
  m.goals=[73];
  const test=keepExits(m,pose([73,74]));
  assert(!test({after:pose([76,74])}));
  assert(test({after:pose([76,72])}));
});
test('An occluded panel on a ray requires independent region evidence and different centre pigments',()=>{
  const make=()=>model([258,194,130,66,261],[259,260,67]);
  const tiles=[[67,'444444444'],[258,'000000000'],[66,'555585555'],[259,'343474343'],
    [260,'343474343'],[261,'666676666']];
  const s=pose([],[66,261],[258]);
  const m=make();
  m.arms=[[1,-64]];
  assert(!coveredCommand(m,s,field(tiles.filter(([p])=>p!==260))));
  m.water.delete(259);m.water.delete(260);
  const found=coveredCommand(m,s,field(tiles));
  assert.equal(found.to,261);
  assert.deepEqual(s.loads,[66]);
  assert(m.water.has(259)&&m.water.has(260));
});
test('Matching corner and panel keep a live surface distinct from a genuine load',()=>{
  const f=field([[51,'763666363'],[25,'333373333'],[26,'555575555']]);
  const m=model([51,25,26]),s=pose([51],[25,26]);
  const surfaces=activePanels(m,s,f);
  assert.equal(surfaces.length,1);
  assert.equal(surfaces[0].control,51);
  assert(!m.floor.has(25));
  assert.deepEqual(s.loads,[26]);
});
test('A pressure intervention needs a before/after pair to license a paint prediction',()=>{
  const k=new Knowledge(),sw=new Switches(k);
  const control=[12,'232373232',{plateAccent:7,plate:true}];
  const before=field([control,[70,'343474343']],[12]);
  const next=field([control,[70,'333373333',{object:true}]],[12]);
  const trial={prior:before,field:next,before:pose([11]),after:pose([11]),ref:'on',source:'off'};
  sw.observe(trial);
  assert.equal(sw.paint.size,0);
  sw.observe({...trial,after:pose([12])});
  const m=model([12]);
  const bindings=sw.apply(m,pose([11]),before);
  assert.equal(bindings.length,1);
  assert(k.status(bindings[0].id).yes);
});
test('An unchanged subject is not a release. A genuine refusal and a later success remain in conflict',()=>{
  const m=model([74,80],[81]),k=new Knowledge(),c=new Closure(k);
  m.gates=[{cell:80,control:74,closedWhenPressed:false}];
  m.observedPistons={80:1};
  const prior=field([[74,'565656565'],[80,'333373333'],[81,'444444444']]);
  const before=pose([],[80],[],[74]);
  c.observe({model:m,before,after:pose([],[80]),prior,field:prior,ref:'same',source:'old'});
  assert(!c.rule);
  const missed=field([[74,'222222222'],[80,'333373333'],[81,'444444444']]);
  c.observe({model:m,before,after:pose([],[80]),prior,field:missed,ref:'failed',source:'old'});
  assert.equal(k.status(c.rule).state,'refuted');
  const change=field([[74,'222222222'],[80,'666686666'],[81,'535353535']]);
  c.observe({model:m,before,after:pose([]),prior,field:change,ref:'success',source:'old2'});
  assert.equal(k.status(c.rule).state,'contested');
});
test('A mechanical detour is a question until contact. The device must disappear to revise its roster',()=>{
  const m=model([67,68,69,70,71],[72]),s=pose([67],[70],[71]);
  m.arms=[[1,64]];
  const start=field([[68,'232333232',{preview:true,passable:true}],[70,'555565555'],[71,'222232333',{mirror:[[1,0],[0,1]]}]]);
  const k=new Knowledge();
  const rule=k.expect({subject:'opening',relation:'displaces',object:'neighbour',scope:'universe'});
  assert(!mechanicalQuestion(m,s,start,k,rule));
  k.justify(rule,true,{ref:'other',kind:'contact'});
  const q=mechanicalQuestion(m,s,start,k,rule);
  const {path,cost}=testImpulse(m,s,0,7,()=>true,q);
  assert.equal(cost,1);
  const expected=path.at(-1).after;
  assert.deepEqual(s.reflectors,[71]);
  const trial={model:m,before:s,after:s,field:start,ref:'untested',source:'old',expected};
  assert(!checkImpulse(q,trial,k));
  assert(!checkImpulse(q,{...trial,after:expected,ref:'nothing'},k).rebuilt);
  assert.equal(m.arms.length,1);
  const fieldAfter=field([[70,'333363333'],[71,'555565555']]);
  const hit=checkImpulse(q,{...trial,after:pose([68],[71]),field:fieldAfter,source:'other scene',ref:'release'},k);
  assert.equal(hit.rebuilt.device,0);
  assert.equal(m.arms.length,0);
});
