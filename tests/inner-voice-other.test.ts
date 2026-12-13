import assert from 'node:assert/strict';
import test from 'node:test';
import { createPrismesBackend } from '../src/runtime/prismes-backend.ts';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { typedMaterialRequests, typedMaterialDigest, rotatedTypedMarks } from '../src/logos-engine/v6-typed-material-observation.ts';
import { captureChoiceRationale, type ChoiceRationale } from '../src/sic/choice-rationale.ts';
import { createMeasureAndMatch } from '../src/sic/measure-and-match.ts';
import { materialAssemblyId } from '../src/sic/material-assembly.ts';
import { consumes, type VoiceInput, type VoiceReturn, type Prepared } from '../src/sic/inner-voice-common.ts';
import { createDisplayVoice } from '../src/sic/inner-voice-displays.ts';
import { createMaterialVoice, materialSuspension, type MaterialRequest } from '../src/sic/inner-voice-material.ts';

const session='test-session';
test('Reader comparison, separation and narrow scope use the unmodified public trajectory', async()=>{
  const family=createMeasureAndMatch('all', false), game=createPrismesBackend(), voice=createDisplayVoice();
  let state=await game.dispatch({type:'load',code:'PRSM'});
  const observe=async(s:typeof state,revision:number)=>measureNativeObservation({
    frame_rows:s.frame,frame_hash:await publicFrameHash(s.frame),level:s.level,
    levels_completed:s.levelsCompleted,available_action_refs:s.availableActionIds.map(n=>'ACTION'+n),
    state:s.state,palette:s.palette
  },revision,session);
  let obs=await observe(state,1);
  const rows:{pre?:Prepared; post?:ReturnType<Prepared['acquire']>}[]=[];
  while(state.state!=='WIN') {
    const n=rows.length+1;
    assert.ok(n<=29);
    const p=await family.propose(obs,state.frame,[],30-n);
    assert.ok(p);
    const cmd=p.actions[0]!, ref=obs.observation_ref, level=obs.level_epoch;
    const explanation=p.steps![0]!.resolutionExplanation as {choice:ChoiceRationale;primaryEvidence:string[]};
    const choice=captureChoiceRationale(explanation.choice,{observationRef:ref,sequence:n-1,level,stepIndex:0});
    assert.ok(choice);
    const input={session,level,n,ref,index:0,command:6,before:state.frame,proposal:p,
      plan:{resolutionEvidence:{choice}}} as VoiceInput;
    if(n===17) {
      const missing=structuredClone(input);
      (missing.proposal.steps![0]!.resolutionExplanation as typeof explanation).primaryEvidence=[];
      assert.equal(voice(missing)?.read,undefined);
      assert.equal(voice({...input,session:'another'})?.read,undefined);
      assert.equal(voice({...input,ref:'stale'}),undefined);
    }
    const prior=structuredClone(p);
    const pre=voice(input), frozen=structuredClone(pre?.before);
    const next=await game.dispatch({type:'action',actionId:6,data:cmd.data});
    const end=await observe(next,n+1);
    const check=await family.after(p,0,obs,end,state.frame,next.frame);
    const post=pre?.acquire({after:next.frame,frames:next.frames,credit:next.levelsCompleted>state.levelsCompleted,
      outcome:{family:p.kind,reason:check.reason,matched:check.matched,
        observationRef:end.observation_ref,observationFacts:check.resolutionObservation}});
    assert.deepEqual(pre?.before,frozen);
    assert.deepEqual(p,prior);
    await family.record(obs,end,cmd,state.frame,next.frame,p,0,next.frames);
    rows.push({pre,post});
    state=next; obs=end;
  }
  assert.equal(rows.length,29);
  assert.equal(state.levelsCompleted,6);
  const at=(n:number)=>rows[n-1]!;
  assert.match(at(2).pre!.before!.answer!,/^No\./);
  assert.match(at(6).pre!.before!.answer!,/^Yes\./);
  assert.ok(consumes(at(13).post!.fact!,at(17).pre!.read!,session,17,[at(13).post!.fact!.after]));
  assert.deepEqual(at(17).post!.verdicts,{reading:'contradicted',split:'confirmed',initial:'confirmed'});
  assert.equal(at(18).post!.verdicts!.split,'not-tested');
  assert.equal(at(20).post!.verdicts!.split,'contradicted');
  assert.equal(at(20).post!.verdicts!.initial,'not-tested');
  for(const n of [17,18,20]) assert.ok(at(n).post!.after!.revision);
  assert.equal(at(24).pre!.read,undefined);
  assert.match(at(24).pre!.before!.answer!,/no recalled switch/);
});

// Constructed public marks and open frames, independent of the archived game.
// A previous physical delivery establishes the model that the later turn needs.
const ref=(i:number)=>session+':epoch:8:revision:'+i+':frame:'+i;
const binding={observation_ref:ref(1),level_epoch:8};
const center=[8,8], marks=[[3,1,1],[4,-1,1]], oriented=rotatedTypedMarks(marks,1);
function raster(pattern=marks,frames=[20,30],at=center) {
  const grid=Array.from({length:40},()=>Array(40).fill(0));
  for(const left of frames) {
    for(let i=0;i<5;i++) {
      grid[4]![left+i]=grid[8]![left+i]=2;
      grid[4+i]![left]=grid[4+i]![left+4]=2;
    }
    grid[6]![left+2]=6;
  }
  for(const [value,x,y] of pattern) grid[at[1]!+y!]![at[0]!+x!]=value!;
  return grid;
}
const open=(frame:number[][])=>typedMaterialRequests(frame,binding) as MaterialRequest[];
const original=open(raster())[0]!;
test('Without a gesture, a relocated or ambiguous request suspends delivery',()=>{
  assert.equal(materialSuspension(original,open(raster())),undefined);
  const one=materialSuspension(original,open(raster()).slice(1));
  const two=materialSuspension(original,open(raster(marks,[15,30])));
  assert.match(one!.answer!,/elsewhere/);
  assert.match(two!.answer!,/Several frames/);
  for(const reply of [one,two]) {
    assert.equal(reply!.suspended,true);
    assert.equal('action' in reply!,false);
    assert.equal('observed' in reply!,false);
  }
});

function input(n:number,strategy:string,before:number[][],pattern:number[][]):VoiceInput {
  const request=typedMaterialRequests(before,binding)[0]!;
  const child={id:'piece',marks:pattern,bbox:[7,7,9,9],center,source_ref:ref(1)};
  const recalled={core:typedMaterialDigest(oriented),destination:original.descriptor,evidence:[ref(1),ref(2),ref(3)]};
  const reorient=strategy!=='deliver_produced_piece';
  const point=reorient?center:request.point;
  const choice={capturedAt:{observationRef:ref(n)},evidence:Array.from({length:n},(_,i)=>ref(i+1)),
    facts:{marks:pattern,recalled:n>2,strategy,measuredTurn:1}};
  return {session,level:8,n,ref:ref(n),index:0,command:6,before,plan:{resolutionEvidence:{choice}},
    proposal:{binding:{...binding,observation_ref:ref(n)},kind:materialAssemblyId,status:'proposed',strategy,needId:'assemble',
      actions:[{action_ref:'ACTION6',data:{x:point[0],y:point[1]}}],
      local:{filled:[],selected:child,rotation:{evidence:[ref(n-1),ref(n)]},
        selectionWitness:{pieceId:child.id,beforeRef:ref(4),afterRef:ref(5)}},
      choice:{piece:{point},child,request,reorient,recalled:n>2?recalled:null}}} as unknown as VoiceInput;
}
function receipt(n:number,after:number[][]):VoiceReturn {
  return {after,frames:[after],credit:false,
    outcome:{family:materialAssemblyId,observationRef:ref(n+1),matched:null,reason:null}};
}
test('Only a fit with a witnessed earlier model supports delivery. Credit alone cannot prove arrival',()=>{
  const voice=createMaterialVoice(), delivered=raster(oriented,[20,30],[22,6]);
  voice(input(2,'deliver_produced_piece',raster(oriented),oriented))!.acquire(receipt(2,delivered));
  const marked=raster();
  marked[6]![6]=5;
  voice(input(4,'select_produced_piece',raster(),marks))!.acquire(receipt(4,marked));
  const turning=voice(input(5,'orient_produced_core',marked,marks))!;
  assert.equal(turning.before,undefined);
  assert.equal(turning.read,undefined);
  const turn=turning.acquire(receipt(5,raster(oriented)))!;
  assert.deepEqual(turn.verdicts,{turn:'confirmed',fit:'confirmed',delivery:'not-tested'});
  assert.match(turn.after!.question,/original frame/);
  const next=input(6,'deliver_produced_piece',raster(oriented),oriented);
  const altered=structuredClone(next);
  (altered.proposal.local as {selected:{id:string}}).selected.id='another';
  assert.equal(voice(altered)?.read,undefined);
  const noModel=structuredClone(next);
  (noModel.plan.resolutionEvidence!.choice!.evidence as string[]).shift();
  assert.equal(voice(noModel)?.read,undefined);
  const delivery=voice(next)!;
  assert.ok(consumes(turn.fact!,delivery.read!,session,6,next.plan.resolutionEvidence!.choice!.evidence));
  const result=delivery.acquire({...receipt(6,delivered),frames:[],credit:true})!;
  assert.equal(result.verdicts!.delivery,'unknown');
  assert.equal(result.after!.suspended,true);
});
