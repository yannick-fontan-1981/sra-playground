import assert from 'node:assert/strict';
import {experimenter,testWord} from './register-lab.mjs';
import {pairedBranches,replayGroup} from './branch-tests.mjs';
import {synthesize} from '../../src/gsa/factors/programs.mjs';
import {plannedWord} from '../../src/gsa/factors/register-contrasts.mjs';
const tag='U214g';
if(import.meta.main&&process.argv[2]==='--replay'){
  await replayGroup(tag,'factoredpushsupports','STCK',experimenter(async ctx=>{
    const {q,before,f}=ctx;
    if(!q.landings?.length)return;
    const off=synthesize(f,q.capacity+f.records[0].length+1,{limit:0});
    const on=synthesize(f,q.capacity+f.records[0].length+1,{limit:0,backwardPush:true});
    assert(!off.best&&on.best);assert.equal(on.examined,0);assert.deepEqual(on.best.supports,q.supports);
    const trials=[];
    for(const t of q.landings){
      const hook={after:({after})=>({position:after.p[t.first.i],resistance:after.h[t.first.i]})};
      for(const plan of [t.prefix,t.repeated,plannedWord(f,before,q.supports.word,1)])
        trials.push(await testWord(ctx,plan,hook));
    }
    return {trials,noEnumeration:on.best};
  }));
}

export function landingEvidence(){
  const {views,ref,paid}=pairedBranches(tag);
  const scores=views.map(({view,active,finished,decisions})=>{
    const rows=[];
    for(const d of decisions){
      const q=d.modeling.question.inference;
      if(!q.landings?.length)continue;
      const {word,contacts,states,edges}=q.supports;
      const times=d.modelReceipt.inference.runs;
      assert.deepEqual(word,q.programs[0].word);assert(q.terminal);
      for(const pair of q.landings){
        const {first,end}=pair;
        assert.equal(word[first.index],word[end.index]);assert.equal(first.landing,end.p);
        assert(first.support!==end.support);assert(!pair.without.path[0].includes('credit'));
        assert(contacts.every(t=>t.left===word.length-t.index-1));
        const hits=times.flatMap(t=>t.hits);
        assert.equal(hits.length,word.length);
        rows.push({states,edges,hits,contacts:contacts.length,credit:d.modelReceipt.inference.ok});
      }
    }
    return {view,active,finished,rows};
  });
  const variants=[];
  for(const {i,trials,noEnumeration}of paid.cases){
    const q=ref.decisions[i].modeling.question.inference;
    assert.deepEqual(noEnumeration.supports,q.supports);
    assert.equal(trials.length,3*q.landings.length);
    for(const [k,pair]of q.landings.entries()){
      const [partial,repeat,complete]=trials.slice(k*3,k*3+3).map(t=>t.history.at(-1));
      assert.equal(complete.after,ref.row.steps[i].after);
      assert.equal(complete.film,ref.row.steps[i].film);assert(complete.credited);
      for(const t of [partial,repeat]){
        assert(!t.credited&&t.effect.resistance>0);
        assert.equal(t.effect.position,pair.first.landing);
      }
      variants.push({i,landing:partial.effect.position,stock:partial.effect.resistance,
        unchanged:repeat.effect.resistance===partial.effect.resistance,full:complete.credited});
    }
  }
  return {views:scores,costs:paid.costs,variants};
}
