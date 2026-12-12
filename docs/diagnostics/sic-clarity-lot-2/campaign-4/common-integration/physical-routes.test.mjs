import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { gravityChoiceSites, gravityClarityRationale } from '../../../../../src/sic/choice-gravity-clarity.ts';
import { coupledAuxiliaryClaritySites, coupledClarityRationale } from '../../../../../src/sic/choice-coupled-clarity.ts';
import { enhancedPhysicalResult } from '../../../../../src/sic/physical-results.ts';
import { transportPhysicalReturn } from '../../../../../src/sic/transport-physical-return.ts';
import { renderSentence } from '../../../../../src/sic/reasoning-english.ts';

const empty=(n=22)=>Array.from({length:n},()=>Array(n).fill(0));
const hash=frame=>createHash('sha256').update(JSON.stringify(frame)).digest('hex').slice(0,16);
// Rebind even the contradictory boards, so each negative tests the reader itself.
function outcome(reader,family,command,criterion,facts,before,after,reason,matched=true){
  const stamp=(n,frame)=>'probe:epoch:1:revision:'+n+':frame:'+hash(frame);
  const choice={criterion,facts,capturedAt:{level:1,sequence:0,observationRef:stamp(1,before)}};
  const nativeCheck={family,reason,matched,boardFingerprint:hash(after),observationRef:stamp(2,after)};
  const result=reader({sessionId:'probe',fromLevel:1,toLevel:1,sequence:1,command,nativeCheck},choice,false,{before,after});
  return result&&renderSentence(result);
}

test('A parked obstacle has a pixel anchor, and only the full choice compares costs',()=>{
  const field={top:3,left:1,width:5,height:4,pitch:4};
  const position={members:[10,12],auxiliaries:[11,16],selected:null};
  const steps=[{position:{...position,selected:0},auxiliary:0,parking:6},
    {position:{...position,selected:0,auxiliaries:[6,16]},auxiliary:0,parking:6,direction:0},
    {position:{...position,auxiliaries:[6,16]}},
    {position:{...position,auxiliaries:[6,16],members:[11,11]},direction:3}];
  const alternatives={kind:'parking',planLength:4,alternatives:[
    {first:{auxiliary:1,destination:6},commands:4},{first:{auxiliary:1,destination:8},commands:7}]};
  const facts={kind:'auxiliary',input:'ACTION6',select:'obstacle',previous:position,projected:steps[0].position,
    field,route:steps,remaining:4,alternatives,sites:coupledAuxiliaryClaritySites({position,steps,field})};
  const phrase=()=>renderSentence(coupledClarityRationale(facts,['current']).clause);
  assert.match(phrase(),/obstacle at pixel \(6, 12\).*1 other route requires 4 commands.*3 additional commands.*both pieces may cross/i);
  alternatives.planLength=6;
  assert.doesNotMatch(phrase(),/other route|longer route/);
});

test('A new brake on a rising piece differs from an already visible stop',()=>{
  const tiles=Array(36).fill('air');
  tiles[15]='propagating';
  const input={width:6,tiles,target:15,landing:15,direction:-1,edit:'spread',frontier:false,
    changes:[[15,'air'],[9,'propagating'],[14,'propagating']],visibleExit:null,previousDirection:-1,knownExit:false};
  const facts={edit:'spread',direction:-1,at:21,landing:15,spreading:true,spreadingEvidence:['prior'],
    sites:gravityChoiceSites(input),scene:{tiles,width:6}};
  const why=refs=>renderSentence(gravityClarityRationale(facts,refs).clause);
  assert.match(why(['current','prior']),/prepare 2 adjacent supports.*new support at row 2, column 4.*upward movement at row 3, column 4/);
  assert.doesNotMatch(why(['current']),/earlier return/);
  tiles[9]='wall';
  facts.at=15;
  facts.sites=gravityChoiceSites({...input,changes:[[15,'air'],[14,'propagating']]});
  assert.match(why(['current','prior']),/visible support.*should hold the piece/);
});

test('A translated color sample needs a unique cursor and the measured control',()=>{
  const before=empty(),after=empty();
  before[5][8]=after[5][10]=2;
  before[6][8]=after[6][10]=3;
  const facts={mode:'move',command:'ACTION4',from:[8,5],cursor:[8,5],next:[10,5],
    placement:{pose:[16,5],markers:1,ink:3},acquiredControls:[['ACTION4',[2,0]]],display:{highlightInk:2,pieceInk:3}};
  const result=()=>outcome(enhancedPhysicalResult,'sic_verify_marker_placement',4,'marker_placement.follow_assigned_fit',
    facts,before,after,'compare_frozen_joint_supports');
  assert.match(result(),/moved 2 pixels right from pixel \(9, 6\) to pixel \(11, 6\)/);
  after[4][8]=2;
  assert.equal(result(),undefined);
  after[4][8]=0;
  facts.acquiredControls=[];
  assert.equal(result(),undefined);
});

test('A reflected pattern must match the lattice, anchor, and coverage',()=>{
  const world=x=>({axis:5,axis_color:7,background:0,dim:0,direct:1,focus:0,image:2,marker_value:8,
    nx:11,ny:11,phase:[0,0],pitch:3,target:4,bodies:[[[x,3]]],targets:[[1,7]]});
  const draw=x=>{
    const a=empty(33);
    const fill=(i,j,color)=>{for(let u=0;u<3;u++)a[3*j+u].fill(color,3*i,3*i+3)};
    for(let y=0;y<11;y++)fill(5,y,7);
    fill(x,3,1);fill(10-x,3,2);fill(1,7,4);a[10][x*3+1]=8;
    return a;
  };
  const anchor=x=>({kind:'piece',point:[3*x+1,10],color:1});
  const facts={input:'ACTION4',orthogonal:false,focus:0,desired:0,before:world(2),expected:world(3),
    total:1,coveredBefore:0,coveredAfter:0,display:{selected:anchor(2),requested:anchor(2),projected:anchor(3)}};
  const result=()=>outcome(enhancedPhysicalResult,'sic_reflected_placement',4,'reflection_detail.move_named_contributor',
    facts,draw(2),draw(3),'compare_reflected_placement_return');
  assert.match(result(),/moved 1 cell right.*0 of 1 marked/);
  facts.coveredAfter=1;
  assert.equal(result(),undefined);
  facts.coveredAfter=0;
  facts.display.projected=anchor(4);
  assert.equal(result(),undefined);
});

test('A square landing needs the source, the reference and a confirmed check',()=>{
  const before=empty(),after=empty();
  const square=(a,x,y)=>{a[y].fill(5,x,x+2);a[y+1].fill(5,x,x+2)};
  square(before,6,6);square(after,10,6);square(before,6,18);square(after,6,18);
  const support=x=>({axis:0,root:[2,6],tip:[x,6],reference:[2,18],referenceColors:[5]});
  const other={axis:1,root:[2,2],tip:[2,10],reference:[12,18],referenceColors:[6]};
  const progress=[{matched:1,total:1},{matched:0,total:1}];
  const facts={command:'ACTION4',crossed:{select:false,progressBefore:progress,progressAfter:progress},
    display:{activeBefore:0,activeAfter:0,before:[support(6),other],after:[support(10),other],landings:[{point:[10,6],ink:5}]}};
  const result=matched=>outcome(transportPhysicalReturn,'sic_verify_contact_order',4,'ordered_contact.prepare_next_piece_contact',
    facts,before,after,'crossed_support_projection_confirmed',matched);
  assert.match(result(true),/endpoint moved.*occupied pixel \(11, 7\).*reference order/);
  assert.equal(result(false),undefined);
  after[18][7]=0;
  assert.equal(result(true),undefined);
  after[18][7]=5;before[6][6]=0;
  assert.equal(result(true),undefined);
});

test('A central dot moves inside a carrier, two independent bodies remain ambiguous',()=>{
  const carrier=(x,dot)=>{
    const board=empty();
    for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++)board[10+j][x+k]=7;
    board[10][x]=3;
    if(!dot)board[10].fill(3,x-1,x+2);
    board[6][4]=12;board[14][4]=13;
    return board;
  };
  const facts={command:'ACTION3',phase:'move',held:null,actor:null,
    guarded:{bank:0,afterBank:0,banks:[0,0],afterBanks:[0,0],held:null,afterHeld:null,protectedPairs:1,hazards:[[0,1]],radius:6},
    display:{active:null,beforeActor:[12,10],afterActor:[9,10],terminal:false,guardRadius:6,guardSquare:[3,4,15,16],
      cargo:[6,14].map((y,i)=>({centers:[[4,y],[18,y]],berths:[[4,y,4,y],[18,y,18,y]],ink:12+i}))}};
  const result=dot=>outcome(transportPhysicalReturn,'sic_carry_to_frame',3,'carry_identity.move.next_obligation',
    facts,carrier(12,dot),carrier(9,dot),'actor_and_cargo_positions_confirmed');
  assert.match(result(true),/waiting objects stayed in place.*did not carry them/);
  assert.equal(result(false),undefined);
});
