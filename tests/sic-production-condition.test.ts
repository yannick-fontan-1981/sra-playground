import assert from 'node:assert/strict';
import test from 'node:test';
import { measureNativeObservation, publicFrameHash } from '../src/logos-engine/v6-native-observer.ts';
import { compiledProduction, availableProductionChange, needsProductionChange, observeProductionContrast } from '../src/sic/production-condition.ts';
import { acceptPreviewCarry, carryPreviewBindings, observePreviewBindings, previewProductionNeeds, visualLayout } from '../src/sic/witnessed-preview-transfer.ts';
import { productionExperiment } from '../src/sic/production-experiment.ts';

test('compiled alternatives preserve the original admission on every Boolean input',()=>{
  for (const bound of [false,true]) for(const sustained of [false,true]) for(const pulse of [false,true]) {
    const t=(v:boolean)=>v?'established' as const:'contradicted' as const;
    assert.equal(compiledProduction({bound:t(bound),sustained:t(sustained),pulse:t(pulse)})==='established',bound&&(sustained||pulse));
  }
  assert.equal(compiledProduction({bound:'established',sustained:'unknown',pulse:'contradicted'}),'unknown');
  assert.equal(compiledProduction({bound:'unknown',sustained:'established',pulse:'contradicted'}),'unknown');
  assert.equal(availableProductionChange(undefined,'current'),'unknown');
});
test('a final stationary image with unobserved animation cannot establish silence',()=>{
  const c={};
  observeProductionContrast(c,'established','p','q',true,false,'change');
  observeProductionContrast(c,'contradicted','r','s',false,undefined);
  assert.equal(needsProductionChange(c,'contradicted'),false);
  observeProductionContrast(c,'contradicted','r','s',false,false);
  assert.equal(needsProductionChange(c,'contradicted'),false);
  observeProductionContrast(c,'contradicted','r','s',false,true);
  assert.equal(needsProductionChange(c,'contradicted'),true);
  assert.equal(needsProductionChange(c,'unknown'),false);
  observeProductionContrast(c,'contradicted','u','v',true,false);
  assert.equal(needsProductionChange(c,'contradicted'),false);
});
for(const [name,ink,marker,command,form] of [
  ['bent',9,4,'ACTION5',[[0,0],[0,1],[1,1]]],
  ['stepped',6,8,'ACTION3',[[0,0],[1,0],[1,1],[1,2]]],
] as const) test('native observation transfer '+name,async()=>{
  const scene=async(level:number,revision:number,x:number,target:number|null)=>{
    const rows=Array.from({length:22},()=>Array<number>(30).fill(0));
    for(const [dx,dy] of form)rows[6+dy]![x+dx]=ink;
    if(target!==null)rows[6]![target]=marker;
    const o=await measureNativeObservation({frame_rows:rows,frame_hash:await publicFrameHash(rows),level,
      levels_completed:level-1,state:'NOT_FINISHED',available_action_refs:[command,'ACTION2']},revision,'production-'+name);
    return {o,rows,layout:visualLayout(o,rows)};
  };
  const enter=await scene(1,1,2,11), prepared=await scene(1,2,4,11), success=await scene(1,3,11,null);
  const memory=acceptPreviewCarry(null,enter.o);
  observePreviewBindings(memory,enter.o,prepared.o,enter.layout,prepared.layout,'ACTION2',false);
  observePreviewBindings(memory,prepared.o,success.o,prepared.layout,success.layout,command,false);
  const fresh=await scene(2,4,3,18), failed=await scene(2,5,3,18);
  const next=acceptPreviewCarry(carryPreviewBindings(memory,success.o,fresh.o),fresh.o);
  const unobserved=structuredClone(next);
  observePreviewBindings(unobserved,fresh.o,failed.o,fresh.layout,failed.layout,command);
  assert.equal(availableProductionChange(unobserved.productionContext,failed.o.observation_ref),'unknown');
  assert.equal(previewProductionNeeds(next,fresh.o,fresh.layout,new Set([command])).length,0);
  observePreviewBindings(next,fresh.o,failed.o,fresh.layout,failed.layout,command,true);
  const third=await scene(3,6,6,21);
  const retained=acceptPreviewCarry(carryPreviewBindings(next,failed.o,third.o),third.o);
  const needs=previewProductionNeeds(retained,third.o,third.layout,new Set([command]));
  assert.equal(needs.length,1);
  assert.equal(needs[0]!.state,'contradicted');
  assert.equal(needs[0]!.scope,'priority_only');
  const otherInterface=structuredClone(retained);
  for(const binding of Object.values(otherInterface.bindings)) {
    binding.production={unmatched:Object.values(binding.production ?? {})[0]!};
  }
  assert.equal(previewProductionNeeds(otherInterface,third.o,third.layout,new Set([command])).length,0);
  productionExperiment.mode='deprived';
  assert.equal(previewProductionNeeds(retained,third.o,third.layout,new Set([command])).length,0);
  productionExperiment.mode='candidate';
  retained.productionContext!.through='missing-predecessor';
  assert.equal(previewProductionNeeds(retained,third.o,third.layout,new Set([command])).length,0);
  retained.productionContext={through:third.o.observation_ref,complete:true};
  const coldSuccess=await scene(3,7,21,null);
  observePreviewBindings(retained,third.o,coldSuccess.o,third.layout,coldSuccess.layout,command,false);
  const fourth=await scene(4,8,2,15);
  const revised=acceptPreviewCarry(carryPreviewBindings(retained,coldSuccess.o,fourth.o),fourth.o);
  assert.equal(previewProductionNeeds(revised,fourth.o,fourth.layout,new Set([command])).length,0);
});
