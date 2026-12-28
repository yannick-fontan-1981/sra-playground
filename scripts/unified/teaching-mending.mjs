// Offline teaching studies. Decode explicit inset relations or an
// implicit equivalence class on the opening. Re-read the variables
// at each observation but keep the proposed reference fixed.
import assert from 'node:assert/strict';
import {captureBoxes,addressTest,addressUpdate} from '../../src/gsa/factors/response-domains.mjs';
import {scan,contains} from '../../src/gsa/factors/scene.mjs';
import {implied,partitions} from '../../src/gsa/factors/regularities.mjs';
import {granular,interpret,mural,remaining} from '../../src/gsa/factors/insets.mjs';
import {togglePlan,different} from '../../src/gsa/factors/interventions.mjs';
import {responseScope,measureScope,repeatTest} from '../../src/gsa/factors/scope-study.mjs';
import {sameEncoding,sorted} from '../../src/gsa/factors/collections.mjs';
import {Quantity,externalScale} from '../../src/gsa/factors/quantity.mjs';
import {checkSigned,signed,delta} from './teaching-claims.mjs';
import {digest} from './harness.mjs';

const failures=(values,allowed)=>values.flatMap((v,i)=>allowed[i]&&!allowed[i].includes(v)?[i]:[]);
function explicit(scene,prior){
  const candidates=granular(scene).flatMap(grid=>{
    const idea=interpret(grid,{},prior);
    if(!idea)return [];
    const {values,signals,domain,sites,allowed}=mural(scene,grid,idea,{});
    const sources=sites.map(s=>idea.rows.flatMap((t,j)=>sameEncoding(t.site,s)?
      [{anchor:t.reference,base:t.base,offset:t.delta,same:idea.predicted[j]}]:[]));
    return [{values,signals,domain:domain.colors,sites,allowed,sources,code:idea.model,
      examples:grid.miniatures.map(t=>t.bbox),transferred:!!idea.transferred}];
  });
  assert.equal(candidates.length,1);
  return candidates[0];
}
function inferred(scene,restored){
  const a=implied(scene,{restored});
  assert.equal(a.length,1);
  const {model,sites,allowed}=a[0];
  const rule=model.chosen,signals=sites.map((box,i)=>({origin:i,linked:[]}));
  const peers=partitions(model.points).find(p=>sameEncoding(p.operation,rule.operation));
  assert(peers);
  const sources=sites.map((box,i)=>peers.groups.find(group=>group.includes(i)).filter(j=>j!==i));
  return {values:model.values,signals,sites,allowed,sources,code:rule.operation,
    score:rule.bits,omit:rule.except,rival:model.rival?.operation};
}
const affected=(q,i)=>sorted([i,...q.signals[i].linked]);
function editCandidate(q,values,j,successors){
  const edits=affected(q,j),prediction=values.slice();
  for(const i of edits){
    const v=values[i];
    const target=q.allowed[i];
    let next;
    if(q.domain){
      if(q.domain.length===2)next=q.domain.find(x=>x!==v);
      else if(successors.has(v))next=successors.get(v);
      else{
        const k=q.domain.indexOf(v);
        if(k>=0)next=q.domain[(k+1)%q.domain.length];
      }
    }else if(target.length===1&&v!==target[0])next=target[0];
    if(next==null)return;
    prediction[i]=next;
  }
  const left=failures(prediction,q.allowed);
  return {edits,prediction,left};
}
function plan(q,values){
  if(q.domain?.length!==2)return;
  const targets=q.allowed.map((a,i)=>a?.length===1?+!a.includes(values[i]):null);
  const masks=q.signals.map((_,i)=>affected(q,i));
  const r=togglePlan(masks,targets);
  if(!r)return;
  const state=values.slice();
  for(const j of r.path)for(const i of masks[j])state[i]=q.domain.find(v=>v!==state[i]);
  assert(!failures(state,q.allowed).length);
  return {word:r.path,other:r.other,rank:r.rank,free:r.free};
}
export function mending(){
  const counter=new Quantity();
  let regions,interpretations;
  const signature=i=>i<0?'':affected(q,i).join(',');
  let q,origin,previous,experiment,samples,successors,last,prior,confirmed=false;
  return {
    propose({before,local,law}){
      const scene=scan(before.frame);
      const stated=before.message.role==='reconciliation';
      if(!local.length){
        q=stated?inferred(scene,confirmed):explicit(scene,prior);
        counter.clear();origin=digest(q.allowed);
        regions=captureBoxes(q.sites);
        if(interpretations?.size)regions=regions.filter(t=>interpretations.has(t.name));
        previous=undefined;samples=[];successors=new Map();
      }
      const values=remaining(scene,q.sites),wrong=failures(values,q.allowed);
      const index=q.sites.findIndex(t=>contains(t,before.command.slice(1)));
      assert(index>=0);
      const selected=editCandidate(q,values,index,successors);
      assert(selected);
      const {edits,prediction,left}=selected;
      const tests=stated?before.message.plan.regularity:before.message.plan;
      if(stated){
        assert.deepEqual(tests.allowed,q.allowed);assert.deepEqual(tests.values,values);
        assert.deepEqual(prediction,tests.prediction);
      }else{
        assert.deepEqual(wrong,tests.evidence.old);
        assert.deepEqual(edits,tests.forecast.edits);
      }
      const sources=q.sources[index];
      const study=responseScope(samples,values,q.allowed,q.signals);
      experiment=study.describe(index);
      const learned=study.predict(index);
      const repeat=!q.domain&&repeatTest(values,q.allowed,previous,wrong);
      const constraints=plan(q,values);
      const facts={index,value:values[index],allowed:q.allowed[index],sources,wrong,origin,code:q.code,
        ...!local.length&&{sites:q.sites,initial:q.values,targets:q.allowed,examples:q.examples,
          domain:q.domain,transferred:q.transferred,omit:q.omit,score:q.score,rival:q.rival},
        peers:q.domain?undefined:sources.map(j=>[j,q.values[j],values[j]]),linked:q.signals[index].linked,
        logged:samples.length,rules:study.rules,learned,prior:[...successors]};
      const proposals=[...signed(before,law),{id:'credit',expected:!left.length}];
      if(left.length)proposals.push({id:'field',expected:prediction},{id:'balance',expected:left});
      if(learned)proposals.push({id:'induced',expected:learned});
      const controls=before.alternatives.map(({kind,command})=>{
        const j=q.sites.findIndex(t=>contains(t,command.slice(1)));
        if(j===index)return {kind,j,same:true};
        if(kind==='repeat'&&repeat)return {kind,j,toggle:previous.before[0]};
        if(j<0)return {kind,j,unchanged:true};
        const other=editCandidate(q,values,j,successors);
        return {kind,j,edits:other?.edits};
      });
      for(const t of controls){
        const expected=t.same?true:t.unchanged?[]:t.toggle??t.edits;
        if(expected!==undefined)proposals.push({id:'control/'+t.kind,expected});
      }
      const boundary=before.alternatives.find(t=>t.kind==='boundary')?.command.slice(1);
      if(boundary){
        const test=addressTest(regions,boundary,signature);
        facts.region={boundary,possible:regions.map(t=>t.name),...test};
        if(test.prediction!==undefined)proposals.push({id:'region',expected:test.prediction});
      }
      const scale=externalScale(counter,scene,q.sites);
      if(scale){
        facts.gauge={remaining:scale.remaining,measured:scale.seen,capacity:scale.capacity};
        if(left.length){
          proposals.push({id:'meter',expected:left.length});
          proposals.push({id:'allowance',expected:scale.remaining-1});
        }
        if(repeat&&controls.some(t=>t.toggle!=null)){
          proposals.push({id:'metric-if-reversed',expected:wrong.length+1});
          proposals.push({id:'allowance-if-reversed',expected:scale.remaining-1});
        }
      }
      last={index,values,controls,stated,scene,scale,command:before.command,boundary};
      return {facts,proposals,edits,prediction,left,controls,repeat,simulation:constraints};
    },
    observe({predictions,after}){
      const {index,values,controls,stated}=last;
      const seen=frame=>remaining(scan(frame),q.sites);
      const returns=[...checkSigned(predictions,after),{id:'credit',actual:after.credit}];
      const add=(id,actual)=>{if(predictions.some(t=>t.id===id))returns.push({id,actual})};
      if(after.credit){
        if(stated)confirmed=true;
        else prior=q.code;
      }else if(after.frame){
        const next=seen(after.frame),changes=different(values,next),end=scan(after.frame);
        const amount=last.scale?.read(end);
        add('meter',amount);add('allowance',amount);
        counter.observe(delta(last.scene,end,last.command),after.after);
        add('field',next);
        add('balance',failures(next,q.allowed));
        add('induced',changes);
        measureScope(samples,experiment,changes,after.after);
        previous={ref:after.after,variable:index,changed:changes,before:changes.map(j=>values[j]),after:changes.map(j=>next[j])};
        for(const j of changes)successors.set(values[j],next[j]);
      }
      let region;
      for(const [i,t] of controls.entries()){
        const result=after.alternatives[i];
        const z=result.credit?undefined:seen(result.frame);
        const actual=t.same?result.same:z&&(t.toggle!=null?z[t.j]:different(values,z));
        add('control/'+t.kind,actual);
        if(t.kind==='boundary'&&z&&regions.length){
          const observed=different(values,z).join(',');
          add('region',observed);
          const left=addressUpdate(regions,last.boundary,observed,signature);
          const kept=left.length?left:addressUpdate(captureBoxes(q.sites),last.boundary,observed,signature);
          region={observed,old:regions.length,next:kept.length,contradiction:!left.length};
          regions=kept;
          interpretations=new Set(regions.map(t=>t.name));
        }
        if(t.toggle!=null&&!result.credit){
          const other=last.scale?.read(scan(result.frame));
          add('metric-if-reversed',other);add('allowance-if-reversed',other);
        }
      }
      return {returns,region};
    }
  };
}
