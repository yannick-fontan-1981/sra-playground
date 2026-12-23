import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { openDialogue } from '../../scripts/hid/dialogue.mjs';
import { diagram } from '../../scripts/hid/chat.mjs';
import { sample, visitPrior } from '../../scripts/hid/episode.mjs';
import { compareTransfer } from '../../scripts/hid/consolidation.mjs';
import { gateScene, modeRoute, checkProbe, compareLayers, familyDependence, reviewGateLanding, contrastForecasts, distributedIndicators, compareViewpoints } from '../../src/gsa/mode-gates.mjs';
import { collectionQuestion } from '../../scripts/hid/geometry.mjs';
import { assessCompleteness, predictCollection, compareIndicator, compareOrders } from '../../src/gsa/collection-condition.mjs';
import { geometry, compareLanding, projection, reviewTransition, indirectChanges } from '../../scripts/hid/geometry.mjs';
import { assessRedistribution, forecastRecord, resourceScenario, simulateRoute, projectLandings } from '../../src/gsa/landing-simulation.mjs';
import { landingGraph, landingEvidence, usefulProbes } from '../../src/gsa/landing-hypotheses.mjs';
import { ontology } from '../../src/gsa/ontology.mjs';

const root = process.env.HID_CAPTURE;
const id = 'CAVA/2/4';
function session(t, local = false) {
  const dir = mkdtempSync(join(tmpdir(),'hid02-test-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  if (local) {
    mkdirSync(join(dir,'CAVA'));
    for (const path of ['verified.json','CAVA/before.jsonl.gz'])
      copyFileSync(join(root,path),join(dir,path));
  }
  return {dir, start:()=>openDialogue(local?dir:root,join(dir,'notes.jsonl'))};
}

test('shared offsets keep rivals open and a single transition cannot certify a law',()=>{
  const scene={frame:'example',tick:1,anchors:[{id:'a',point:[0,4]},{id:'b',point:[8,4]}],
    groups:[[{id:'c',point:[4,1]},{id:'d',point:[4,7]}]]};
  const graph=landingGraph(scene);
  assert.equal(graph.models.length,4);
  assert(graph.models.every(m=>m.status==='open' && m.expects==='occupancy'));
  assert(!ontology.data.schemas.sharedDisplacement);
  scene.groups[0][1].point=[4,8];
  assert.equal(landingGraph(scene).models.length,0);
  const motion={origin:[0,4],destination:[4,1],departed:true,arrived:true,referenceStable:true};
  for(const k of ['departed','arrived','referenceStable'])
    assert.equal(landingEvidence({...motion,[k]:false}).observedOffset,null);
  const probe={admissible:true,predictions:['moves','stays']};
  const dual={...probe,advancesGoal:true};
  assert.deepEqual(usefulProbes([probe,dual,{...dual,admissible:false}]),[dual]);
  assert.deepEqual(usefulProbes([{...dual,predictions:['stays','stays']}]),[]);
});

test('first click and second observation are independent of palette labels',{skip:!root},t=>{
  const turn=session(t).start(), first='CAVA/1/1';
  const {before}=turn({op:'show',id:first});
  turn({op:'skip',id:first,text:'test'});
  const {after}=turn({op:'reveal',id:first});
  const next=turn({op:'next'}).before;
  assert.deepEqual(next.frame,after.frame);
  const hypotheses=geometry(before.frame,1);
  assert.deepEqual(hypotheses.map(h=>h.site),[[21,36],[28,43]]);
  assert.deepEqual(geometry(before.frame.map(r=>r.map(v=>15-v)),1),hypotheses);
  const other=geometry(next.frame,2);
  assert.deepEqual(other.map(h=>h.site),[[14,50],[28,50]]);
  assert(other.every(h=>h.anchor.join()==='21,36' && h.offset.join()==='7,14'));
  assert.deepEqual(compareLanding(before,after),[{origin:[14,50],destination:[21,36],
    observedOffset:[7,-14],completeLawEstablished:false,continuationEstablished:false}]);
  assert.equal(compareLanding(before,before)[0].observedOffset,null);
});

test('oracle consultation is explicit, source-bound and never substitutes for human feedback',{skip:!root},t=>{
  const {dir}=session(t,true);
  const file='CAVA_description_raisonnement.md';
  const journal=join(dir,'oracle.jsonl');
  const start=()=>openDialogue(dir,journal,dir);
  const turn=start();
  const proposal={op:'proposal',id,text:'Essayer le clic',prediction:'départ',rival:'sélection',test:'lire la source'};
  const oracle={op:'oracle',id,first:2,last:2};
  turn({op:'show',id,free:true});
  assert.throws(()=>turn(proposal));
  turn({op:'read'});
  assert.throws(()=>turn(oracle),/Consigner/);
  const original=turn(proposal);
  assert.equal(turn(oracle).available,false);
  writeFileSync(join(dir,'CAVA',file),'solution cachée\nindice\nréponse');
  const ref=turn(oracle);
  assert.equal(ref.excerpt,'indice');
  assert.equal(ref.sha256.length,64);
  assert.throws(()=>turn({...oracle,last:4}));
  const resume=start();
  assert.throws(()=>resume(proposal),/apport/);
  resume({...proposal,parent:original.seq,contribution:'Indice compatible'});
  const history=resume({op:'history'});
  assert.deepEqual(history[0].oracleContext,[]);
  assert.deepEqual(history.at(-1).oracleContext,[ref.seq]);
  assert(!readFileSync(journal,'utf8').includes('solution cachée'));
  assert.throws(()=>resume({op:'reveal',id}),/Attendre/);
  resume({op:'agree',id,text:'Je valide sans avancer',advance:false});
  const accepted=start()({op:'history'}).at(-1);
  assert.equal(accepted.parent,history.at(-1).seq);
  assert.deepEqual(accepted.adoption,{scope:['codex','oracle'],targets:['worldModel','reasoningPrinciples'],
    oracleRefs:[ref.seq],pilot:false});
  resume({op:'agree',id,text:'Seulement Codex, sans avancer',scope:['codex'],advance:false});
  assert.deepEqual(resume({op:'history'}).at(-1).adoption.oracleRefs,[]);
  const next=resume({op:'next'});
  assert.throws(()=>resume({op:'agree',id:next.id,text:'Je valide'}));
  assert.throws(()=>resume({...proposal,id:next.id}),/apport/);
});

test('simulate state-dependent options, detect a missing landing and a remote indicator',{skip:!root},t=>{
  const turn=session(t).start();
  const id='CAVA/1/2', {before}=turn({op:'show',id});
  const plan=projection(before.frame,2);
  assert.equal(plan.route.path.length,6);
  assert.deepEqual(plan.route.path[0],[28,50]);
  turn({op:'skip',id,text:'test'});
  const {after}=turn({op:'reveal',id});
  const result=reviewTransition(before,after);
  assert.equal(result.redistribution.status,'supported');
  assert.deepEqual(result.redistribution.expected,[[21,36],[35,36]]);
  assert.deepEqual(result.indirect.regions,[[38,1,41,2]]);
  assert.equal(result.indirect.bars[0].delta,-4);
  assert.equal(result.indirect.bars[0].resourcePerCommand,null);
  assert.deepEqual(projection(after.frame,3).route.path,plan.route.path.slice(1));
  assert.equal(assessRedistribution(plan,result.evidence[0],[[21,36],[7,11]]).status,'revise');
  assert.equal(assessRedistribution(plan,result.evidence[0],[]).status,'unresolved');
  assert.deepEqual(indirectChanges([[1,0],[0,0]],[[1,0],[0,1]]).regions,[[1,1,1,1]]);
});

test('only prior revealed decisions contribute to the route and reserve review',{skip:!root},t=>{
  const turn=session(t).start();
  let current=turn({op:'show',id:'CAVA/1/1'});
  for (let step=1;step<=3;step++) {
    const id=current.id;
    turn({op:'skip',id,text:'test'});
    const {before,after}=turn({op:'reveal',id});
    if (step===3) {
      const expected=projection(before.frame,step).choices.find(c=>c.site.join()==='35,36');
      const {redistribution:r}=reviewTransition(before,after);
      assert.equal(expected.predictedSites.length,5);
      assert.deepEqual(new Set(r.observed.map(String)),new Set(expected.predictedSites.map(String)));
      assert.equal(r.status,'supported');
      // A sixth mark outside the expected geometry must not be filtered away.
      const changed=structuredClone(after);
      for(let y=12;y<18;y++) changed.frame[y].fill(after.frame[22][42],18,24);
      assert.equal(reviewTransition(before,changed).redistribution.status,'revise');
    }
    current=turn({op:'next'});
  }
  const {geometry,resource}=current.hidReview;
  assert.equal(geometry.supported,3);
  assert.equal(geometry.state,'reinforced');
  assert.deepEqual(resource.projectedRemainder,[14,18]);
  const {choices}=projection(current.before.frame,4);
  assert.deepEqual(choices.map(c=>c.path.length),[4,6,6,6,6]);
  assert.equal(turn({op:'resume'}).hidReview.geometry.supported,3);
  assert.equal(turn({op:'previous'}).hidReview.geometry.supported,2);
  assert.equal(turn({op:'previous'}).hidReview.resource,null);
  assert.equal(turn({op:'show',id:'CAVA/1/4',free:true}).hidReview,undefined);
});

test('a contradiction survives later support and an unrelated indicator cannot extend a trend',()=>{
  const sample=(status,track,from)=>({redistribution:{status},evidence:[{observedOffset:[1,2]}],
    indirect:{bars:[{track,from,to:from-3,delta:-3}]}});
  const trials=[sample('revise','a',12),sample('supported','b',9),sample('supported','b',6)];
  assert.equal(forecastRecord(trials).state,'review');
  assert.equal(resourceScenario(trials,3).samples,2);
  assert.equal(resourceScenario(trials,3).conditional,'shortfall');
  assert.equal(resourceScenario(trials,1).conditional,'uncertain');
  assert.equal(resourceScenario(trials.slice(0,2),2),null);
});

test('an endpoint restriction does not by itself forbid overflight',()=>{
  const scene={anchor:[0,0],goal:[4,0],sites:[[1,0],[2,0]],lit:[[2,0]],offset:[0,2]};
  const plan=projectLandings({...scene,allows:(op,a,b)=>op!=='land' || b[0]!==1});
  assert.equal(plan.choices[0].cost,2);
  assert.equal(plan.choices[0].distanceSquared,4);
  assert.equal(projectLandings({...scene,allows:(op,a)=>op!=='cross' || a[0]!==2}).route.status,'no-route-in-model');
});

test('retrospection separates the last distinct frame, the credited action and the next level',{skip:!root},t=>{
  const id='CAVA/1/4';
  const {start}=session(t);
  const turn=start();
  turn({op:'show',id});
  const request={op:'retrospect',id,exposeLevelEnd:true};
  assert.throws(()=>turn(request));
  const answer=turn({op:'note',id,text:'Bilan du niveau'});
  assert.throws(()=>turn({...request,request:answer.seq,exposeLevelEnd:false}));
  const report=turn({...request,request:answer.seq});
  assert.equal(report.id,'CAVA/1/7');
  assert.deepEqual(report.summary.credits,[0,1]);
  assert.equal(report.summary.nextLevel,2);
  assert.equal(report.summary.distinctImage,13);
  assert.equal(report.summary.images,14);
  assert.equal(report.summary.clickedTarget,true);
  assert.equal(report.summary.simulatedCost,1);
  assert(!report.after);
  assert.match(diagram(report),/Image 13 \/ 14/);
  const resume=start();
  assert.equal(resume({op:'resume'}).exposed,true);
  const previous=resume({op:'previous'});
  assert.equal(previous.exposed,true);
  assert.deepEqual(resume({op:'history'}),[]);
  const check=reviewTransition(previous.before,report.before);
  assert.equal(check.redistribution.status,'supported');
  assert.equal(check.redistribution.observed.length,3);
});

test('transfer uses the credited prefix and the next pilot decision only',{skip:!root},t=>{
  const turn=session(t).start(), id='CAVA/1/4';
  turn({op:'show',id});
  const {seq}=turn({op:'note',id,text:'Bilan du niveau'});
  const end=turn({op:'retrospect',id,request:seq,exposeLevelEnd:true});
  assert.equal(end.consolidation.distinctLandings,6);
  assert.equal(end.consolidation.corroboratedLayouts,6);
  assert.equal(end.consolidation.necessity,'untested');
  assert.deepEqual(end.consolidation.candidateDetours,[]);
  const current=turn({op:'next'});
  assert.deepEqual(current.consolidation,end.consolidation);
  assert.equal(current.id,'CAVA/2/1');
  assert(!current.after);
  assert(current.transfer.reused && current.transfer.compatible && current.transfer.goalRecognized);
  assert.equal(current.pilotVisit.validated,0);
  assert.equal(current.pilotVisit.direct,4);
  assert.equal(current.pilotVisit.distance,12);
  assert(!('proof' in current.pilotVisit));
  assert(!compareTransfer(end.consolidation,current.before,{...current.pilotVisit,observed:0}).reused);
  const free=turn({op:'show',id:current.id,free:true});
  assert(!free.pilotVisit && !free.transfer && !free.consolidation);
});

test('completion depends on identity, persistence and the current joint state',()=>{
  const members=['a','b'];
  const state=active=>({collected:active,pressed:active,transformed:active});
  const first=new Map([['a',state(true)],['b',state(false)],['display',state(true)]]);
  const second=new Map([['a',state(false)],['b',state(true)]]);
  const both=new Map([['a',state(true)],['b',state(true)]]);
  const partial=new Map([['b',state(true)]]);
  const check=(mode,...frames)=>assessCompleteness(members,mode,frames).status;
  assert.equal(check('collected',first,first),'incomplete');
  assert.equal(check('collected',first,partial),'complete');
  for (const mode of ['pressed','transformed']) {
    assert.equal(check(mode,first,second),'incomplete');
    assert.equal(check(mode,first,both),'complete');
    assert.equal(check(mode,both,second),'incomplete');
    assert.equal(check(mode,both,partial),'unknown');
    assert.equal(assessCompleteness([],mode,[both]).status,'unknown');
  }
  assert(!predictCollection([],[0,0],[[0,0]])[0].open);
});

test('a stable motif can reveal a change of substrate, not a landing',()=>{
  const prev=[2,7,2,7], lit=[9,7,9,7];
  const layers=compareLayers(prev,lit,2,9);
  assert.deepEqual(layers.background,[0,2]);
  assert.deepEqual(layers.motif,[1,3]);
  assert.equal(layers.offered,true);
  assert.equal(compareLayers(prev,prev,2,9).offered,false);
  assert.equal(compareLayers(prev,[9,7,2,7],2,9).offered,null);
  assert.equal(compareLayers(prev,[9,9,9,9],2,9).offered,null);
  assert.equal(compareLayers(prev,[],2,9).offered,null);
});

test('no family is necessary on the evidence of a failed baseline alone',()=>{
  const scene={sites:[[0,0],[1,2]],offset:[1,2],switches:[],gates:[{point:[1,2],ink:7,open:true}]};
  assert.equal(familyDependence(scene,[0,0],[],[8,8]).exclusions[0].status,'unknown');
  assert.equal(familyDependence(scene,[1,2],[],[0,0]).exclusions[0].status,'unknown');
});

test('a conditional route transfers without attributing a new plan to the pilot',{skip:!root},t=>{
  const turn=session(t).start(),id='CAVA/2/1';
  turn({op:'show',id});
  const request=turn({op:'note',id,text:'Bilan'}).seq;
  const end=turn({op:'retrospect',id,request,exposeLevelEnd:true});
  const {collection,distinctLandings,candidateDetours}=end.consolidation;
  assert.deepEqual(end.summary.credits,[1,2]);
  assert.equal(distinctLandings,9);
  assert.deepEqual(candidateDetours,[]);
  assert.equal(collection.directCost,4);
  assert.equal(collection.viaCost,12);
  assert(collection.matchesProjection && collection.supported);
  assert.deepEqual(collection.contacts.map(c=>[c.step,c.slot,c.progress.status]),
    [[4,1,'incomplete'],[7,0,'complete']]);
  const next=turn({op:'next'});
  assert.equal(next.id,'CAVA/3/1');
  assert(!next.after && !next.exposed && !next.transfer.reused);
  assert.deepEqual(next.transfer.anchor,[49,15]);
  assert.deepEqual(next.transfer.invitations,[[35,22],[42,29]]);
  assert.deepEqual(next.hidCollection.marks,[[56,8]]);
  assert.deepEqual(next.hidCollection.goal,[28,57]);
  assert.equal(next.hidCollection.viaStatus,'terrain-unverified');
  assert(!collectionQuestion(next.before,end.before,{offset:[7,14]}));
  const scene=next.hidGates, {marks,goal}=next.hidCollection;
  const click=[42,29];
  assert.deepEqual(scene.probes.map(p=>p.point),[click]);
  assert.deepEqual(scene.switches,[[21,43],[7,57]]);
  assert.deepEqual(scene.probes[0].targets.map(g=>[g.point,g.open]),[[[56,22],false],[[35,43],true]]);
  const frame=next.before.frame;
  assert(!checkProbe(scene,frame,frame,click));
  const other=gateScene(frame.map(row=>row.map(i=>15-i)),next.transfer,scene.width);
  assert.deepEqual(other.gates.map(g=>g.open),scene.gates.map(g=>g.open));
  assert.deepEqual(other.switches,scene.switches);
  const marksOnBoard=distributedIndicators(scene,frame,scene.anchor);
  assert.equal(marksOnBoard.consensus,scene.gates.find(g=>g.open).ink);
  assert.equal(distributedIndicators(scene,frame,scene.switches[0]).consensus,null);
  const route=options=>modeRoute(scene,click,marks,goal,options);
  assert.equal(route({allowFlip:false}).status,'no-route-in-model');
  const [closed,open]=scene.probes[0].targets;
  const dependence=familyDependence(scene,click,marks,goal);
  assert.deepEqual(dependence.exclusions.map(e=>e.status),['required-in-model','alternative-found']);
  const overlay=(rows,p)=>{
    const copy=structuredClone(rows),[ox,oy]=scene.anchor;
    for(let y=-3;y<3;y++) for(let x=-3;x<3;x++) {
      const pixel=frame[oy+y][ox+x];
      if(pixel!==scene.floor) copy[p[1]+y][p[0]+x]=pixel;
    }
    return copy;
  };
  const source=overlay(frame,click);
  const observe=rows=>reviewGateLanding(scene,frame,source,rows,click,open.point);
  assert.equal(observe(source).arrival,'unresolved');
  assert.equal(observe(overlay(source,open.point)).arrival,'unresolved');
  const arrival=overlay(frame,open.point);
  assert.equal(observe(arrival).arrival,'supported');
  const [gx,gy]=closed.point;
  arrival[gy-3][gx-3]=scene.floor;
  assert.equal(observe(arrival).verdict,'unknown');
  assert.equal(route({blocked:closed.ink}).status,'no-route-in-model');
  const alternate=route({blocked:open.ink});
  assert.deepEqual(alternate.path.at(-1),goal);
  assert(alternate.path.some(p=>String(p)===String(marks[0])));
  assert(!alternate.path.some(p=>scene.gates.some(g=>g.open && String(g.point)===String(p))));
  assert.equal(modeRoute(scene,open.point,marks,goal).path.length+1,route().path.length);
  const free=turn({op:'show',id:next.id,free:true});
  assert(!free.hidCollection && !free.transfer && !free.hidGates);
});

test('the guided visit omits proof paths and result fields',()=>{
  const visit={goal:'A',remaining:['B'],proof:{returnPath:['hidden']},outcome:'hidden'};
  const prior=visitPrior({library:{agenda:{model:{visit}}}});
  assert(!JSON.stringify(prior).includes('hidden'));
  visit.remaining.pop();
  assert.deepEqual(prior.remaining,['B']);
});

test('opening collection hypothesis uses only shapes and counts, no pilot itinerary or future file',{skip:!root},t=>{
  const turn=session(t,true).start();
  const id='CAVA/2/1';
  const {before,hidCollection:h}=turn({op:'show',id});
  assert.equal(h.changed,null);
  assert.equal(h.status,'hypothesis');
  assert.deepEqual(h.marks,[[38,11],[31,39]]);
  assert.deepEqual(h.slots,[[49,0,52,3],[54,0,57,3]]);
  assert.deepEqual(h.goal,[52,53]);
  assert.equal(h.directCost,4);
  assert.equal(h.viaCost,12);
  assert.equal(h.links.length,2);
  assert.deepEqual(h.projected.filter(s=>s.collected).map(s=>s.filled),[1,2]);
  assert(!h.projected.find(s=>s.open).reached);
  assert(h.projected.at(-1).reached);
  const recolor=before.frame.map(row=>row.map(ink=>15-ink));
  assert.deepEqual(collectionQuestion({frame:recolor,step:1}),h);
  assert(!turn({op:'show',id,free:true}).hidCollection);
  const other=structuredClone(before);
  for(let y=0;y<4;y++) other.frame[y].fill(5,54,58);
  assert.equal(collectionQuestion(other),undefined);
  const differentGate=structuredClone(before);
  for(let y=52;y<=53;y++) differentGate.frame[y].fill(5,51,53);
  assert.equal(collectionQuestion(differentGate),undefined);
});

test('collection is a conditional simulation with persistence, no double counting and separate arrival',()=>{
  const marks=[[1,1],[4,3],[2,5]],goal=[6,3];
  const states=predictCollection(marks,goal,[goal,marks[1],marks[1],marks[2],marks[0],goal]);
  assert.deepEqual(states.map(s=>s.filled),[0,1,1,2,3,3]);
  assert.deepEqual(states.map(s=>s.open),[false,false,false,false,true,true]);
  assert.deepEqual(states.map(s=>s.reached),[false,false,false,false,false,true]);
});

test('a remote display changes before the occluded site is readable, without future records',{skip:!root},t=>{
  const turn=session(t,true).start();
  turn({op:'show',id:'CAVA/2/1'});
  turn({op:'show',id:'CAVA/2/4'});
  const contact=turn({op:'next'}).hidLegend;
  assert.equal(contact.site,'pending');
  assert.deepEqual(contact.filledAtContact,[1]);
  assert.deepEqual(contact.retained,[]);
  const released=turn({op:'next'}).hidLegend;
  assert.equal(released.site,'absent-after-departure');
  assert.deepEqual(released.retained,[1]);
  assert.equal(released.association,'consistent');
  assert.equal(released.causeEstablished,false);
  assert.equal(released.accessEstablished,false);
  assert.equal(new Set(released.samples.map(s=>s.goalCenter)).size,1);
  assert.deepEqual(turn({op:'previous'}).hidLegend,contact);
  assert(!turn({op:'next',free:true}).hidLegend);
});

test('a restored mark or a transient indicator is not a persistent collection',()=>{
  const before={site:'present',slots:['empty']}, during={site:'covered',slots:['filled']};
  for(const after of [{site:'present',slots:['filled']},{site:'clear',slots:['empty']},
    {site:'unknown',slots:['filled']},{site:'clear',slots:['unknown']}])
    assert.equal(compareIndicator([before,during,after]).association,'unresolved');
});

test('identifying a slot requires a changed order and distinct observations',()=>{
  const a={item:'A',slot:1}, b={item:'B',slot:0};
  assert.equal(compareOrders([a,b],[b,a]),'item-linked');
  assert.equal(compareOrders([a,b],[{...b,slot:1},{...a,slot:0}]),'order-linked');
  for(const run of [[a,b],[a],[b,b],[b,{...a,slot:0}]])
    assert.equal(compareOrders([a,b],run),'unresolved');
});

test('the second marker changes the gate signal without proving access',{skip:!root},t=>{
  const turn=session(t,true).start();
  turn({op:'show',id:'CAVA/2/1'});
  turn({op:'show',id:'CAVA/2/7'});
  const pending=turn({op:'next'});
  assert.equal(pending.hidLegend.gateSignal,'unresolved');
  assert.equal(pending.pilotVisit.validated,1);
  const released=turn({op:'next'});
  assert.equal(released.pilotVisit.validated,2);
  assert.deepEqual(released.hidLegend.retained,[0]);
  assert.equal(released.hidLegend.gateSignal,'persistent-change-at-completion');
  assert.equal(released.hidLegend.accessEstablished,false);
});

test('a changed switch can require revisiting the same location',()=>{
  const system={start:[0,false],key:s=>s.join(),goal:([p])=>p===2,
    actions:([p,on])=>p===1?[0]:on?[2]:[1],step:([,on],p)=>[p,on || p===1]};
  assert.deepEqual(simulateRoute(system).path,[1,0,2]);
  assert.equal(simulateRoute({...system,budget:2}).status,'limit');
  assert.equal(simulateRoute({...system,actions:()=>[]}).status,'no-route-in-model');
});

test('agreement shows exactly one result and opens the next decision',{skip:!root},t=>{
  const {start}=session(t),turn=start();
  const {before}=turn({op:'show',id});
  const gesture=turn({op:'proposal',id,text:'Cliquer',prediction:'arrivée',rival:'sélection',test:'position'});
  const result=turn({op:'agree',id,text:'je valide'});
  assert.deepEqual(result.before,before);
  assert.deepEqual(result.after.frame,result.next.before.frame);
  assert.equal(result.next.id,'CAVA/2/5');
  assert(!result.next.after && !result.next.exposed);
  assert.equal(start()({op:'resume'}).id,result.next.id);
  assert.throws(()=>turn({op:'agree',id,text:'je valide',parent:gesture.seq}));
  assert.throws(()=>turn({op:'reveal',id:result.next.id}));
});

test('rival forecasts require site matches and intact shared predictions',()=>{
  const p=[1,1],q=[2,2],r=[3,3],s=[4,4];
  const read=(point,offered=true)=>({point,offered});
  const compare=rows=>contrastForecasts([p,q],[p,r],rows).verdict;
  assert.equal(compare([read(r,false),read(q),read(p)]),'first');
  assert.equal(compare([read(p),read(q,false),read(r)]),'second');
  assert.equal(compare([read(p),read(q)]),'unknown');
  assert.equal(compare([read(p),read(q),read(r,null)]),'unknown');
  assert.equal(compare([read(p),read(q),read(q,false),read(r,false)]),'unknown');
  assert.equal(compare([read(p,false),read(q),read(r,false)]),'neither');
  assert.equal(compare([read(p),read(q,false),read(r,false),read(s)]),'neither');
  assert.equal(contrastForecasts([p],[p],[read(p)]).verdict,'indistinguishable');
});

test('an unreadable destination is not a lost invitation',()=>{
  const view=offered=>({sites:[{point:[2,3],offered}]});
  assert.deepEqual(compareViewpoints(view(true),view(null)).unknown,[[2,3]]);
  assert.deepEqual(compareViewpoints(view(false),view(true)).gained,[[2,3]]);
});

test('a divergent click advances the verified branch, including after restart',{skip:!root},async t=>{
  const {start}=session(t),turn=start(),id='CAVA/3/1';
  const proposal={op:'proposal',id,text:'Clic',prediction:'arrivée',rival:'sélection',test:'position'};
  const agree={op:'agree',id,text:'je valide'};
  const prior='CAVA/2/1';
  turn({op:'show',id:prior});
  const request=turn({op:'note',id:prior,text:'Bilan'}).seq;
  turn({op:'retrospect',id:prior,request,exposeLevelEnd:true});
  assert.equal(turn({op:'next'}).id,id);
  turn({...proposal,click:[42,29]});
  const first=await turn(agree);
  assert.equal(first.branch,id);
  assert.equal(first.before.command,'ACTION6:42,29');
  const resume=start();
  assert.throws(()=>resume(agree),/périmée/);
  assert.throws(()=>resume(proposal),/Clic/);
  resume({...proposal,click:[35,43]});
  const next=await resume(agree);
  assert.equal(next.id,'CAVA/3/2');
  assert.deepEqual(next.before.frame,first.after.frame);
  assert.equal(next.before.command,'ACTION6:35,43');
  const goal=next.hidAccess.sites.find(s=>s.role==='goal');
  assert(goal.inRange && !goal.offered);
  assert.equal(next.hidAccess.attempted.landing.arrival,'supported');
  assert.equal(next.frameDigest,'bb532d6d63c84dabb8f18cb2657b739236637eb51c55f6c31b30d64c01e64a38');
  assert.equal((await start()({op:'resume'})).frameDigest,next.frameDigest);
  assert.throws(()=>resume({op:'frame',id,frame:1}),/masqué/);
  resume({...proposal,click:[28,29]});
  const third=await resume(agree);
  assert.equal(third.frameDigest,'624c4d92c03e4dce375ecd7c3699ea17535e12efb8b4b3434d6501423a5512fc');
  const {sites,attempted,panel,forecasts}=third.hidAccess;
  assert.equal(sites.filter(s=>s.offered).length,7);
  assert(sites.some(s=>s.role==='gate' && s.offered && String(s.point)==='35,43'));
  assert(attempted.inRange && attempted.offered && !attempted.landing.switchContact);
  assert.equal(attempted.landing.flipped,false);
  assert.deepEqual(panel.slots,['empty']);
  assert.deepEqual(forecasts,[{point:[21,43],ifSwitched:[[28,29],[7,36],[7,50]],
    ifUnchanged:[[14,29],[28,29],[7,36],[7,50],[35,50]]}]);
  const fourthTurn=start();
  fourthTurn({...proposal,click:[21,43]});
  const automatic={id,op:'autoAgree',text:'Test de validation automatique'};
  assert.throws(()=>fourthTurn(automatic),/Autorisation/);
  const fourth=await fourthTurn({...agree,autoUntilNextLevel:true});
  assert.equal(fourth.frameDigest,'9b0b3ed6abd33d962681b4ceeeee61f0014bdad1e2e52e437f9516e5bdbb8734');
  const {comparison,attempted:{landing}}=fourth.hidAccess;
  assert.equal(comparison.source,'recorded');
  assert.equal(comparison.verdict,'first');
  assert.equal(comparison.agreement,'consistent');
  assert.deepEqual(comparison.different.map(s=>s.point),[[14,29],[35,50]]);
  assert(comparison.different.every(s=>s.observed===false));
  assert.deepEqual(comparison.shared.filter(s=>s.observed).map(s=>s.point),forecasts[0].ifSwitched);
  assert.deepEqual(fourth.hidAccess.panel,panel);
  assert.equal(landing.gates.length,6);
  assert(landing.gates.every(g=>g.open===!g.wasOpen));
  assert.equal(landing.gates.filter(g=>g.open).length,3);
  fourthTurn({...proposal,click:[28,29]});
  const fifth=await fourthTurn({...automatic,request:fourth.agreement});
  assert.deepEqual(fifth.hidAccess.revisit.lost,[[35,43]]);
  assert.equal(fifth.hidAccess.revisit.retained.length,6);
  assert.equal(fifth.hidAccess.indicators.consensus,landing.gates.find(g=>g.open).ink);
  const history=fourthTurn({op:'history'});
  assert.equal(history.find(e=>e.seq===fifth.agreement).author,'Codex');
  assert.equal(history.find(e=>e.seq===fourth.agreement).author,'Yannick');
  assert.equal(history.find(e=>e.seq===fourth.agreement).untilLevel,4);
});

test('a game mandate permits a revised first move and expires on terminal state',{skip:!root},async t=>{
  const {dir,start}=session(t),turn=start(),id='CAVA/3/1';
  const proposal={op:'proposal',id,text:'Clic',prediction:'arrivée',rival:'sélection',test:'position'};
  turn({op:'show',id});
  turn({...proposal,click:[42,29]});
  await turn({op:'agree',id,text:'accord'});
  turn({...proposal,click:[35,43]});
  const mandate={op:'agree',id,text:'jusqu’au verdict',autoUntilWin:true,advance:false};
  assert.throws(()=>turn({...mandate,autoUntilNextLevel:true}),/Mandat/);
  const request=turn(mandate).seq;
  const automatic={op:'autoAgree',id,text:'révision',request};
  assert.throws(()=>turn(automatic),/Autorisation/);
  turn({...proposal,click:[35,43]});
  assert.throws(()=>turn({...automatic,request:request-1}),/Autorisation/);
  const second=await turn(automatic);
  assert.equal(second.before.step,2);
  const journal=join(dir,'notes.jsonl');
  const events=readFileSync(journal,'utf8').trim().split('\n').map(JSON.parse);
  for (const state of ['WIN','GAME_OVER']) {
    events.at(-1).state=state;
    writeFileSync(journal,events.map(e=>JSON.stringify(e)).join('\n')+'\n');
    const end=start();
    end({...proposal,click:[28,29]});
    assert.throws(()=>end(automatic),/terminée/);
    assert.throws(()=>end({op:'advance',id,agreement:second.agreement}),/terminée/);
  }
});

test('blind observation and graphic do not depend on the answer file',{skip:!root}, t=>{
  const {dir,start}=session(t,true);
  const turn=start();
  const first=turn({op:'show', id, free:true});
  assert(!first.exposed);
  assert.deepEqual(Object.keys(first.before),['id','code','level','step','frame','palette']);
  const view=turn({op:'read'});
  assert.equal(view.before.command,'ACTION6:38,11');
  assert.equal(view.before.frame[11][38],11);
  assert.throws(()=>turn({op:'reveal',id}),/Attendre/);
  assert.throws(()=>turn({op:'frame',id,frame:1}),/masqué/);
  writeFileSync(join(dir,'CAVA/after.jsonl.gz'),'contrefaçon');
  const again=start()({op:'resume'});
  assert.deepEqual(again.before,view.before);
  assert.equal(diagram(again),diagram(view));
  assert.equal(diagram(view),diagram(first));
  assert(!JSON.stringify(view).includes('outcome'));
});

test('human text, separate interpretation, correction and explicit return survive restart',{skip:!root},t=>{
  const {start}=session(t);
  const turn=start();
  turn({op:'show',id});
  const text='  Une remarque…\nAvec les accents et les espaces. ';
  const zones=[{id,side:'before',box:[35,8,40,13]}];
  const note=turn({op:'note',id,text,zones});
  assert.throws(()=>turn({op:'note',id,text,zones:[{id,side:'after',box:[0,0,4,4]}]}));
  const reform=turn({op:'codex',id,text:'Proposition',parent:note.seq});
  const result=turn({op:'reveal',id});
  assert.equal(result.after.frame[11][38],0);
  assert.equal(result.frameCount,8);
  assert.equal(turn({op:'frame',id,frame:2}).instant,2);
  const resume=start();
  resume({op:'correct',id,text:'Autre interprétation',parent:reform.seq});
  const notes=resume({op:'history'});
  assert.equal(notes[0].text,text);
  assert.deepEqual(notes[0].zones,zones);
  assert.equal(notes[0].timing,'prospective');
  assert.equal(notes[1].author,'Codex');
  assert.equal(notes[2].timing,'retrospective');
  assert.equal(notes[2].parent,reform.seq);
});

test('navigation marks earlier outcomes as exposed and permits links only to seen decisions',{skip:!root},t=>{
  const {start}=session(t);
  const turn=start();
  turn({op:'show',id});
  const earlier=turn({op:'previous'});
  assert(earlier.exposed);
  assert.equal(earlier.id,'CAVA/2/3');
  assert.equal(turn({op:'next'}).exposed,false);
  assert.throws(()=>turn({op:'note',id,text:'Lien',link:'CAVA/2/8'}));
  turn({op:'note',id,text:'Lien',link:earlier.id});
  const next=turn({op:'next'});
  assert(!next.exposed);
  assert.throws(()=>turn({op:'note',id,text:'Décision périmée'}));
  turn({op:'skip',id:next.id,text:'Passe'});
  assert.equal(start()({op:'previous'}).exposed,true);
  assert.equal(start()({op:'history'})[0].link,earlier.id);
});

test('all 50 pilot decisions render before the action, including a highlighted area',{skip:!root},t=>{
  const turn=session(t).start();
  for(const e of sample.sample) {
    const view=turn({op:'show',id:e.id});
    assert.equal(view.before.ticket,e.ticket);
    assert(!view.after);
    assert(diagram(view,[[0,0,5,5]]).includes('#ff64cb'));
  }
});
