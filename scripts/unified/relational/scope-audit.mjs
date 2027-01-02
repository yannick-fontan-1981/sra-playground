import assert from 'node:assert/strict';
import {digest} from '../harness.mjs';
import {inspectProof,expose} from './review-domain.mjs';
import {suite,ordered} from './review-trials.mjs';
import {judge,total} from './review-audit.mjs';
import {designs,scopeRoom} from './scope-trials.mjs';
import {semantic} from './footprint-school.mjs';

function verify(pending,task,packets,initial,memory,c){
  assert.equal(pending.forecasts.length,task.changes.length);
  for(const [i,p]of pending.forecasts.entries()){
    const x=task.changes[i];
    if(String(x.now.fields)!==String(x.old.fields)){
      assert.deepEqual(p,{granted:false,reason:'authority'});continue;
    }
    const t=p.counts;
    assert.equal(t.holds+t.rejected,t.cases);
    assert(t.tested<=32);
    const unanimous=!!(t.cases&&!t.cuts&&!t.rejected);
    assert.equal(p.unanimous,unanimous);
    assert.equal(p.granted,c.first?!!p.examples[0]?.ok:unanimous);
    if(!c.sameNames){
      // The genuine projection must be represented, including in the
      // hidden-label case. If evidence was suppressed, check the cap.
      assert(t.cases||t.cuts);
    }
    const {yes}=initial.prior[i];
    const {present,absent,before}=packets[i];
    assert.equal(before.parts.flat().length,initial.warrants[i].reduce((a,b)=>a+b,0));
    assert.equal(present.parts.flat().length+absent.parts.flat().length,
      x.now.stock.length*x.now.fields.length);
    // Independently consume matching labels in the true coordinate
    // systems. When a field is obscured, enumerate the actual bound
    // from the examiner's inventory instead of imputing it to a role.
    const now=yes?present:absent;
    const axes=x.layout.map((t,j)=>j).filter(j=>x.layout[j]!==2);
    const slots=x.layout.map(k=>x.alias.indexOf(k));
    const permuted={
      parts:now.parts.map(rows=>rows.map(row=>slots.map(k=>row[k]))),
      landmarks:slots.map(k=>now.landmarks[k])
    };
    const witness=semantic({axes,test:'includes'},{before,now:permuted});
    const claimed=x.displayed??x.now.stock;
    const supply=yes?claimed:claimed.map(v=>x.now.fields.length-v);
    const complete=initial.warrants[i].every((n,k)=>supply[k]>=n);
    if(witness!==null)assert.equal(complete,witness);
    if(p.granted&&!c.sameNames&&!c.first&&!c.poolUnits&&!c.ignoreBalance&&!c.literalCount){
      assert(complete);
      if(c.noIdentity)assert(Math.min(...supply)>=Math.max(...initial.warrants[i]));
    }
    const truth=inspectProof(initial.prior[i],x.old,x.now);
    if(!x.displayed)assert.equal(truth.strict,complete);
  }
}
export function audit(data,memory,pack){
  const {tracks}=pack;
  assert.deepEqual(pack.manifest,scopeRoom().manifest);
  assert.deepEqual(pack.reference,suite().manifest);
  assert.deepEqual(Object.keys(tracks),Object.keys(designs(memory)));
  const report={};
  for(const [arm,params]of Object.entries(designs(memory))){
    const {result}=tracks[arm];
    assert.equal(result.length,data.length);
    const view=result.map((r,i)=>judge(ordered(data[i],params[2]),r,params,params[3]?undefined:verify));
    const peak=Math.max(...result.map(r=>r.answer.cost.peak));
    const cuts=result.reduce((s,t)=>s+t.pending.forecasts.reduce((n,v)=>n+(v.counts?.cuts??0),0),0);
    report[arm]={view,total:total(view),peak,cuts,hash:digest(result)};
  }
  const base=tracks.kept.result;
  for(const name of ['opposite','instructed','restart'])assert.deepEqual(base,tracks[name].result);
  for(const [i,t] of data.entries()){
    const ref=base[i],withdrawn=tracks.discard.result[i];
    assert.deepEqual(ref.initial,withdrawn.initial);
    assert.deepEqual(ref.pending.forecasts,withdrawn.pending.forecasts);
    assert.deepEqual(ref.pending.cost,withdrawn.pending.cost);
    if(t.group==='silent'){
      const index=i-data.findIndex(p=>p.group==='silent');
      const first=data[index];
      assert.equal(first.group,'redisplay');
      assert.deepEqual(expose(first,ref.initial.warrants),expose(t,ref.initial.warrants));
      for(const [k,opts]of Object.entries(designs(memory))){
        if(opts[3])continue;
        const all=tracks[k].result;
        assert.deepEqual(all[i].initial,all[index].initial);
        assert.deepEqual(all[i].pending,all[index].pending);
      }
    }
    // The deployable-role assignment exercise is identical after
    // complete recalculation, including the first selected request.
    const same=tracks.repeat.result[i];
    assert.deepEqual(withdrawn.studies.map(v=>v.request.which),same.studies.map(v=>v.request.which));
    assert.deepEqual(withdrawn.answer.forecast,same.answer.forecast);
    assert.deepEqual(withdrawn.answer.live,same.answer.live);
  }
  return report;
}
