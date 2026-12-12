import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {measureCoupledPairs} from '../../../../src/logos-engine/v6-coupled-pair-observation.ts';
import {measurePressureField} from '../../../../src/sic/pressure-coupled-route.ts';
import {coupledClarityRationale, coupledPressureClaritySites} from '../../../../src/sic/choice-coupled-clarity.ts';
import {captureChoiceRationale} from '../../../../src/sic/choice-rationale.ts';
import {probeReading, probeReturn} from '../../../../src/sic/probe-reading.ts';
import {isReasoningClause, renderSentence} from '../../../../src/sic/reasoning-english.ts';
import {measuredObservation} from '../../../../src/sic/measured-observation.ts';
import {exactFieldDigest, exactFieldPresentation, planReading} from '../../../../src/sic/resolution-explanation-migration.ts';

const hash = grid => createHash('sha256').update(JSON.stringify(grid)).digest('hex').slice(0,16);
const ref = (n, grid) => 'trial:epoch:2:revision:' + n + ':frame:' + hash(grid);
const family = 'sic_verify_coupled_route';

// Build two unrelated plate/gate groups and measure the grid as the native reader would.
// The same input can move the two pieces in either relative direction.
function trial({command=3, inward=true, unit=3, width=12, row=4, inks=[1,8,4,11]}={}) {
  const [floor,paint,first,second] = inks;
  const grid = Array.from({length:9*unit+1},()=>Array(width*unit+1).fill(floor));
  const tile = (rows,x,y,ink) => {
    for(let i=0;i<unit;i++)rows[1+y*unit+i].fill(ink,1+x*unit,1+(x+1)*unit);
  };
  for(const [y,color] of [[1,first],[7,second]]) {
    tile(grid,1,y,color);
    for(let x=4;x<7;x++)tile(grid,x,y,color);
  }
  const before=structuredClone(grid), after=structuredClone(grid);
  const left=2, right=width-3;
  const dx = command<=2 ? 0 : inward ? 1 : -1;
  const dy = command===1 ? -1 : command===2 ? 1 : 0;
  for(const [x,d] of [[left,dx],[right,-dx]]) {
    tile(before,x,row,paint);
    tile(after,x+d,row+dy,paint);
  }
  const pair=measureCoupledPairs(before).find(p=>p.value===paint);
  const {field,positions}=measurePressureField(before,pair,floor);
  assert.equal(field.relations.length,2);
  const order=['ACTION1','ACTION2','ACTION3','ACTION4'];
  const prior=[[[0,-1],[0,-1]],[[0,1],[0,1]],[[-dx,0],[dx,0]]];
  const samples=Object.fromEntries(order.slice(0,command-1).map((key,i)=>[key,prior[i]]));
  const at={observationRef:ref(8,before),sequence:7,level:2,stepIndex:0};
  const facts={kind:'probe',input:order[command-1],untested:order.slice(command-1),samples,
    previous:positions,route:[],remaining:0,selectedObstacle:false,knownSelection:false,
    field,alternatives:[],sites:coupledPressureClaritySites({field,positions},[],0)};
  const c=captureChoiceRationale(coupledClarityRationale(facts,[at.observationRef]),at);
  assert.ok(c);
  const r={sessionId:'trial',sequence:8,command,fromLevel:2,toLevel:2,frameCount:1,
    nativeCheck:{family,matched:null,reason:'measure_both_displacements_on_the_current_board',
      boardFingerprint:hash(after),observationRef:ref(9,after)}};
  return {c,r,b:{before,after,frames:[after]},tile,floor,paint,row,left,right,unit};
}

function read({c,r,b}) {
  const clause=probeReturn(c,r,b);
  if(clause){assert.ok(isReasoningClause(clause));return renderSentence(clause);}
}

test('The choice gives the test order and meeting goal. The check locates both pieces and the passage test',()=>{
  const {c}=trial(), why=probeReading(c,'reason'), check=probeReading(c,'expectation');
  assert.match(why,/Left/);
  assert.match(why,/meet/);
  assert.match(why,/next|first|before|order/);
  assert.match(check,/row 5/);
  assert.match(check,/\b3\b.*\b10\b/);
  assert.match(check,/plate/);
  assert.match(check,/passage/);
  assert.doesNotMatch(why+' '+check,/moved closer|moved apart|passages stayed|confirmed/);
  assert.match(probeReading(trial({command:4}).c,'reason'),/last|only/);
});

test('The same test and prediction allow contrary outcomes. Both reports track the returned positions',()=>{
  const a=trial(), b=trial({inward:false});
  assert.deepEqual(a.c,b.c);
  for(const field of ['reason','expectation'])assert.equal(probeReading(a.c,field),probeReading(b.c,field));
  const closer=read(a), farther=read(b);
  assert.match(closer,/Left/);
  assert.match(closer,/\b4\b.*\b9\b/);
  assert.match(farther,/\b2\b.*\b11\b/);
  assert.match(closer,/narrow|reduc|closer|decreas/);
  assert.match(farther,/increas|apart|widen|farther/);
  for(const text of [closer,farther]) {
    assert.match(text,/passages.*unchanged/i);
    assert.doesNotMatch(text,/confirmed|always|win|proved/);
  }
});

test('The last test recalls the measured Left response without predicting a reversal for Right',()=>{
  const a=trial({command:4,inward:true}), b=trial({command:4,inward:false});
  const whyA=probeReading(a.c,'reason'), whyB=probeReading(b.c,'reason');
  assert.match(whyA,/Left moved the pieces apart/);
  assert.match(whyB,/Left brought the pieces closer/);
  for(const why of [whyA,whyB]) {
    assert.match(why,/Right is the last untested direction/);
    assert.doesNotMatch(why,/Right (will|should|moved|brought)/);
  }
  assert.equal(probeReading(a.c,'expectation'),probeReading(b.c,'expectation'));
  assert.match(read(a),/Right.*narrowed/);
  assert.match(read(b),/Right.*increased/);
});

test('Recolored, shifted and resized pieces can move together without changing their spacing',()=>{
  for(const command of [1,2]){
    const z=trial({command,row:3,width:11,unit:5,inks:[6,2,10,0]});
    const text=read(z);
    assert.match(text,command===1 ? /Up/ : /Down/);
    assert.match(text,/row 4/);
    assert.match(text,command===1 ? /row 3/ : /row 5/);
    assert.match(text,/spacing|separation|distance/);
    assert.match(text,/unchanged/);
  }
});

test('An incoherent probe, missing evidence or a substituted clause cannot authorize a new plan reading',()=>{
  for(const damage of [
    c=>c.evidence=[], c=>c.facts.untested.reverse(), c=>c.facts.samples.ACTION3=[[1,0],[-1,0]],
    c=>c.facts.samples.ACTION1[0]=[2,0], c=>c.facts.sites.pieces.reverse(),
    c=>c.facts.sites.matchingAppearance=false, c=>c.facts.previous[0]++,
  ]){
    const {c}=trial();damage(c);
    for(const field of ['reason','expectation'])assert.equal(probeReading(c,field),undefined,String(damage));
  }
  const {c}=trial();c.clause.clauses[1].subject.command=2;
  assert.equal(probeReading(c,'reason'),undefined);
  const other=trial().c;other.expected.clauses.pop();
  assert.equal(probeReading(other,'expectation'),undefined);
});

test('A missing, contradictory, mismatched or multi-frame return cannot establish the motion',()=>{
  for(const damage of [
    z=>z.r.command=4, z=>z.r.nativeCheck.matched=false, z=>z.r.nativeCheck.matched=true,
    z=>delete z.r.nativeCheck, z=>z.r.nativeCheck.reason='verify_joint_positions_and_held_passages',
    z=>delete z.b.frames, z=>z.b.frames=[], z=>z.b.frames=[z.b.before], z=>z.r.frameCount=2,
    z=>z.r.toLevel++, z=>z.c.evidence=[], z=>z.r.sequence++, z=>z.r.gameOver=true,
    z=>delete z.r.nativeCheck.observationRef, z=>z.r.nativeCheck.family='other',
  ]){
    const z=trial();damage(z);assert.equal(read(z),undefined,String(damage));
  }
});

test('Even correctly stamped boards must show two intact steps and unchanged plates and gates',()=>{
  for(const damage of [
    z=>z.tile(z.b.after,1,1,z.floor), z=>z.tile(z.b.after,4,7,z.floor),
    z=>z.b.after[1+z.unit*z.row][1+z.unit*(z.left+1)]=z.floor,
    z=>z.tile(z.b.after,z.left+1,z.row,z.floor), z=>z.tile(z.b.after,0,0,z.paint),
    z=>{z.tile(z.b.after,z.left+1,z.row,z.floor);z.tile(z.b.after,z.left,z.row,z.paint);},
    z=>{z.tile(z.b.after,z.left+1,z.row,z.floor);z.tile(z.b.after,z.left+2,z.row,z.paint);},
  ]){
    const z=trial();damage(z);
    z.r.nativeCheck.observationRef=ref(9,z.b.after);
    z.r.nativeCheck.boardFingerprint=hash(z.b.after);
    assert.equal(read(z),undefined,String(damage));
  }
});

test('The common reader binds each observation to this exact pair of consecutive boards',()=>{
  const z=trial(), plan={family,resolutionEvidence:{choice:z.c}};
  const observe=()=>measuredObservation(z.r,plan,false,z.b);
  assert.equal(renderSentence(observe()),read(z));
  z.r.nativeCheck.observationRef=ref(10,z.b.after);
  assert.equal(observe(),undefined);
  z.r.nativeCheck.observationRef=ref(9,z.b.before);
  assert.equal(observe(),undefined);
});

test('Each channel needs its own approval. The before frame alone only supports Why and Check',()=>{
  const {c,r,b}=trial(), returnedRef=r.nativeCheck.observationRef;
  const knownEvidence=new Set(c.evidence);
  const args={gameCode:'TEST',choice:c,knownEvidence};
  const why={...args,field:'reason',clause:c.clause,legacy:'Measure this input.'};
  const check={...args,field:'expectation',clause:c.expected,legacy:'Watch both pieces.'};
  const result={...args,field:'result',clause:probeReturn(c,r,b),returnedRef,legacy:'The pieces moved.'};
  const w=planReading(why), k=planReading(check);
  assert.equal(w.text,probeReading(c,'reason'));
  assert.equal(k.text,probeReading(c,'expectation'));
  assert.notEqual(w.signature,k.signature);
  assert.equal(exactFieldDigest(result),undefined);
  knownEvidence.add(returnedRef);
  const token=exactFieldDigest(result);
  assert.ok(token);
  const registry={TEST:{}};
  for(const [entry,signature] of [[why,w.signature],[check,k.signature],[result,token]]){
    assert.equal(exactFieldPresentation(entry,registry),undefined);
    const list=registry.TEST[entry.field]=[];
    list[c.capturedAt.sequence]=signature;
    assert.equal(exactFieldPresentation(entry,registry).status,'composed_qualified');
  }
  knownEvidence.delete(returnedRef);
  assert.equal(exactFieldPresentation(result,registry),undefined);
  assert.equal(exactFieldPresentation(why,registry).text,w.text);
  assert.equal(exactFieldPresentation(check,registry).text,k.text);
});
