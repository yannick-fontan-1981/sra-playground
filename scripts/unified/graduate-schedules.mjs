// Replay planned suffixes, including the paid restoration, against the
// original public interface. A credited suffix is checked at every step.
// The recorded paths here are measurements, not inputs to a pilot.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';
import {sources} from './graduate-bench.mjs';
import {evidence,read,save,digest} from './harness.mjs';

export async function verify(graph,assessment,r){
  assert.equal(graph.source,r.hash);
  assert.equal(graph.proof,digest(graph.levels));
  assert.equal(assessment.graph,graph.proof);
  assert.equal(assessment.proof,digest(assessment.results));
  const h=dispatcher(r.seed),b=bench(h,r),cases=[];
  try{
    for(const [j,l]of graph.levels.entries()){
      const casesHere=assessment.results[j].cases;
      assert.equal(l.nodes.length,casesHere.length);
      const next=new Map(l.nodes.map(t=>[t.key,t]));
      for(const {i,restore,schedule}of casesHere){
        const v=l.nodes[i];
        let state=await b.prefix(l.i);
        const history=[signature(state)];
        for(const action of v.path){
          state=await b.call({action});
          b.costs.repeated++;
          history.push(signature(state));
        }
        assert.equal(history.at(-1),v.key);
        if(restore!=='none'){
          if(restore==='undo')assert(state.canUndo);
          state=await b.call({action:restore});
          b.costs.attempted++;
          assert.equal(signature(state),restore==='undo'?history.at(-2):history[0]);
          b.costs[restore]++;
        }
        const initial=signature(state);
        let observed=initial;
        for(const [ix,action]of schedule.entries()){
          const want=next.get(observed).steps.find(t=>t.action===action);
          const old=state;
          state=await b.call({action});
          observed=signature(state);
          assert.equal(want.result,observed);
          assert.equal(want.credit,ix===schedule.length-1);
          assert.equal(want.credit,state.levelsCompleted>old.levelsCompleted);
        }
        cases.push({level:l.level,i,restore,initial,count:schedule.length,observed});
      }
      console.log(l.level,cases.length,b.costs.paid);
    }
    return {source:r.hash,graph:graph.proof,assessment:assessment.proof,cost:b.costs,
      proof:digest(cases),cases};
  }finally{h.close()}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const graph=read(evidence+'U154a-words.json.gz');
  const study=read(evidence+'U154b-joint.json.gz');
  const result=await verify(graph,study,sources.find(t=>t.code===graph.code));
  console.log(result.cost);
  save(process.argv[2]??evidence+'U154b-schedules.json.gz',result);
}
