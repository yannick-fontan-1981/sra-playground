import test from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { openDialogue } from '../../scripts/hid/dialogue.mjs';
import { diagram } from '../../scripts/hid/chat.mjs';
import { sample } from '../../scripts/hid/episode.mjs';
import { geometry, compareLanding } from '../../scripts/hid/geometry.mjs';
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
  const next=resume({op:'next'});
  assert.throws(()=>resume({...proposal,id:next.id}),/apport/);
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
