import assert from 'node:assert/strict';
import test from 'node:test';
import {expectedImages} from './image-count-22.mjs';
import {resolutionSentence} from '../../../src/sic/resolution-language-en.ts';
const fixture=()=>{
 const finding={kind:'sentences',clauses:[
  {kind:'action',verb:'complete',subject:{kind:'such',value:'SIC'},object:{kind:'reference',unit:'level',index:2},tense:'past'},
  {kind:'action',verb:'show',subject:{kind:'noun',head:'frame',article:'the',modifier:'returned'},object:{kind:'reference',unit:'level',index:3}},
  {kind:'action',verb:'remain',subject:{kind:'noun',head:'contact',article:'the',modifier:'projected',location:{kind:'site',row:4,column:7,unit:'cell'}},state:'unconfirmed'}]};
 return {game:'fixture',sequence:9,level:2,palette:[],step:{completed:true,decisionBoard:{rows:[[0]]},
  proof:{before:[[0]],after:null,projectedMove:{}},reasoning:{finding,findingCoversObservation:true}},
  expected:{result:{status:'composed_qualified',text:resolutionSentence(finding,[])}}};
};
test('completion preserves uncertainty with exactly two available images',()=>{
 const s=fixture();assert.equal(expectedImages(s,true,22),2);
 s.expected.result.status='prewritten';assert.equal(expectedImages(s,true,21),2);
 s.step.proof.after=[[1]];assert.equal(expectedImages(s,true,22),3);
});
test('a qualified arrival, wrong level or missing uncertainty is rejected',()=>{
 for(const edit of [
  s=>s.step.reasoning.finding.clauses[2].state='confirmed',
  s=>s.step.reasoning.finding.clauses[0].object.index=3,
  s=>s.step.reasoning.findingCoversObservation=false,
  s=>s.expected.result.text='The piece reached the exit.',
  s=>s.step.completed=false,
  s=>s.step.proof.projectedMove=null,
  s=>delete s.step.proof]){
   const s=fixture();edit(s);assert.throws(()=>expectedImages(s,true,22));
 }
});
