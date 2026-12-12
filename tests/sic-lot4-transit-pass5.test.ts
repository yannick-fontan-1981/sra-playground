import assert from 'node:assert/strict';
import test from 'node:test';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { railTransferChoice } from '../src/sic/choice-rail-transfer-rationale.ts';
import { deliveryChoiceRationale } from '../src/sic/choice-oriented-delivery-rationale.ts';
import { isReasoningClause, renderSentence } from '../src/sic/reasoning-english.ts';

test('order resolves an actual tie, never a shortfall in measured tests', () => {
  const pair = { probe: 'ACTION6:4,5', alternative: 'ACTION6:6,8', criterion: 'encounter_order',
    witnessedReturns: 0, alternativeReturns: 0, otherInputs: 3, nearestAlternatives: [] };
  const targets = new Map([[pair.probe, { marker:false, repeated:true, shape:{color:2,area:11} }]]);
  const why = () => renderSentence(inputChoiceRationale(pair, 0, null, targets, ['now'])!.clause);
  assert.match(why(), /no recorded test.*test order ranks Click at pixel \(5, 6\) first to resolve the tie/);
  pair.criterion='fewer_returns'; pair.alternativeReturns=1;
  assert.doesNotMatch(why(), /tie/);
});

test('two pickups trace to the same bay only when its shift and identity agree', () => {
  const cell = (col:number,row:number) => ({col,row});
  const step = (train:number,col:number) => ({train,col,rail:cell(col,3),travel:2});
  const train = {col:0,row:3,length:4,bays:[{box:'x'},{box:'y'}]};
  const first = {source:cell(1,1),arm:cell(1,2),destination:cell(1,3),load:'x',fills:false,exposes:false};
  const other = {source:cell(2,5),arm:cell(2,4),destination:cell(2,3),load:'y',fills:false,exposes:false};
  const final = {source:cell(3,3),arm:cell(3,4),destination:cell(3,5),load:'x',fills:true,exposes:false};
  const route = {purpose:'fill' as const,moves:[step(1,0),step(1,2)],nextBefore:train,nextAfter:train,
    nextTransfers:[first,other],terminalEffect:final,firstRetainedReception:{afterMoves:2,effect:final}};
  const explain = () => railTransferChoice({grid:{x:0,y:0,pitch:1},sourceBoard:{trains:[],arms:[],rails:[],stock:[]},
    before:{...train,row:5,col:3},after:{...train,row:5,col:1},move:step(0,1),selection:'preparation',
    prediction:{transfers:0,filled:0,disturbed:0,exposed:0,arms:[]},effect:null,alternatives:[],
    continuation:route,retainedReturn:null}, ['now']);
  const why = () => renderSentence(explain().clause);
  assert.ok(isReasoningClause(explain().clause));
  assert.match(why(), /2 moves after this shift, the first load should move from pixel \(4, 4\)/);
  assert.doesNotMatch(renderSentence(explain().expected!), /first load/);
  route.moves[1]!.train=2;
  assert.doesNotMatch(why(), /first load/);
  route.moves[1]!.train=1; final.load='y';
  assert.doesNotMatch(why(), /first load/);
  final.load='x'; route.nextTransfers.push({...other,source:first.destination});
  assert.doesNotMatch(why(), /first load/);
});

test('the planned pair of landings is a constraint, not a report of motion', () => {
  const q={command:'ACTION1',intent:'motion',index:0,pose:[3,4],face:[0,-1],held:[2,4],
    targets:[[1,1]],pending:[[1,1]],prediction:{pose:[3,3],face:[0,-1],cargo:[2,3]},
    delivery:{part:[2,4],receiver:[1,1],approach:null,actions:7,count:2,alternatives:[
      {part:[2,4],receiver:[6,1],actions:9,approach:null}]}};
  const text=()=>renderSentence(deliveryChoiceRationale(q,['before']).clause);
  assert.match(text(),/fewest commands among 2 complete routes.*9 commands.*needs space at row 4, column 4 and row 4, column 3/);
  q.prediction.cargo=[1,2];
  assert.doesNotMatch(text(),/needs space/);
});

import { catalogueSubmission } from '../src/sic/catalogue-and-rotation-return.ts';
import { catalogueDisplayWitness } from '../src/sic/choice-catalogue-rationale.ts';
import { readSlottedCatalogue } from '../src/sic/catalogue-slots.ts';

test('a boundary reports only the visible pixels supported by the retained placement', () => {
  const rows = Array.from({length:48},()=>Array(54).fill(1));
  function paint(x:number,y:number,w:number,h:number,c:number) {
    for (let i=y; i<y+h; i++) rows[i]!.fill(c,x,x+w);
  }
  paint(2,10,50,22,3); paint(3,11,48,20,2); paint(7,1,7,7,12);
  paint(8,2,5,5,6); paint(19,2,5,5,7);
  paint(7,15,6,6,6); paint(9,16,3,4,7);
  for (let i=0;i<4;i++) {
    paint(4+i*12,35,8,10,2);
    paint(6+i*12,38,2,2+i,6);
  }
  const scene = readSlottedCatalogue(rows)!;
  const pos=scene.cards[0]!.point, command={action_ref:'ACTION6',data:{x:pos[0],y:pos[1]}};
  const subject = {palette:6,origin:[7,15],options:[{card:0,above:0}]};
  const choice={criterion:'catalogue.joint.submit_unique_card',capturedAt:{observationRef:'old'},
    facts:{choice:{action:command,card:0,palette:6,kind:'submit'},subjects:[{...subject,scale:3}],
      display:catalogueDisplayWitness(scene,rows,[scene.background])}};
  const facts={mode:'joint',strategy:'submit',schema:'sic.catalogue-return.v1',beforeRef:'old',afterRef:'new',
    officialProgress:true,comparison:'official_boundary',physicalAcceptance:'not_inferred_from_progress',
    afterCandidates:null,submittedCard:0,palette:6,command,beforeCandidates:[subject]};
  const r={command:6,fromLevel:2,clickPosition:pos,
    nativeCheck:{matched:true,reason:'official_boundary',observationRef:'new',observationFacts:facts}};
  const result=()=>catalogueSubmission(r,choice,rows);
  assert.match(renderSentence(result()), /matched the visible pixels at pixel \(8, 16\) and pixel \(13, 21\).*completed level 2/);
  choice.facts.subjects[0]!.scale=1;
  assert.doesNotMatch(renderSentence(result()), /matched/);
  facts.officialProgress=false;
  assert.equal(result(),undefined);
});
