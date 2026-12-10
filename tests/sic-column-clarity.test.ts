import assert from 'node:assert/strict';
import test from 'node:test';
import { columnClarityChoice } from '../src/sic/choice-column-clarity.ts';
import { captureChoiceRationale } from '../src/sic/choice-rationale.ts';
import { renderSentence } from '../src/sic/reasoning-english.ts';
import type { DropChoice } from '../src/sic/column-alignment-plan.ts';
import { createSicColumnAlignment } from '../src/sic/column-alignment.ts';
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

test('several winning drops name the actual alternatives and explain the center-first ordering',()=>{
 const choice:DropChoice={cell:[2,2],line:[[2,2],[3,3],[4,4],[5,5]],reason:'complete',otherTacticalCells:[[2,1],[3,5]]};
 const original=JSON.stringify(choice), raw=columnClarityChoice(choice,4,colors,[ref]);
 const why=renderSentence(raw.clause,palette);
 assert.equal(JSON.stringify(choice),original);
 assert.match(why,/row 3, column 2 and the drop at row 4, column 6 can complete/);
 assert.match(why,/from the center of the board toward the border of the board/);
 assert.match(why,/drop at row 3, column 3 precedes/);
 assert.doesNotMatch(why,/central order|only.*completion/);
});

test('a blocked diagonal keeps all three threatening pieces and both new landings in the return proof',async()=>{
 const family=createSicColumnAlignment();
 const grid={x:0,y:0,pitch:3,width:7,height:6};
 const cells=Array.from({length:6},()=>Array<number>(7).fill(5));
 for(const [r,c] of [[2,4],[4,2],[5,1]] as const) cells[r]![c]=8;
 cells[4]![3]=11;
 const returned=cells.map(row=>[...row]);returned[3]![3]=11;returned[2]![3]=8;
 const paint=(board:number[][])=>Array.from({length:18},(_,y)=>Array.from({length:21},(_,x)=>
  x%3===2||y%3===2?3:board[Math.floor(y/3)]![Math.floor(x/3)]!));
 const first=paint(cells),second=paint(returned);
 const before={state:'NOT_FINISHED',levels_completed:2,level_epoch:3,observation_ref:ref,available_action_refs:['ACTION6']} as unknown as Parameters<typeof family.record>[0];
 const after={...before,observation_ref:ref+'next'};
 const proposal={memory:{epoch:3,grid,empty:5,colors,minimum:4,maximum:4,evidence:[ref]},cells,
  choice:{cell:[3,3],line:[[3,3],[2,4],[4,2],[5,1]],reason:'block',otherTacticalCells:[]},needId:'line'} as unknown as Parameters<typeof family.record>[5];
 const recorded=await family.record(before,after,{action_ref:'ACTION6',data:{x:10,y:10}},first,second,proposal,0,[second]);
 assert.ok(recorded);
 const proof=recorded.resolutionAnimation as {bounds:readonly number[];focus:readonly {box:readonly number[]}[]};
 assert.deepEqual(proof.bounds,[3,6,13,16]);
 assert.equal(proof.focus.length,6);
 assert.ok(proof.focus.some(f=>f.box[0]===3&&f.box[1]===15));
});
