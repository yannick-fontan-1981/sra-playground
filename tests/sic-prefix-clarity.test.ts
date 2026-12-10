import assert from 'node:assert/strict';
import test from 'node:test';
import { prefixClarityChoice, type PrefixRowDisplay } from '../src/sic/choice-prefix-clarity.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';

const ref='prefix-review:epoch:4:revision:22:frame:aa22';
const f={command:'ACTION4',glyph:'3,1/2,2/3,2',previous:[0,3,1],projected:[1,4,0],lengths:[4,5,3],
  affected:[0,1],resets:1,routeLength:6,exploredStates:33,available:['ACTION1','ACTION2','ACTION3','ACTION4']};
const rows:PrefixRowDisplay[]=[{point:[10,10],nextSymbol:[14,14]},{point:[10,25],nextSymbol:[38,29]},
  {point:[10,40],nextSymbol:[22,44]}];

test('a possible reset names the row and lost progress, while preserving a path to all rows',()=>{
 const raw=prefixClarityChoice(f,rows,[ref]);const why=renderSentence(raw.clause);
 assert.match(why,/recorded symbol of Right matches the next symbol at pixel \(15, 15\)/);
 assert.match(why,/row at pixel \(11, 41\) may lose 1 filled symbol/);
 assert.match(why,/selected plan can complete all 3 rows with 6 commands/);
 assert.doesNotMatch(why,/3 conflicting rows|must lose|will lose/);
});

test('Check distinguishes advanced rows from the row that may reset or retain progress',()=>{
 const text=renderSentence(prefixClarityChoice(f,rows,[ref]).expected!);
 assert.match(text,/row at pixel \(11, 11\) has 1 of 4 filled symbols/);
 assert.match(text,/row at pixel \(11, 26\) has 4 of 5 filled symbols/);
 assert.match(text,/row at pixel \(11, 41\) has 0 of 3 filled symbols or the row at pixel \(11, 41\) has 1 of 3 filled symbols/);
});

test('the final command completes the one remaining row and preserves already complete rows',()=>{
 const raw=prefixClarityChoice({...f,command:'ACTION3',previous:[4,5,4],projected:[5,5,4],lengths:[5,5,4],
  affected:[0],resets:0,routeLength:1,exploredStates:2},rows,[ref]);
 const why=renderSentence(raw.clause),expected=renderSentence(raw.expected!);
 assert.match(why,/row at pixel \(11, 26\) is complete/);
 assert.match(why,/can complete all 3 rows with 1 command/);
 assert.match(expected,/other|row at pixel \(11, 26\) remains complete/);
 assert.match(expected,/official counter advances/);
 assert.doesNotMatch(why,/reset|may lose/);
});

test('the displayed plan is a captured description, not a new search or a claim of a unique solution',()=>{
 const snapshot=JSON.stringify([f,rows]);const raw=prefixClarityChoice(f,rows,[ref]);
 assert.ok(captureChoiceRationale(raw,{observationRef:ref,sequence:21,level:4,stepIndex:0})?.expected);
 assert.equal(JSON.stringify([f,rows]),snapshot);
 assert.doesNotMatch(renderSentence(raw.clause),/only route|unique route/);
 assert.equal(captureChoiceRationale({...raw,evidence:['prefix-review:epoch:4:revision:23:frame:aa23']},
  {observationRef:ref,sequence:21,level:4,stepIndex:0}),undefined);
});
