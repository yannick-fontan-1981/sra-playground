// Hold out all occurrences of each word before re-inducing the rule.
// Separately, submit a deliberately adverse answer once per collection.
// These are experimental interventions, not autonomous decisions.
import assert from 'node:assert/strict';
import {baseline,game,digest,save} from './harness.mjs';
import {dispatcher} from '../hid/native.mjs';
import {Knowledge} from '../../src/gsa/knowledge.mjs';
import {LabeledSequences} from '../../src/gsa/labeled-sequences.mjs';
import {classify} from '../../src/gsa/sequence-classes.mjs';
const code=process.argv[2],file=process.argv[3];
const host=dispatcher(baseline.find(t=>t.code===code).seed);
const summaries=[];
try{
  const lab=new LabeledSequences(new Knowledge());
  let ref=0,r=await host.send({type:'load',code,level:1});
  for(const limit of game.get(code).budgets){
    const events=[],probes=[];
    lab.boundary();
    const board=(r,left)=>({rows:r.frame,left,inputs:[],film:r.frames,
      o:{frame_hash:digest(r.frame),available_action_refs:r.availableActionIds.map(i=>'ACTION'+i),
        levels_completed:r.levelsCompleted,observation_ref:'item'+ ++ref}});
    let b=board(r,limit);
    const {table}=lab.enter(b);
    const keys=new Set();
    for(const {word,label} of table){
      const key=word.join();
      if(keys.has(key))continue;
      keys.add(key);
      const training=table.filter(t=>t.word.join()!==key);
      const rule=classify(training,word);
      probes.push({word,expected:label,training:training.length,predicted:rule?.best.label,
        expression:rule?.best.expression,opponent:rule?.rival?.expression});
    }
    for(let i=0;i<limit;i++){
      const chosen=lab.propose(b),m=lab.world;
      const injected=i===Math.floor(m.marks.length/3);
      if(injected){
        const [x,y]=m.buttons[1-chosen.evidence.best.label];
        chosen.command.data={x,y};
      }
      const action=chosen.command;
      const questions=lab.issue(b,{action},chosen);
      r=await host.send({type:'action',actionId:6,data:action.data});
      const next=board(r,b.left-1),won=next.o.levels_completed>b.o.levels_completed;
      const review=lab.observe(b,{action},next,won,chosen);
      events.push({injected,word:chosen.evidence.query,decision:action,questions,review,won,
        before:b.o.frame_hash,after:next.o.frame_hash});
      if(injected)assert(review.notes.some(t=>t.complement&&t.restored));
      b=next;
      if(won)break;
    }
    const correct=probes.filter(t=>t.predicted===t.expected).length;
    assert(events.at(-1).won);
    summaries.push({probes,events,correct,limit});
    console.log(summaries.length,correct,probes.length,events.length);
  }
}finally{host.close()}
if(file)save(file,{code,autonomous:false,summaries});
