import assert from 'node:assert/strict';
import test from 'node:test';
import { sequentialCarryChoice, type SequentialCarryDisplay } from '../src/sic/choice-sequential-carry-clarity.ts';
import type { CarryChoiceFacts } from '../src/sic/choice-navigation-rationales.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const palette=['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
const facts:CarryChoiceFacts={phase:'release',command:'ACTION5',actor:[37,37,42,42],object:[9,41,12,44],
 frame:[47,39,52,44],held:[42,31,45,34],movedTogether:true,delivered:1,remainingPickups:1};
const display:SequentialCarryDisplay={ink:14,expectedActor:[37,37,42,42],finalDelivery:true,total:2};

test('the final sequential release describes two complete deliveries without inventing another crossing',()=>{
 const raw=sequentialCarryChoice(facts,display,['before']);
 const why=renderSentence(raw.clause,palette),expected=renderSentence(raw.expected!,palette);
 assert.match(why,/green object.*reached the receiving region/);
 assert.match(why,/can transfer.*to the green receiver at pixel \(48, 40\)/);
 assert.doesNotMatch(why,/reached the green receiver/);
 assert.match(why,/should complete both deliveries/);
 assert.doesNotMatch(why,/next crossing|another crossing|next pickup/);
 assert.match(expected,/both receivers contain the matching objects/);
 assert.match(expected,/official counter advances/);
});

test('a crossing does not claim that a carried object already occupies a remote receiver',()=>{
 const raw=sequentialCarryChoice({...facts,phase:'cross',held:[42,32,45,35],frame:[47,7,52,12]},
 {...display,ink:4,finalDelivery:false},['before']);
 const expected=renderSentence(raw.expected!,palette);
 assert.match(expected,/dark gray object appears in the receiving region/);
 assert.doesNotMatch(expected,/beside the dark gray receiver|occupies.*receiver/);
});

test('an intermediate release identifies the waiting object and does not promise completion',()=>{
 const raw=sequentialCarryChoice({...facts,delivered:0,remainingPickups:2},
 {...display,ink:1,finalDelivery:false,nextPickup:{ink:14,box:[9,41,12,44]}},['before']);
 const why=renderSentence(raw.clause,palette);
 assert.match(why,/frees the carrier to prepare the pickup of the green object at pixel \(10, 42\)/);
 assert.doesNotMatch(renderSentence(raw.expected!,palette),/official counter/);
});

test('alignment names the following pickup while checking the immediate landing',()=>{
 const raw=sequentialCarryChoice({...facts,phase:'align',nextPickup:[9,41,12,44],alignment:{axis:'row',target:37,returnOverlap:true}},
 {...display,finalDelivery:false,nextPickup:{ink:14,box:[9,41,12,44]}},['before']);
 assert.match(renderSentence(raw.clause,palette),/projected return of the carrier can reach the green object at pixel \(10, 42\)/);
 assert.match(renderSentence(raw.expected!,palette),/carrier reaches pixel \(38, 38\)/);
});
