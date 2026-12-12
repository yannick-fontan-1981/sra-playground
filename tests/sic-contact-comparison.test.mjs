import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {geometricComponents} from '../src/logos-engine/v6-native-observer.ts';
import {contactComparison} from '../src/sic/contact-comparison.ts';

const rows=()=>Array.from({length:10},()=>Array(15).fill(0));
const palette=['#000000','#ff0000','#00ff00','#ffff00','#0000ff'];
function marker(color,width,y,command){
  const frame=rows();
  const draw=(a,x)=>{for(let i=0;i<width;i++)a[y][x+i]=color;};
  draw(frame,1);frame[7][12]=3;
  const last=structuredClone(frame);
  last[y].fill(0);draw(last,6);
  const id=k=>{
    const c=geometricComponents(frame).find(c=>c.color===k);
    return createHash('sha256').update(JSON.stringify({area:c.area,normalized_mask:c.normalized,palette_value:k,scale:c.scale})).digest('hex');
  };
  const from=[1+width,2*y],indicated=[24,14],op='ACTION'+command;
  const witness={before:'earlier',after:'then',command:op,from:[6,4],arrived:[1+width,4],indicated:[2,4],
    indicatorChanged:true,arrivedBox:[1,2,width,2],subjectForm:id(color),indicatorForm:id(3)};
  const preview={from,indicated,command:op,peers:[],basis:'observed_in_previous_level',witness};
  return {command:{id:command},palette,publicBefore:{frame},publicAfter:{frame:last,frames:[last]},
    choice:{criterion:'prepared.recheck_witnessed_preview',evidence:['before','earlier','then'],
      facts:{preview,rule:'subject_reaches_visible_indicator'}},
    receipt:{nativeCheck:{reason:'measure_prepared_return',experimentVerdict:'refuted',observationRef:'after',
      observationFacts:{schema:'sic.preview-return.v1',status:'contradicted',from,indicated,actual:[11+width,2*y],peers:0,
        beforeRef:'before',afterRef:'after'}}}};
}
test('A prior covering can be off-centre. Keep the current miss local to this probe',async()=>{
  for(const x of [marker(1,2,3,4),marker(2,3,5,1)]){
    const r=await contactComparison(x);
    assert.match(r.result,/moved to.*prediction fails here/);
    x.receipt.nativeCheck.observationFacts.actual=[2,2];
    const uncertain=await contactComparison(x);
    assert.equal(uncertain.result,undefined);
    assert.equal(uncertain.expectation,r.expectation);
  }
});
test('Two identical candidates, a lost outline or an unrelated receipt cannot identify an arrival',async()=>{
  for(const mut of [x=>{x.publicAfter.frame[3][1]=x.publicAfter.frame[3][2]=1;},
    x=>x.publicAfter.frame[3].fill(0),x=>x.receipt.nativeCheck.observationRef='unrelated']){
    const x=marker(1,2,3,4);mut(x);
    assert.equal((await contactComparison(x)).result,undefined);
  }
  const x=marker(1,2,3,4);x.choice.facts.preview.witness.indicated=[20,2];
  assert.equal(await contactComparison(x),undefined);
});
test('An aligned click predicts a test, never a confirmed hold',async()=>{
  const frame=rows();frame[1][1]=1;frame[2][3]=frame[3][3]=frame[3][4]=2;frame[5][5]=3;
  const facts={kind:'carried',step:{kind:'grip',point:[8,5]},model:{grip:'open',
    layout:{latch:[7,4,9,6],field:[0,0,6,8],actorInk:1,pitch:1,handleInk:3,handleArea:1,toolInk:2}}};
  const x={choice:{criterion:'remote.test_aligned_grip',facts},publicBefore:{frame},command:{id:6,data:{x:8,y:5}}};
  const r=await contactComparison(x);
  assert.match(r.expectation,/grip uncertain/);assert.equal(r.result,undefined);
  facts.model.grip='held';assert.equal(await contactComparison(x),undefined);
  facts.model.grip='open';x.command.data.x++;assert.equal(await contactComparison(x),undefined);
});
