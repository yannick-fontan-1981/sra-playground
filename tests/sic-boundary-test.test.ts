import assert from 'node:assert/strict';
import test from 'node:test';
import { observeBoundary, testBoundary } from '../src/sic/boundary-test.ts';
import { observedCommandFrontier, type ObservedCommandChoice } from '../src/sic/observed-command-frontier.ts';
import { inputChoiceRationale } from '../src/sic/choice-input-rationale.ts';
import { resolutionSentence } from '../src/sic/resolution-language-en.ts';
import type { NativeObservation } from '../src/logos-engine/v6-native-types.ts';

function scene(ink=7) {
  return Array.from({length:9},(_,y)=>Array.from({length:15},(_,x)=>
    x<2 || x>12 || y<1 || y>7 ? 0 : x!==7 ? 2 : y>=3 && y<=5 ? ink : 3));
}
function paired() {
  const rows=scene();
  for(const row of rows) if (row[7]===7) row[7]=3;
  for(const y of [2,3,5,6]) rows[y]![7]=7;
  return rows;
}
const actions=['ACTION6:1,1','ACTION6:7,3'];
const graph={s:['ACTION6:4,4','ACTION6:10,4'].map((action,i)=>({action,destination:'s',evidence:'r'+i}))};
const cmd={action_ref:'ACTION6',data:{x:7,y:3}};
const frame=(i:number,keys=['ACTION6','ACTION7'])=>({
  frame_hash:String(i),observation_ref:'r'+i,available_action_refs:keys,
  levels_completed:0,level_epoch:1,state:'NOT_FINISHED',
} as NativeObservation);
const learned=observeBoundary(undefined,cmd,frame(2),frame(3),scene(),scene(2))!;

test('a boundary test needs two distinct, witnessed, stationary sides or a local connection',()=>{
  assert.ok(learned);
  assert.equal(testBoundary(undefined,actions,{},'s',scene()),undefined);
  for(const patch of [{destination:null},{destination:'different'},{evidence:'r0'},{action:'ACTION6:3,4'}]){
    const altered={s:[graph.s[0]!,{...graph.s[1]!,...patch}]};
    assert.equal(testBoundary(undefined,actions,altered,'s',paired()),undefined);
  }
  // One mark has no priority without a prior. Two matching parts
  // elsewhere do not supply a second marking on this pair.
  assert.equal(testBoundary(undefined,actions,graph,'s',scene()),undefined);
  const direct=testBoundary(undefined,actions,graph,'s',paired())!;
  assert.equal(direct.boundary.mode,'probe');
  assert.equal(direct.action,actions[1]);
  assert.equal(testBoundary(learned,actions,{},'s',scene())!.boundary.mode,'reuse');
  const connected=scene();
  connected[1]![7]=2;
  assert.equal(testBoundary(learned,actions,{},'s',connected),undefined);
  assert.equal(testBoundary(learned,actions,{},'s',scene(2)),undefined);
});

test('a remote response or partial fill contradicts local reuse, a transition gives no new proof',()=>{
  const partial=scene(2); partial[3]![7]=7;
  const remote=scene(); remote[0]![0]=3;
  for (const rows of [partial,remote,scene()]) {
    const suspended=observeBoundary(learned,cmd,frame(4),frame(5),scene(),rows);
    assert.equal(suspended?.objection,'r5');
    assert.equal(suspended?.evidence,'r3');
    assert.equal(testBoundary(suspended,actions,graph,'s',scene()),undefined);
    const repaired=observeBoundary(suspended,cmd,frame(6),frame(7),scene(),scene(2));
    assert.equal(repaired?.evidence,'r7');
    assert.ok(!repaired?.objection);
  }
  const next={...frame(5),levels_completed:1,level_epoch:2};
  assert.equal(observeBoundary(undefined,cmd,frame(4),next,scene(),scene(2)),undefined);
  assert.equal(observeBoundary(learned,cmd,frame(4),next,scene(),scene(2)),learned);
  assert.equal(observeBoundary(learned,cmd,frame(4),frame(5,['ACTION6']),scene(),scene(2)),undefined);
  const lost=scene(2); lost[4]![6]=8;
  assert.equal(observeBoundary(learned,cmd,frame(4),frame(5),scene(),lost),undefined);
});

test('frontier records both causes and can express the predicted relation from its evidence',()=>{
  for (const prior of [undefined,learned]) {
    let choice:ObservedCommandChoice|undefined;
    const best=observedCommandFrontier(graph,'s',actions,2,()=>actions,undefined,c=>{choice=c;},
      tied=>testBoundary(prior,tied,graph,'s',paired()));
    assert.ok(choice?.discrimination);
    assert.equal(best?.action,actions[1]);
    const candidates=new Map(actions.map((key,n)=>[key,{marker:false,repeated:false,shape:{color:n?7:4,area:n?3:6}}]));
    const {ref,evidence}=choice.discrimination;
    assert.equal(inputChoiceRationale(choice,0,null,candidates,[ref]),undefined);
    const why=inputChoiceRationale(choice,0,null,candidates,[ref,evidence])!;
    assert.equal(why.criterion,prior?'input.boundary_reuse':'input.boundary_probe');
    assert.match(resolutionSentence(why.clause)!,prior?/connected/i:/unchanged/i);
    assert.match(resolutionSentence(why.expected)!,/connect.*regions/i);
  }
});
