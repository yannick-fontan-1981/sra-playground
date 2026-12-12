import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { measureChangedRegions, previewChangedRegions } from '../../../../src/logos-engine/v6-public-return-visuals.ts';
import { preparedChoiceRationale } from '../../../../src/sic/choice-prepared-rationale.ts';
import { previewReading, previewReturn, previewResultText } from '../../../../src/sic/witness-preview-reading.ts';

function example(vertical = false, ink = 3, epoch = 2) {
  const xy = (x,y) => vertical ? [y,x] : [x,y];
  const box = (x,y,u,v) => [...xy(x,y), ...xy(u,v)];
  const command = vertical ? 2 : 4, op = 'ACTION'+command;
  const before = Array.from({length:9},()=>Array(9).fill(0));
  for (let x=2;x<=4;x++) for (let y=3;y<=4;y++) {
    const [i,j] = xy(x,y);
    before[j][i] = ink;
  }
  const [i,j] = xy(6,3);
  before[j][i] = 9;
  const frame = structuredClone(before);
  frame[j][i] = ink;
  const digest = createHash('sha256').update(JSON.stringify(before)).digest('hex').slice(0,16);
  const ref = (level,revision,hash) => 'test:epoch:'+level+':revision:'+revision+':frame:'+hash;
  const level = epoch + 1, observationRef = ref(level,10,digest), end = ref(level,11,digest);
  const witness = {before:ref(epoch,3,'a'.repeat(16)),after:ref(epoch,4,'b'.repeat(16)),epoch,
    command:op, from:xy(4,3), indicated:xy(10,2), arrived:xy(8,3), peers:[],
    fromBox:box(1,1,3,2),arrivedBox:box(3,1,5,2),indicatorChanged:true,
    subjectForm:'c'.repeat(64),indicatorForm:'d'.repeat(64)};
  const p = {from:xy(6,7),indicated:xy(12,6),command:op,basis:'observed_in_previous_level',peers:[],witness};
  const choice = preparedChoiceRationale({phase:'witnessedPreview',a:op,b:op,rule:'subject_reaches_visible_indicator',
    refs:[],witnessedPreview:p},0,[observationRef]);
  const c = {...choice,capturedAt:{level,sequence:9,stepIndex:0,observationRef}};
  const observationFacts = {schema:'sic.preview-return.v1',beforeRef:observationRef,afterRef:end,peers:0,
    status:'contradicted',from:p.from,actual:[...p.from],indicated:p.indicated};
  const transient = {frame:1,changes:previewChangedRegions(before,frame,measureChangedRegions(before,frame))};
  const r = {sequence:10,sessionId:'test',fromLevel:level,toLevel:level,command,frameCount:2,changes:{totalPixels:0},
    publicResponse:{commandsUnchanged:true,available:[],unavailable:[],transient},
    nativeCheck:{family:'sic_test_prepared_effects',reason:'measure_prepared_return',matched:null,
      experimentVerdict:'refuted',observationRef:end,observationFacts}};
  const b = {before,after:structuredClone(before),frames:[frame,structuredClone(before)]};
  return {c,r,b};
}

test('The earlier arrival motivates a fresh test, with an exact half-pixel center and no imagined peers',()=>{
  const {c,r,b} = example(), why = previewReading(c,'reason'), check = previewReading(c,'expectation');
  assert.match(why,/level 2, Right.*tries Right.*pixel \(7, 4\)/);
  assert.match(check,/column 4, between rows 4 and 5.*Right.*pixel \(7, 4\).*settles/);
  assert.doesNotMatch(why+' '+check,/matching pieces|stayed|failed|always|will /);
  const clause = previewReturn(c,r,b), text = previewResultText(c,clause);
  assert.match(text,/temporary.*ended where it started.*pixel \(7, 4\).*here.*commands/);
  clause.clauses[2].object.location.column++;
  assert.equal(previewResultText(c,clause),undefined);
});

test('A rotated and recolored trial uses the new witness, axis and destination',()=>{
  const {c,r,b} = example(true,7,4);
  assert.match(previewReading(c,'reason'),/level 4, Down.*pixel \(4, 7\)/);
  assert.match(previewReading(c,'expectation'),/row 4, between columns 4 and 5.*Down.*pixel \(4, 7\)/);
  assert.match(previewResultText(c,previewReturn(c,r,b)),/row 4, between columns 4 and 5.*pixel \(4, 7\)/);
});

test('Why and Check are matched to their own native clauses, independently of the return',()=>{
  const {c} = example();
  const why = previewReading(c,'reason'), check = previewReading(c,'expectation');
  const changed = structuredClone(c);
  changed.expected.prediction.object.column++;
  assert.equal(previewReading(changed,'reason'),why);
  assert.equal(previewReading(changed,'expectation'),undefined);
  c.clause.clauses[2].subject.command = 3;
  assert.equal(previewReading(c,'reason'),undefined);
  assert.equal(previewReading(c,'expectation'),check);
});

test('Foreign, future, ambiguous and geometrically inconsistent witnesses stay unqualified',()=>{
  for (const alter of [
    c=>c.evidence.pop(), c=>c.evidence.shift(), c=>c.evidence.splice(1,1), c=>c.facts.offset++,
    c=>c.capturedAt.level++, c=>c.criterion='other', c=>c.facts.b='ACTION3',
    (_,p)=>delete p.witness, (_,p)=>p.peers.push([6,5]), (_,p)=>p.basis='observed_here',
    (_,p)=>p.indicated[0]++, (_,p)=>p.from[1]++, (_,p)=>p.witness.command='ACTION3',
    (_,p)=>p.witness.epoch++, (_,p)=>p.witness.fromBox[0]++, (_,p)=>p.witness.arrivedBox[3]++,
    (_,p)=>p.witness.indicated[1]+=2, (_,p)=>p.witness.indicatorChanged=false,
    (c,p)=>{p.witness.before=c.evidence[1]='other:epoch:2:revision:3:frame:'+'a'.repeat(16);},
    (c,p)=>{p.witness.after=c.evidence[2]='test:epoch:2:revision:15:frame:'+'b'.repeat(16);}
  ]) {
    const {c,r,b} = example();
    alter(c,c.facts.preview);
    for(const field of ['reason','expectation']) assert.equal(previewReading(c,field),undefined,String(alter));
    assert.equal(previewReturn(c,r,b),undefined,String(alter));
  }
});

test('No conclusion from an isolated frame, an altered board, or a conflicting native verdict',()=>{
  for (const alter of [
    r=>r.frameCount++, r=>r.command=1, r=>r.toLevel++, r=>r.sequence++, r=>r.restart=true,
    r=>r.changes.totalPixels++, r=>r.publicResponse.commandsUnchanged=false,
    r=>delete r.publicResponse.transient, r=>r.publicResponse.transient.changes.totalPixels++,
    r=>r.nativeCheck.experimentVerdict='supported', r=>r.nativeCheck.matched=true,
    (_,b)=>delete b.frames, (_,b)=>b.frames.reverse(), (_,b)=>b.frames[0][1][1]=4,
    (_,b)=>b.frames[0]=b.before, (_,b)=>b.after[1][1]=5, (_,b)=>b.frames[1].pop(),
    (_,b)=>{b.before[1][1]=b.after[1][1]=b.frames[0][1][1]=b.frames[1][1][1]=7;},
    (_,b,f)=>f.status='unobserved', (_,b,f)=>f.actual=null, (_,b,f)=>f.peers++,
    (_,b,f)=>f.afterRef=f.beforeRef, (_,b,f)=>f.indicated[1]++, (_,b,f)=>f.actual[0]++
  ]) {
    const {c,r,b} = example();
    alter(r,b,r.nativeCheck.observationFacts);
    assert.equal(previewReturn(c,r,b),undefined,String(alter));
  }
});
