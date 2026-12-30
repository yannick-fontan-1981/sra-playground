// Preserve cropped public views of the controls as well as the
// accepted measurement. Recheck each restoration from the logged prefix.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {read,digest,evidence,save} from './harness.mjs';
import {bench,signature} from './interventions.mjs';
import {prefix,inputs} from './public-reversal.mjs';
import {restore} from './measure-contrasts.mjs';

export async function main(dir){
  const trial=read(evidence+'U549b-other.json');
  assert.equal(trial.proof,digest(trial.records));
  const {row,u}=inputs(dir),h=dispatcher(row.seed),b=bench(h,row);
  try{
    const origin=await prefix(b,row,u),{facts,material,actor}=origin;
    assert.equal(digest(facts),trial.origin);
    const margin=2*Math.max(actor.a,actor.b);
    const x=Math.max(0,material.x-margin),y=Math.max(0,material.y-margin);
    const crop=frame=>frame.slice(y,material.s+1+margin).map(t=>t.slice(x,material.r+1+margin).map(v=>v.toString(16)).join(''));
    let state=origin.state;
    const opening=crop(state.frame),frames=[];
    for(const t of trial.records){
      const prior=[],views=[];
      for(const step of t.trace){
        const {action}=step;
        prior.push(signature(state));
        state=await b.call({action});
        assert.equal(signature(state),step.hash);
        views.push(crop(state.frame));
      }
      frames.push(views);
      state=await restore(b,state,facts.index,prior);
      assert.equal(signature(state),trial.restored);
    }
    for(let j=facts.index;j<row.steps.length;j++)state=await b.advance(j);
    assert.equal(signature(state),trial.closing);
    assert.deepEqual(trial.costs,b.costs);
    const records={x,y,position:facts.position,opening,frames,actor:actor.color,mask:actor.mask,
      offset:[actor.x-actor.p[0],actor.y-actor.p[1]],source:material.color};
    const result={parent:trial.proof,costs:b.costs,proof:digest(records),records};
    if(process.argv.includes('--save'))save(evidence+'U549d-crops.json',result);
    console.log(result.proof,records.actor,records.source,x,y,opening);
  }finally{h.close()}
}
if(import.meta.main)await main(process.argv[2]);
