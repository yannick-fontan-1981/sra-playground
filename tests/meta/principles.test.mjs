import test from 'node:test';
import assert from 'node:assert/strict';
import {PrincipleLab,transversal,vocabulary} from '../../src/gsa/principle-lab.mjs';
import {PrincipleMemory,PrincipleEpisode} from '../../src/gsa/principle-episode.mjs';
import {board} from '../../scripts/meta/method-trials.mjs';
import {fixture,commands} from '../../scripts/meta/native-judge.mjs';
import M33 from '../../docs/meta/M33.json' with {type:'json'};

const features=overrides=>({...Object.fromEntries(vocabulary.map(k=>[k,false])),...overrides});
function record(lab,k,facts,outcome){
  const ticket=lab.decide(k,features(facts));
  const repair=outcome==='retained'?[...transversal]:[];
  const refs=[k+1,k+2,k+3].slice(0,repair.length?3:outcome==='verified'?2:1);
  return lab.observe(ticket,{outcome,refs,repair});
}

test('the learner invents a conjunction when each literal alone has a counterexample',()=>{
  const l=new PrincipleLab();
  record(l,'a',{complete:true},'restore');
  record(l,'b',{multiple:true},'restore');
  const incident=record(l,'c',{complete:true,multiple:true},'retained');
  assert.equal(incident.change,'propose');
  assert.equal(incident.candidates.length,55);
  assert.deepEqual(l.state().rule.when,[['complete',true],['multiple',true]]);
  assert(incident.candidates.filter(r=>r.when.length===1).every(r=>r.reason==='counterexample'));
  assert.equal(record(l,'c',{complete:true,multiple:true},'retained').stored,false);
  assert.equal(l.state().phase,'shadow');
  assert.equal(record(l,'d',{complete:true,multiple:true},'retained').change,'authorize-trial');
  assert.equal(record(l,'e',{complete:true,multiple:true},'verified').change,'adopt');
  assert.equal(record(l,'f',{complete:true,multiple:true},'failed').change,'rollback');
  const copy=new PrincipleLab(JSON.parse(JSON.stringify(l.checkpoint())));
  assert.deepEqual(copy.state(),l.state());
  assert.equal(copy.state().phase,'reference');
  assert.equal(copy.state().withdrawn,1);
});

test('a contrary prospective observation vetoes the edit before it governs any command',()=>{
  const l=new PrincipleLab();
  record(l,'a',{},'restore');
  record(l,'b',{},'restore');
  record(l,'c',{bilateral:true},'retained');
  assert.equal(l.decide('d',features({bilateral:true})).experiment,false);
  assert.equal(record(l,'d',{bilateral:true},'restore').change,'rollback');
  assert.equal(l.state().phase,'reference');
  assert.throws(()=>new PrincipleLab({version:1,events:[{...l.checkpoint().events[0],outcome:'verified'}]}));
});

async function proposed(){
  const memory=new PrincipleMemory(M33.final);
  const episode=new PrincipleEpisode(memory);
  const g=(await fixture('SS13',0))();
  const b=board(g.frame,null,0);
  const o=episode.suggest(b,commands,commands[1]);
  const response=g.send(2),n=board(response.frame,response.frames,1);
  episode.review(b,o.command,n,false);
  return {episode,memory,n};
}

test('credit, overrides and insufficient budget cannot promote or refute an experiment',async()=>{
  for(const condition of ['credit','override','budget']){
    const {episode,memory,n}=await proposed();
    const before=memory.lab.checkpoint();
    const o=episode.suggest({...n,left:condition==='budget'?1:3},commands,commands[1]);
    if(condition==='budget')assert.equal(o.command,'ACTION1');
    else{
      assert.equal(o.stage,'local-contrast');
      const r=episode.review(n,condition==='override'?'ACTION1':o.command,n,condition==='credit');
      assert.equal(r.status,'interrupted');
    }
    assert.deepEqual(memory.lab.checkpoint(),before);
  }
});

test('an injected null response rolls back the rule, leaving the method memory intact',async()=>{
  const {episode,memory,n}=await proposed();
  const before=memory.checkpoint().methods;
  const o=episode.suggest(n,commands,commands[1]);
  const r=episode.review(n,o.command,n,false);
  assert.equal(r.principleReview.review.change,'rollback');
  assert.deepEqual(memory.checkpoint().methods,before);
  assert.equal(new PrincipleMemory(memory.checkpoint()).lab.state().phase,'reference');
});

test('repeat evidence cannot promote, but contrary feedback on a known scene must still retract',()=>{
  const lab=new PrincipleLab(M33.final.principles);
  const e=lab.checkpoint().events.find(e=>e.outcome==='verified');
  const ticket=lab.decide(e.source,e.facts);
  assert.equal(ticket.repeat,true);
  assert.equal(lab.observe(ticket,e).stored,false);
  const change=lab.observe(ticket,{outcome:'failed',refs:[e.source]});
  assert.equal(change.change,'rollback');
  assert.equal(new PrincipleLab(lab.checkpoint()).state().phase,'reference');
});

test('new evidence can replace the failed premise without editing the interpreter',()=>{
  const lab=new PrincipleLab();
  record(lab,'a',{},'restore');
  record(lab,'b',{},'restore');
  const both={centreUnique:true,previousMiss:true};
  record(lab,'c',both,'retained');
  record(lab,'d',both,'retained');
  record(lab,'e',both,'verified');
  assert.deepEqual(lab.state().rule.when,[['centreUnique',true]]);
  record(lab,'f',{centreUnique:true},'failed');
  record(lab,'g',{centreUnique:true},'restore');
  assert.equal(lab.state().phase,'shadow');
  assert.deepEqual(lab.state().rule.when,[['previousMiss',true]]);
  record(lab,'h',both,'retained');
  record(lab,'i',both,'verified');
  assert.equal(lab.state().phase,'adopted');
  assert.equal(lab.decide('j',features({centreUnique:true})).experiment,false);
  assert.equal(lab.decide('k',features({previousMiss:true})).experiment,true);
});
