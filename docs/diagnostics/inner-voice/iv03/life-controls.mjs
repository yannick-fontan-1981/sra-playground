// All alternative returns and family proposals run on copies after the observed campaign.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {reuse,fields} from './common.mjs';
import {prepare,assess,dialogue,consumer,hash} from './life-observe.mjs';
import {measureNativeObservation,ObservedInputDomain,publicFrameHash} from '../../../../src/logos-engine/v6-native-observer.ts';
import {createSicMaterialAssembly} from '../../../../src/sic/material-assembly.ts';
import {SharedSeriesConstraint} from '../../../../src/logos-engine/v6-shared-series.ts';
import {AttentionMemory} from '../../../../src/logos-engine/v6-attention-memory.ts';
import {retainTypedMaterialParent,consumeTypedMaterialParent,recordTypedMaterialParent,
  revalidateTypedMaterialParent} from '../../../../src/logos-engine/v6-typed-material-composition.ts';

const copy=structuredClone;
const load=path=>readFile(new URL('../../../../'+path,import.meta.url));

// Remove the measured original and place one or two copies in disjoint public background regions.
function relocate(frame,box,count){
  const rows=copy(frame), colours=new Map();
  for(const ink of rows.flat()) colours.set(ink,(colours.get(ink)??0)+1);
  const bg=[...colours].sort((a,b)=>b[1]-a[1])[0][0];
  const [l,t,r,b]=box, width=r-l+1, height=b-t+1;
  let left=count;
  for(let y=1;y<rows.length-height && left;y++) for(let x=1;x<rows[0].length-width && left;x++){
    if(!rows.slice(y-1,y+height+1).every(row=>row.slice(x-1,x+width+1).every(v=>v===bg))) continue;
    for(let i=0;i<height;i++) for(let j=0;j<width;j++) rows[y+i][x+j]=frame[t+i][l+j];
    left--;
  }
  assert.equal(left,0);
  for(let y=t;y<=b;y++) for(let x=l;x<=r;x++) rows[y][x]=bg;
  return rows;
}

async function altered(before,rows) {
  return measureNativeObservation({frame_rows:rows,frame_hash:await publicFrameHash(rows),
    level:before.level_epoch,levels_completed:before.levels_completed,state:before.state,
    available_action_refs:before.available_action_refs,palette:before.palette},before.revision+1,
    before.observation_ref.split(':epoch:')[0]);
}

export async function controls(first){
  const {input,after,fact,consumer:x}=first;
  const {proposal:p,obs,before,state}=input.x;
  const response={};
  for(const name of ['actual','moved','ambiguous','missingMarks']){
    const rows=name==='moved'||name==='ambiguous'?relocate(after.frame,input.initial.request.bbox,name==='moved'?1:2):copy(after.frame);
    if(name==='missingMarks'){
      const child=p.choice.child,[l,t,r,b]=child.bbox;
      for(let y=t;y<=b;y++) for(let x=l;x<=r;x++) rows[y][x]=child.body_palette;
    }
    const returned=await altered(obs,rows);
    const result=assess(input,{...after,frame:rows,frames:[rows]});
    const clone=createSicMaterialAssembly();
    clone.restore(copy(state));
    const checked=clone.after(p,0,obs,returned,before.frame,rows);
    clone.record(obs,returned,p.actions[0],before.frame,rows,p,0,[rows]);
    const next=await clone.propose(returned,rows,[],1);
    const {summary,result:verdict}=result;
    response[name]={...summary,owner:{turn:checked.matched,reason:checked.reason,stopped:clone.state().state.stopped,
      proposed:next?.strategy??null},proposed:verdict.propose,post:fields(dialogue(result))};
    if(name==='actual'){
      assert.equal(returned.observation_ref,fact.after);
      assert.deepEqual(next.actions,x.proposal.actions);
      assert.equal(next.choice.request.id,input.initial.request.id);
    } else {
      assert.equal(checked.matched,false);
      assert.equal(next,null);
      assert.equal(result.fact,null);
      assert.equal(verdict.trigger,'premise');
    }
  }
  for(const [name,count] of [['moved',1],['ambiguous',2]]) {
    assert.equal(response[name].candidates,count);
    assert.deepEqual(response[name].verdicts,{turn:'confirmed',fit:'confirmed',delivery:'suspended'});
  }
  assert.deepEqual(response.missingMarks.proposed.suspend,['turn','fit','delivery']);

  const masked=copy(input.x);
  const cert=masked.decision.resolutionEvidence.choice;
  cert.evidence=cert.evidence.filter(ref=>ref!==input.initial.model.evidence.at(-1));
  const test=assess(prepare(masked,input.initial),after);
  assert.deepEqual(test.result.propose,{keep:['turn'],reopen:['fit','delivery'],suspend:['fit','delivery']});
  const links={};
  for(const name of ['exact','noLink','foreignSession','substituteChild','substituteReturn','substituteMarks']){
    const twin=copy(x);
    const c=twin.decision.resolutionEvidence.choice;
    if(name==='noLink') c.evidence=c.evidence.filter(v=>v!==fact.after);
    if(name==='foreignSession') twin.obs.observation_ref='other:'+twin.obs.observation_ref;
    if(name==='substituteChild') twin.proposal.choice.child.id='other';
    if(name==='substituteReturn') twin.proposal.local.rotation.evidence.splice(-2,1,input.initial.ref);
    if(name==='substituteMarks') c.facts.marks=copy(p.choice.child.marks);
    links[name]=reuse(fact,consumer(twin));
  }
  assert.deepEqual(links,{exact:'used',noLink:'none',foreignSession:'none',
    substituteChild:'cited',substituteReturn:'cited',substituteMarks:'cited'});

  const choices={};
  for(const name of ['actual','withoutRotationMemory','withoutPairing','withoutSelectionWitness','withoutSelectedPiece']){
    const clone=createSicMaterialAssembly(), current=copy(x.state);
    if(name==='withoutRotationMemory') delete current.state.rotation;
    if(name==='withoutPairing') {
      const removed=current.completed.deliveries.filter(v=>v.core===fact.version);
      assert.equal(removed.length,1);
      current.completed.deliveries=current.completed.deliveries.filter(v=>v.core!==fact.version);
    }
    if(name==='withoutSelectionWitness') delete current.state.selectionWitness;
    if(name==='withoutSelectedPiece') current.state.selected=null;
    clone.restore(current);
    const next=await clone.propose(x.obs,x.before.frame,[],1);
    const guard=next?clone.before(next,0,{},x.obs).admitted:null;
    choices[name]={strategy:next?.strategy??null,command:next?.actions[0]??null,
      guard,changed:JSON.stringify(next?.actions)!==JSON.stringify(x.proposal.actions)};
  }
  assert.deepEqual(Object.values(choices).map(c=>c.changed),[false,false,true,false,true]);
  assert.equal(choices.withoutPairing.command,null);
  assert.equal(choices.withoutSelectedPiece.strategy,'select_produced_piece');
  return {from:input.n,to:x.n,response,withoutModel:{...test.summary,post:fields(dialogue(test))},links,choices};
}

// This separate V6 path is not part of the active SIC campaign.
export async function historical(){
  const [bytes,fixtureBytes,strategyBytes]=await Promise.all([
    load('docs/migration/lot1-evidence/final/contracts/common-positive.json'),
    load('tests/fixtures/v6-typed-material-original-public.json.gz'),
    load('reference/v6/786dcf51ca57773d8e3a8948ce9ea3655e7baf8e/source/agents/yf_arc3_v6/morphology_policy/strategy.drm')]);
  const archive=JSON.parse(bytes), fixture=JSON.parse(gunzipSync(fixtureBytes));
  const cfg=JSON.parse(strategyBytes).declarations[0].configuration.window_constraints;
  const path=archive.timeline.filter(t=>[37,38,39].includes(t.actions)).map(t=>({
    n:t.actions,target:t.attention.target_ref,owner:t.attention.owner,phase:t.attention.binding.phase,
    status:t.attention.status,returned:t.attention.binding.last_return.transition_ref,
    consumed:t.dependency.consumed_return_ref}));
  assert.equal(new Set(path.map(t=>t.target)).size,1);
  assert.deepEqual(path.map(t=>t.phase),['needs_pose','ready_for_delivery','achieved']);
  assert.equal(path[1].status,'pending');
  assert.deepEqual(path.slice(1).map(t=>t.consumed),path.slice(0,2).map(t=>t.returned));
  const family=new SharedSeriesConstraint(cfg.occurrence_recall);
  const attention=new AttentionMemory();
  let k=0;
  for(const report of fixture.prefixes){
    const row=fixture.packets[k],domain=new ObservedInputDomain(4096);
    const p=await family.materialPropose(row.observation,row.packet.frame_rows,domain.candidates(row.observation),600,cfg.typed_material_flow);
    assert.deepEqual(p.actions,report.proposal.actions);
    family.bind(p,domain);
    const selecting=p.material_pose_plan?.mode==='select';
    if(selecting){
      const args=[attention,family.material.currentState(),p,row.observation,row.packet.frame_rows];
      assert.ok((await retainTypedMaterialParent(...args)).admitted);
      assert.ok(consumeTypedMaterialParent(...args).admitted);
    }
    for(const [index,command] of p.actions.entries()){
      const start=fixture.packets[k], end=fixture.packets[++k];
      assert.equal(family.before(p,index,start.packet,start.observation).admitted,true);
      assert.deepEqual(command,end.command);
      const first=start.packet,second=end.packet,before=start.observation,after=end.observation;
      const outcome=family.after(p,index,before,after,first.frame_rows,second.frame_rows);
      const receipt=family.record(before,after,command,first.frame_rows,second.frame_rows,p,index,second.frame_packet);
      if(selecting) recordTypedMaterialParent(attention,family.material.currentState(),p,
        {command,before,after,first,second,index,outcome},receipt);
    }
    if(selecting) break;
  }
  const original=copy(attention.composition), sample=fixture.packets[k];
  const target=original.binding.request, cases=[];
  for(const copies of [0,1,2]){
    const test=new AttentionMemory();
    test.composition=copy(original);
    const rows=copies?relocate(sample.packet.frame_rows,target.bbox,copies):sample.packet.frame_rows;
    const obs=copies?await altered(sample.observation,rows):sample.observation;
    const result=revalidateTypedMaterialParent(test,family.material.currentState(),obs,rows);
    assert.equal(result.admitted,!copies);
    assert.equal(test.composition.target_ref,original.target_ref);
    if(copies) assert.equal(result.reason,'parent_request_changed_or_ambiguous');
    cases.push({copies,decision:result.decision,reason:result.reason,phase:test.composition.binding.phase,
      retained:test.composition.target_ref===original.target_ref,release:result.release_authority});
  }
  return {archive:{hash:hash(archive),path},component:{commands:k,initial:target.id,cases}};
}
