import assert from 'node:assert/strict';
import {pairedBranches,replayGroup} from './branch-tests.mjs';
import {geometry} from './success-orders.mjs';
import {boardHypotheses} from '../../src/gsa/factors/phase-board.mjs';
import {studyRelays} from '../../src/gsa/factors/relay-claims.mjs';
import {atStation,siteMeasurement,AttributeStudy} from '../../src/gsa/factors/site-effects.mjs';
import {coordinates} from '../../src/gsa/factors/reference-frame.mjs';

const tag='U213v';
const info=d=>d.modeling.question.inference;
function challenges(field){
  const {graph}=studyRelays(field);
  const paths=new Map([[graph.root,[]]]),trials=[];
  for(const v of graph.nodes)for(const t of v.out){
    const path=[...paths.get(v),t.command];
    if(!paths.has(t.state))paths.set(t.state,path);
    if(!t.move)continue;
    const event=atStation(field,t.move);
    const had=v.state.bodies.get(t.move.origin)[0]===field.law.paint.ink;
    if(!event.before&&!event.after&&!event.through&&!had)continue;
    const covered=v.state.bodies.has(field.law.paint.k);
    trials.push({path,event,covered,before:v.state.bodies,move:t.move,next:t.state.state.bodies,
      terminal:t.state.goal});
  }
  return trials;
}
if(import.meta.main&&process.argv[2]==='--replay'){
  await replayGroup(tag,'factoredholdchange','DAME',async({opening,issue,state,branch})=>{
    if(!opening||!issue.inference.station)return;
    const view=geometry(issue,state);
    const field=boardHypotheses(view.scene(state),{contracts:true})[0];
    const point=k=>view.act({d:6,p:field.cells.get(k).p});
    const map=issue.referenceFrame&&coordinates(issue.referenceFrame,state.frame[0].length,state.frame.length);
    const control=await branch([point(field.law.paint.k)],()=>null);
    const trials=[{control:true,...control}];
    for(const {path,event,covered,before,move,next,terminal}of challenges(field)){
      const trial=await branch(path.map(point),(s,credit,j)=>{
        if(j!==path.length-1)return null;
        const film=map?s.frames.map(t=>map.raster(t)):s.frames;
        return siteMeasurement(field,before,move,next,view.scene(s),film,credit);
      });
      trials.push({path,event,covered,terminal,...trial});
    }
    return {trials};
  });
}

export function siteEvidence(){
  const {views,paid,ref}=pairedBranches(tag);
  const summary=views.map(t=>{
    const surveys=t.decisions.flatMap(d=>info(d).station??[]);
    const actions=t.decisions.filter(d=>info(d).attribute);
    const receipts=actions.flatMap(d=>d.modelReceipt.inference.attribute??[]);
    return {view:t.view,active:t.active,finished:t.finished,surveys,actions:actions.length,seen:receipts.length,
      acquisitions:receipts.filter(t=>t.acquired).length,retained:receipts.filter(t=>t.persistence).length,
      last:actions.filter(t=>info(t).terminal&&t.modelReceipt.inference.attribute?.persistence).length};
  });
  const results=paid.cases.map(({i,base,trials})=>{
    const q=info(ref.decisions[i]),first=trials[0].history[0];
    const study=new AttributeStudy(),cases=trials.slice(1);
    const comparisons=[];
    for(const [j,t]of cases.entries()){
      assert.equal(t.path.length,t.history.length);
      const u=t.history.at(-1);
      assert.equal(t.terminal,u.credited);
      const result=u.effect&&study.observe(t.event,{...u.effect,ref:j});
      comparisons.push({event:t.event,covered:t.covered,result,reset:u.after===base,film:u.effect?.last!=null});
    }
    const count=f=>comparisons.filter(f).length;
    const enter=count(t=>t.event.after&&!t.event.before);
    const through=count(t=>t.event.through);
    const exit=count(t=>t.event.before&&!t.event.after);
    assert.deepEqual([enter,through,exit],[q.station.contacts,q.station.passages,q.station.releases]);
    return {i,total:cases.length,control:base===first.after,enter,through,exit,
      changed:count(t=>t.event.after&&t.result?.acquired),
      unchanged:count(t=>t.event.through&&t.result?.acquired===false),
      covered:count(t=>t.event.through&&t.covered),
      carried:count(t=>t.result?.persistence),later:count(t=>t.result?.retained),
      resets:count(t=>t.reset),prior:count(t=>t.reset&&t.film),unresolved:count(t=>!t.result),live:study.study.hypotheses()};
  });
  return {views:summary,costs:paid.costs,results};
}
