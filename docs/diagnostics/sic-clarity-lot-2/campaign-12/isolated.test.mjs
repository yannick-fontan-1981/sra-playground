import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import test from 'node:test';
import {operandCompositionChoice} from '../../../../src/sic/choice-composition-rationales.ts';
import {coupledClarityRationale} from '../../../../src/sic/choice-coupled-clarity.ts';
import {gravityClarityRationale} from '../../../../src/sic/choice-gravity-clarity.ts';
import {preparedChoiceRationale} from '../../../../src/sic/choice-prepared-rationale.ts';
import {captureChoiceRationale} from '../../../../src/sic/choice-rationale.ts';
import {isolatedReading, isolatedReturn, isolatedResultText} from '../../../../src/sic/isolated-readings.ts';
import {isReasoningClause} from '../../../../src/sic/reasoning-english.ts';
import {measuredObservation} from '../../../../src/sic/measured-observation.ts';
import {planReading, exactFieldDigest, exactFieldPresentation} from '../../../../src/sic/resolution-explanation-migration.ts';

const palette=['#000000','#ffffff','#2765d3','#ffa033','#43d9eb'];
const hash=rows=>createHash('sha256').update(JSON.stringify(rows)).digest('hex').slice(0,16);
const ref=(n,rows=[[n]],level=4)=>`sample:epoch:${level}:revision:${n}:frame:${hash(rows)}`;
const grid=()=>Array.from({length:21},()=>Array(19).fill(0));
const square=(rows,x,y,ink,size=3)=>{for(let k=y;k<y+size;k++)rows[k].fill(ink,x,x+size);};
function fixture(before,after,makeChoice,command,clickPosition,family,reason,matched,facts,experimentVerdict) {
  const observationRef=ref(12,before);
  const c=captureChoiceRationale(makeChoice(observationRef),{observationRef,level:4,sequence:11,stepIndex:0});
  assert.ok(c);
  const b={before,after,frames:[structuredClone(after),after]};
  const r={sessionId:'sample',sequence:12,command,clickPosition,fromLevel:4,toLevel:4,frameCount:2,
    nativeCheck:{family,reason,matched,experimentVerdict,observationFacts:facts && {...facts,beforeRef:observationRef}}};
  const stamp=()=>{
    const g=r.nativeCheck;
    g.boardFingerprint=hash(after);g.observationRef=ref(13,after);
    if (facts) g.observationFacts.afterRef=g.observationRef;
  };
  stamp();
  return {c,b,r,stamp};
}
function fall() {
  const before=grid(), width=5, at=11, origin=[2,2], pitch=4;
  square(before,13,1,2);square(before,5,13,4);before[10][6]=1;
  const after=[...before.slice(4),...grid().slice(0,4)];
  const tiles=Array(25).fill('air');tiles[3]='inverter';tiles[16]='wall';
  const evidence=[ref(8)],scene={width,at,pitch,origin,tiles,inverterInk:2,actor:[6,10,6,10]};
  const sites={landing:[1,2],selected:[3,0],support:[1,3],supportPresentBefore:true,newSupports:[],previousDirection:-1};
  const f={edit:'invert',direction:1,frontier:false,unknownEdit:false,at,landing:at,scene,sites,inversionEvidence:evidence};
  return fixture(before,after,now=>gravityClarityRationale(f,[now,...evidence]),6,[14,2],
    'sic_protect_gravity_route','blocking_tile_removed_in_gravity_path',true,
    {schema:'sic.aligned-fall.v1',start:at,end:6,width,selected:3,shift:1,landing:2,supports:[],
      cleared:false,opened:false,solidified:false,inverted:false,spreadInstead:false});
}
function pair() {
  const before=grid(),after=grid();
  for(const x of [1,9])square(before,x,5,4);
  for(const [x,y] of [[4,5],[12,5],[4,14]])square(after,x,y,4);
  const sites={unit:'pixel',pieces:[[1,5],[9,5]],matchingAppearance:true,projected:null,meeting:null,changes:[],crossings:[],occupied:[]};
  const facts={kind:'probe',input:'ACTION2',untested:['ACTION2','ACTION3','ACTION4'],samples:[{input:'ACTION1',first:[0,0],second:[0,0]}],
    previous:[[5,1,7,3],[5,9,7,11]],route:null,remaining:1,retained:true,gapBefore:8,alternatives:[],sites};
  return fixture(before,after,now=>coupledClarityRationale(facts,[now]),2,undefined,
    'sic_verify_coupled_route','compare_both_piece_returns',null);
}
function preview() {
  const before=grid(),after=grid();
  for (const rows of [before,after]) { square(rows,2,7,1);square(rows,12,3,1); }
  before[8][3]=3;after[4][13]=3;
  const witness={before:ref(3,[[1]],2),after:ref(4,[[2]],2),epoch:2,command:'ACTION6:6,5',from:[4,8],indicated:[12,10],
    arrived:[12,10],fromBox:[1,3,3,5],arrivedBox:[5,4,7,6],indicatorForm:'mark',subjectForm:'body',indicatorChanged:true,peers:[]};
  const p={command:'ACTION6:13,4',basis:'observed_in_previous_level',from:[6,16],indicated:[26,8],peers:[],witness};
  const experiment={phase:'witnessedPreview',a:p.command,b:p.command,rule:'subject_reaches_visible_indicator',refs:[],witnessedPreview:p};
  return fixture(before,after,now=>preparedChoiceRationale(experiment,0,[now]),6,[13,4],
    'sic_test_prepared_effects','measure_prepared_return',null,
    {schema:'sic.preview-return.v1',status:'realized',from:p.from,indicated:p.indicated,actual:p.indicated,peers:0},'supported');
}
function strips() {
  const before=grid();
  for (const x of [3,14])for(let y=12;y<15;y++)before[y][x]=2;
  for(let y=2;y<5;y++)before[y][14]=1;
  const after=structuredClone(before);
  for(let y=2;y<5;y++)after[y][14]=2;
  const sourceRefs=[1,3,7,9].map(n=>ref(n));
  const o={target:[14,2,14,4],role:'stripe',before:'1/1/1',after:'2/2/2',kept:[[3,12,3,14],[14,12,14,14]],
    keptRefs:[sourceRefs.slice(0,2),sourceRefs.slice(2)],sourceRefs,correspondence:0,index:0,steps:[{input:'ACTION6:14,3'}]};
  return fixture(before,after,now=>operandCompositionChoice(o,[now,...sourceRefs]),6,[14,3],
    'sic_test_observed_compositions','operand_and_preserved_sites_confirmed',true);
}
function read({c,b,r}) {
  const clause=isolatedReturn(c,r,b);
  assert.ok(clause && isReasoningClause(clause));
  const plan={family:r.nativeCheck.family,resolutionEvidence:{choice:c}};
  assert.deepEqual(measuredObservation(r,plan,false,b),clause);
  return {why:isolatedReading(c,'reason',palette),check:isolatedReading(c,'expectation',palette),
    result:isolatedResultText(c,clause,palette),clause};
}
test('A scrolling view preserves the supported position but cannot establish the inversion',()=>{
  const z=fall(),{why,check,result}=read(z);
  assert.match(why,/row 1, column 4.*earlier.*row 4, column 2/);
  assert.match(check,/row 3, column 2.*support.*does it open/);
  assert.match(result,/shifted down 1 row.*row 2, column 2.*still needs/);
  assert.doesNotMatch(result,/reversed|opened/);
  z.b.after[10][6]=0;z.stamp();
  assert.equal(isolatedReturn(z.c,z.r,z.b),undefined);
});
test('A third square prevents pairing even if the two closest have the same offset',()=>{
  const z=pair(),{why,check,result}=read(z);
  assert.match(why,/Up left both.*Down comes next.*together/);
  assert.match(check,/3×3.*\(2, 6\).*\(10, 6\)/);
  assert.match(result,/three 3×3.*\(5, 6\).*\(13, 6\).*\(5, 15\).*cannot tell/);
  square(z.b.after,4,14,0);z.stamp();
  assert.equal(isolatedReturn(z.c,z.r,z.b),undefined);
});
test('The transferred click addresses the current mark and the return checks both patches',()=>{
  const z=preview(),{why,check,result}=read(z);
  assert.match(why,/level 2.*\(7, 6\).*\(14, 5\)/);
  assert.match(check,/\(4, 9\).*\(14, 5\)/);
  assert.match(result,/\(4, 9\).*\(14, 5\).*old position/);
  assert.doesNotMatch(why+check+result,/peers|other pieces/);
  z.b.after[8][3]=3;z.stamp();
  assert.equal(isolatedReturn(z.c,z.r,z.b),undefined);
});
test('An absent native Check can be derived from the operand and both preserved strips',()=>{
  const z=strips(),{why,check,result}=read(z);
  assert.equal(z.c.expected,undefined);
  assert.match(why,/already blue.*white strip.*\(15, 4\)/);
  assert.match(check,/3 white pixels.*rows 3–5.*columns 4 and 15.*rows 13–15/);
  assert.match(result,/turned blue.*stayed blue throughout/);
  z.b.frames[0][12][3]=1;
  assert.equal(isolatedReturn(z.c,z.r,z.b),undefined);
  assert.equal(isolatedReading(z.c,'reason',[]),undefined);
});
test('Missing, contradictory and substituted evidence cannot authorize a report',()=>{
  for (const make of [fall,pair,preview,strips]) {
    const z=make(),{clause}=read(z);
    clause.clauses.pop();
    assert.equal(isolatedResultText(z.c,clause,palette),undefined);
    for (const damage of [
      s=>s.c.evidence=[],s=>s.c.clause.clauses.pop(),s=>s.r.sequence++,s=>s.r.toLevel++,s=>s.r.command++,
      s=>s.r.nativeCheck.family='other',s=>s.r.nativeCheck.matched=false,s=>s.r.gameOver=true,
      s=>s.r.nativeCheck.observationRef=ref(14,s.b.after),s=>s.b.after[0][0]++,s=>s.b.frames.shift()
    ]) {
      const changed=make();damage(changed);
      assert.equal(isolatedReturn(changed.c,changed.r,changed.b),undefined,String(damage));
    }
  }
  for(const [make,change] of [[pair,f=>f.untested.reverse()],[fall,f=>f.sites.support[1]++],
    [preview,f=>f.preview.witness.command=f.a],[strips,f=>f.operand.keptRefs.reverse()]]) {
    const {c}=make();change(c.facts);
    for(const field of ['reason','expectation']) assert.equal(isolatedReading(c,field,palette),undefined);
  }
});
test('All three channels require their own signature. Only Observed needs the verified later reference',()=>{
  for (const make of [fall,pair,preview,strips]) {
    const z=make(),{clause,why,check,result}=read(z),choice=z.c;
    const knownEvidence=new Set(choice.evidence);
    const common={gameCode:'TEST',choice,palette,knownEvidence};
    const w={...common,field:'reason',clause:choice.clause}, k={...common,field:'expectation',clause:choice.expected};
    const o={...common,field:'result',clause,returnedRef:z.r.nativeCheck.observationRef};
    assert.equal(planReading(w).text,why);
    assert.equal(planReading(k).text,check);
    assert.equal(exactFieldDigest(o),undefined);
    knownEvidence.add(o.returnedRef);
    const registry={TEST:{}};
    for (const [entry,text,token] of [[w,why,planReading(w).signature],[k,check,planReading(k).signature],[o,result,exactFieldDigest(o)]]) {
      assert.equal(exactFieldPresentation(entry,registry),undefined);
      registry.TEST[entry.field]=[];
      registry.TEST[entry.field][choice.capturedAt.sequence]=token;
      assert.equal(exactFieldPresentation(entry,registry).text,text);
    }
    knownEvidence.delete(o.returnedRef);
    assert.equal(exactFieldPresentation(o,registry),undefined);
    assert.equal(exactFieldPresentation(w,registry).text,why);
    assert.equal(exactFieldPresentation(k,registry).text,check);
  }
});
