import assert from 'node:assert/strict';
import {signed,checkSigned} from './teaching-claims.mjs';
import {inputs} from './success-inputs.mjs';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {Prescribed,setting,itinerary} from '../../src/gsa/factors/prescribed.mjs';
import {digest} from './harness.mjs';

// The apparatus opens the intervention movies only after committing
// the prediction. The live solver receives no fork or teacher input.
export function launches(){
  let trials,reader=new Prescribed();
  return {
    propose({law,before,local}){
      if(!local.length)reader.boundary();
      const action=before.command,menu=before.menu.map(k=>Number(String(k).replace('ACTION','')));
      const q=reader.plan(scan(before.frame),menu,Infinity);
      const h=reader.context,c=h.cells[q.proof.start],vote=q.proof.vote;
      const setup=action[0]===6;
      const proposals=signed(before,law);
      assert.equal(q.setup,setup);
      assert.equal(q.proof.start,before.message.plan.evidence.origin);
      if(setup){
        assert(contains(c.bbox,action.slice(1)));
        proposals.push({id:'marked',expected:[q.proof.start,h.target]});
        proposals.push({id:'unprepared',expected:true});
      }else{
        proposals.push({id:'cascade',expected:vote.paths},{id:'complete',expected:vote.success},
          {id:'sameExecution',expected:true},{id:'relocatable',expected:true},
          {id:'noneBefore',expected:true});
      }
      const facts={...q.proof,setup,selected:action,autonomous:q.command,remaining:vote.widths,
        stationary:vote.paths.filter((p,i)=>p.at(-1)===(i?vote.paths[i-1].at(-1):q.proof.start)).length,
        preview:vote.paths.flat().map(k=>[k,h.colors[k]])};
      return {facts,proposals};
    },
    observe({before,initial,after,predictions}){
      const h=reader.context;
      const returns=checkSigned(predictions,after);
      const [d,x,y]=before.command,c=d===6?{d,p:[x,y]}:{d};
      const next=!after.credit&&scan(after.frame);
      if(initial.facts.setup){
        const g=setting(h,after.frame);
        returns.push({id:'marked',actual:[g.p,g.cue]},
          {id:'unprepared',actual:after.alternatives.find(t=>t.command[0]===5)?.idle});
        const update=reader.observe(c,next,after.credit);
        return {returns,update};
      }
      trials??=inputs();
      const row=trials.rows.find(t=>t.i+1===before.index);
      const [quiet,alt,applied,peer,changed,other]=row.trials;
      assert.equal(applied.film,after.film);
      assert.equal(applied.before,before.before);
      assert.equal(digest(applied.frames),applied.film);
      const track=itinerary(h,h.arm,applied.frames,reader.beat);
      const same=(a,b)=>a.before===b.before&&a.after===b.after&&a.film===b.film;
      returns.push({id:'cascade',actual:track.paths},{id:'complete',actual:after.credit},
        {id:'sameExecution',actual:same(applied,peer)&&same(changed,other)},
        {id:'relocatable',actual:changed.arm.p!==applied.arm.p&&!!changed.trace},
        {id:'noneBefore',actual:same(quiet,alt)&&quiet.before===quiet.after&&!quiet.trace});
      const update=reader.observe(c,next,after.credit,applied.frames);
      return {returns,update,checks:row.trials.map(t=>[t.init,t.film,t.credit])};
    }
  };
}
