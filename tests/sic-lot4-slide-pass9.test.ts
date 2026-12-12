import test from 'node:test';
import assert from 'node:assert/strict';
import { slideContactFinding } from '../src/sic/slide-contact-return.ts';
import { controlFinding, controlSample } from '../src/sic/slide-control-return.ts';
import { renderSentence, isReasoningClause } from '../src/sic/reasoning-english.ts';

const criterion='cavity-access.measured-stop-or-contrasting-control.v1', family='sic_cavity_access';
function sample(won:boolean) {
  const scene=(start:number)=>Array.from({length:20},(_,y)=>Array.from({length:20},(_,x)=>
    y>=8 && y<12 && (x>=2 && x<6 || x>=start && x<start+4)?5:0));
  const target=[2,8,5,11];
  const choice={criterion,capturedAt:{observationRef:'first'},evidence:['first'],
    facts:{command:'ACTION3',strategy:'compare_access_to_slot',openings:[target]}};
  const observationFacts={family,schema:'sic.slide-contact.v1',input:'ACTION3',target,
    frameIndex:1,beforeRef:'first',afterRef:'next'};
  const receipt={command:3,fromLevel:3,toLevel:won?4:3,nativeCheck:{family,matched:null,
    observationRef:'next',reason:won?'official_boundary':'observe_slide_and_stop',observationFacts}};
  const boards={before:scene(14),frames:[scene(10),scene(6)]};
  return {boards,choice,observationFacts,run:()=>slideContactFinding(receipt as never,choice as never,won,boards)};
}
for(const won of [false,true])test('locate a joined edge without inferring entry, completion '+won,()=>{
  const {run,boards,observationFacts}=sample(won);
  const result=run();
  assert.ok(result && isReasoningClause(result));
  const text=renderSentence(result);
  assert.match(text,/Frame 2 .*pixel \(8, 10\).*pixel \(4, 10\).*connected region/);
  assert.match(text,won?/completed level 3/:/Level 3 remained open/);
  assert.match(text,/entry of a piece remains unconfirmed/);
  observationFacts.frameIndex=0;assert.equal(run(),undefined);
  observationFacts.frameIndex=1;
  for(const row of boards.frames[1]!.slice(8,12))row[6]=0;
  assert.equal(run(),undefined);
});
test('reject foreign, ambiguous or post-transition contacts',()=>{
  const a=sample(true);a.observationFacts.afterRef='unrelated';assert.equal(a.run(),undefined);
  const b=sample(true);b.choice.facts.openings.push(b.observationFacts.target);assert.equal(b.run(),undefined);
  const c=sample(false);c.boards.frames[0]!.slice(0,6).forEach(row=>row.fill(5));assert.equal(c.run(),undefined);
});
test('the first step of a tracked square differs from its final displacement',()=>{
  const scene=(x0:number,k:number)=>Array.from({length:20},(_,y)=>Array.from({length:24},(_,x)=>
    y>=7&&y<=8&&x>=x0&&x<x0+2?5:y>=2&&y<=3&&x>=k&&x<k+2?3:y>=12&&y<=13&&x>=15+k&&x<17+k?4:0));
  const boards={before:scene(12,1),after:scene(10,3),frames:[scene(14,1),scene(10,3)]};
  const command='ACTION4';
  const choice={criterion,capturedAt:{observationRef:'a'},evidence:['a'],
    facts:{command,strategy:'learn_slide_control',tracked:{box:[12,7,13,8],ink:5}}};
  const receipt={command:4,fromLevel:1,toLevel:1,nativeCheck:{family,reason:'observe_slide_and_stop',matched:null,
    observationRef:'b',observationFacts:controlSample(command,'a','b',boards)}};
  const run=()=>renderSentence(controlFinding(receipt as never,choice as never,boards)!);
  assert.match(run(),/Frame 1 .*tracked square moved right.*settled board shows the tracked square at pixel \(11, 8\).*direct effect .* unconfirmed/);
  choice.facts.tracked.ink=7;assert.doesNotMatch(run(),/tracked square/);
});

test('Only a single uninterrupted track between enclosed edges explains an apparent reversal',()=>{
  const scene=(x0:number,k:number)=>Array.from({length:24},(_,y)=>Array.from({length:24},(_,x):number=>
    x<2||y<2||x>21||y>21?2:y>=8&&y<=9&&x>=x0&&x<x0+2?5:
      y>=4&&y<=5&&x>=k&&x<k+2?3:y>=16&&y<=17&&x>=8+k&&x<10+k?4:0));
  const before=scene(16,4), after=scene(6,6), command='ACTION4';
  const choice={criterion,capturedAt:{observationRef:'a'},evidence:['a'],
    facts:{command,strategy:'learn_slide_control',tracked:{box:[16,8,17,9],ink:5}}};
  const run=(frames:number[][][])=>{
    const boards={before,after,frames};
    const receipt={command:4,fromLevel:1,toLevel:1,nativeCheck:{family,reason:'observe_slide_and_stop',matched:null,
      observationRef:'b',observationFacts:controlSample(command,'a','b',boards)}};
    const out=controlFinding(receipt as never,choice as never,boards);
    assert.ok(out && isReasoningClause(out));
    return renderSentence(out);
  };
  const frames=[18,20,2,4,6].map(x=>scene(x,6));
  assert.match(run(frames),/Frame 2 .*edge at pixel \(21, 9\).*Frame 3 .*opposite edge at pixel \(3, 9\).*settled board.*unconfirmed/);
  assert.doesNotMatch(run(frames.filter((_,i)=>i!==1)),/opposite edge/);
  assert.doesNotMatch(run([scene(18,6),...frames, ...frames]),/opposite edge/);
  const obscured=structuredClone(frames);
  obscured[2]![9]![1]=0;
  assert.doesNotMatch(run(obscured),/opposite edge/);
  for (const row of frames[1]!.slice(12,14)) row.fill(5,8,10);
  assert.doesNotMatch(run(frames),/opposite edge|tracked square/);
});
