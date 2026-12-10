import assert from 'node:assert/strict';
import test from 'node:test';
import { columnClarityChoice } from '../src/sic/choice-column-clarity.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { DropChoice } from '../src/sic/column-alignment-plan.ts';
const palette=['#FFFFFF','#CCCCCC','#999999','#666666','#333333','#000000','#E53AA3','#FF7BCC','#F93C31','#1E93FF','#88D8F1','#FFDC00','#FF851B','#921231','#4FCC30','#A356D6'];
const ref='column-review:epoch:6:revision:66:frame:ab66';
const colors={player:11,opponent:8};

test('a final drop names the empty landing and the three existing pieces forming its line',()=>{
 const choice:DropChoice={cell:[2,5],line:[[2,5],[3,5],[4,5],[5,5]],reason:'complete',otherTacticalCells:[]};
 const raw=columnClarityChoice(choice,4,colors,[ref]);
 const why=renderSentence(raw.clause,palette),check=renderSentence(raw.expected!,palette);
 assert.match(why,/yellow pieces occupy row 4, column 6, row 5, column 6, and row 6, column 6/);
 assert.match(why,/drop at row 3, column 6 can complete the line of 4 yellow pieces/);
 assert.match(check,/yellow piece occupies row 3, column 6/);
 assert.match(check,/official counter advances/);
 assert.doesNotMatch(check,/opponent/);
});

test('blocking a threat does not claim that all other threats disappear',()=>{
 const choice:DropChoice={cell:[3,3],line:[[3,3],[2,4],[4,2],[5,1]],reason:'block',otherTacticalCells:[[4,6]]};
 const raw=columnClarityChoice(choice,4,colors,[ref]);
 const why=renderSentence(raw.clause,palette),check=renderSentence(raw.expected!,palette);
 assert.match(why,/red pieces occupy/);
 assert.match(why,/opponent can occupy the cell at row 4, column 4 during the next reply/);
 assert.match(why,/can block this completion/);
 assert.match(why,/opponent has 1 other completion at row 5, column 7/);
 assert.doesNotMatch(why,/all threats|wins/);
 assert.match(check,/Identify the landing of the red piece of the opponent/);
});

test('a preparation checks the immediate landing and observes the opponent instead of inventing its reply',()=>{
 const choice:DropChoice={cell:[5,3],reason:'prepare',line:[],preparation:{depth:7,score:100,
  alternatives:[{cell:[5,0],score:100,bound:'at_most'}]}};
 const original=JSON.stringify(choice);const raw=columnClarityChoice(choice,4,colors,[ref]);
 assert.equal(JSON.stringify(choice),original);
 assert.match(renderSentence(raw.expected!,palette),/occupies row 6, column 4/);
 assert.match(renderSentence(raw.expected!,palette),/Identify the landing/);
 assert.ok(captureChoiceRationale(raw,{observationRef:ref,sequence:65,level:6,stepIndex:0})?.expected);
});
