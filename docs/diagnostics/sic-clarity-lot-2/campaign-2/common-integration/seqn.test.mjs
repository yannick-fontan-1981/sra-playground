import test from 'node:test';
import assert from 'node:assert/strict';
import { createSicVerifyParallelSymbolPrefixes, parallelSymbolPrefixesId as family } from '../../../../../src/sic/parallel-symbol-prefixes.ts';
import { measuredFinding } from '../../../../../src/sic/measured-finding.ts';
import { renderSentence } from '../../../../../src/sic/reasoning-english.ts';

const ref = (epoch,rev) => 'session:epoch:'+epoch+':revision:'+rev+':frame:'+String(rev).padStart(16,'0');
const layout = {offset:3,inset:3,extent:5};
const panels = [[2,2,23,12],[2,16,23,26]];
const words = [[1,1,1],[1,2,1]];
// Synthetic symbols are one dot each. A border marks the first unfilled
// symbol and filled cells use another background. These are public images.
function image(ranks) {
  const board = Array.from({length:30},()=>Array(26).fill(5));
  for (const [i,[l,t,r,b]] of panels.entries()) {
    for(let x=l;x<=r;x++)board[t][x]=board[b][x]=8;
    for(let y=t;y<=b;y++)board[y][l]=board[y][r]=8;
    for (const [j,dx] of words[i].entries()){
      const x=l+3+j*6,y=t+3;
      for(let k=0;k<5;k++){
        if(j<ranks[i])board[y+k].fill(14,x,x+5);
        if(j===ranks[i]){
          board[y-1][x+k]=board[y+5][x+k]=0;
          board[y+k][x-1]=board[y+k][x+5]=0;
        }
      }
      board[y+1][x+dx]=1;
    }
  }
  return board;
}
function simulate(actual,{previous=[1,1],won=false,reason='symbol_prefixes_confirmed'}={}){
  const affected = previous.flatMap((rank,i)=>words[i][rank]===1?[i]:[]);
  const projected = previous.map((rank,i)=>affected.includes(i)?rank+1:rank===3?rank:0);
  const resets = projected.filter((n,i)=>n===0&&previous[i]).length;
  const command = 'ACTION2', glyph = '1,1', beforeRef = ref(2,2), afterRef = ref(won?3:2,3);
  const rows = panels.map(([x,y],i)=>({point:[x,y],...(previous[i]<3?{nextSymbol:[x+5+6*previous[i],y+5]}:{})}));
  const choice = {criterion:resets?'prefix_detail.complete_despite_located_reset':'prefix_detail.preserve_located_progress',
    capturedAt:{observationRef:beforeRef,sequence:1,level:2},
    facts:{previous,projected,lengths:[3,3],affected,rows,resets,command,glyph}};
  const plan = {family,resolutionEvidence:{choice}};
  const boards = {before:image(previous),after:won?image([0,0]):image(actual),frames:won?[image(previous),image(actual)]:[]};
  const proposal = {local:{panels,refs:[]},layout:{layout,clear:5,filled:14,commands:{[command]:{glyph}}},previous,projected,affected};
  const record = createSicVerifyParallelSymbolPrefixes().record(
    {observation_ref:beforeRef,levels_completed:1,level_epoch:2},{observation_ref:afterRef,levels_completed:won?2:1,level_epoch:won?3:2},
    {action_ref:command},boards.before,boards.after,proposal,0,boards.frames);
  const nativeCheck = {family,observationFacts:record.resolutionObservation,observationRef:afterRef,matched:won || reason==='symbol_prefixes_confirmed',
    reason:won?'official_boundary':reason};
  const receipt = {nativeCheck,sessionId:'session',command:2,sequence:2,fromLevel:2,toLevel:won?3:2};
  return {choice,boards,nativeCheck,receipt,read:()=>measuredFinding(receipt,plan,won,boards)};
}
test('A reset, a preserved open row and a failed advance are different observations',()=>{
  const reset = simulate([2,0]);
  assert.match(renderSentence(reset.read()),/pixel \(3, 3\) advanced from 1 filled symbol to 2 filled symbols.*pixel \(3, 17\) reset.*lost 1 filled symbol/);
  const kept = simulate([2,1],{reason:'open_prefix_preserved_replan'});
  assert.match(renderSentence(kept.read()),/kept 1 filled symbol.*contradicted the prediction.*revises this plan/);
  const stopped = simulate([1,1],{reason:'symbol_prefix_advance_contradicted'});
  assert.match(renderSentence(stopped.read()),/kept 1 filled symbol.*contradicted the prediction.*stops this plan/);
  assert.equal(simulate([2,1]).read(),undefined);
});
test('A completion needs a retained matching frame and excludes the board of the next level',()=>{
  const r = simulate([3,3],{previous:[2,2],won:true});
  assert.match(renderSentence(r.read()),/Frame 2 showed both rows complete.*last symbol.*last symbol.*completed level 2/);
  r.boards.frames[1]=r.boards.after;
  assert.equal(r.read(),undefined);
  assert.equal(simulate([3,2],{previous:[2,2],won:true}).read(),undefined);
});
test('Board, prior rank, command, refs, measured ranks and symbol identity must all agree',()=>{
  for(const mutate of [
    x=>x.choice.facts.previous[0]++,
    x=>x.receipt.command++,
    x=>x.nativeCheck.observationFacts.afterRef=ref(2,4),
    x=>x.nativeCheck.observationFacts.actual[0]++,
    x=>x.boards.after[6][6]=14,
    x=>x.boards.before[2][3]=0,
    x=>x.choice.facts.rows[0].point[0]++,
    x=>x.nativeCheck.observationFacts.source.layout.extent=-1,
  ]){const r=simulate([2,0]); mutate(r); assert.equal(r.read(),undefined);}
});
