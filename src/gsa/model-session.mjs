// The laboratory sits inside GSA. It has no handle to the dispatcher or
// the experimenter's identity. It can learn while a peer acts. A restoration
// is outside the game's input alphabet and goes through the public host.
import { observedCommandKey } from '../sic/observed-command-frontier.ts';
import { Recovery } from './recovery.mjs';
import { WorldGraph } from './world-schema.mjs';
import { ontology } from './ontology.mjs';
import { WorldLearner } from './world-learner.mjs';

export function modelSession(agent,model,options) {
  const k=model.knowledge;
  const recovery=new Recovery(k);
  const learner=new WorldLearner(k,options);
  let pending,own,receipt,count=0;
  const clear=()=>{if(pending)throw Error('Pending feedback in model session')};
  return {
    hostControls:!!options.recovery,
    boundary(){
      clear();
      agent.boundary();
      recovery.boundary();
      learner.boundary();
      receipt=undefined;
      own=false;
    },
    report:()=>({...agent.report(),modeling:learner.summary()}),
    receipt:()=>receipt,
    async decide(b){
      clear();
      receipt=undefined;
      const restoration=options.recovery&&await recovery.request(b);
      if(restoration){
        pending={restoration};
        return restoration;
      }
      if(b.o.state==='GAME_OVER')return;
      const proposed=learner.consider(b);
      const corrected=options.recovery&&recovery.alternative(b);
      let intervention=proposed;
      if(!intervention||recovery.avoid(b,intervention.command)){
        intervention=corrected?{...corrected,law:'alternative',strategy:'new-branch',cost:1}:undefined;
      }
      let vote;
      if(intervention){
        const {command:action,strategy,cost=1}=intervention;
        if(cost>b.left||!b.o.available_action_refs.includes(action.action_ref))
          throw Error('Unlicensed model proposal');
        vote={action,strategy,cost,command:observedCommandKey(action),source:b.o.observation_ref,
          prediction:true,operations:[]};
        own=true;
      }else{
        // No specialized plan may continue from a stale premise after a
        // colleague made an intervening move. Its cross-scene facts remain.
        if(own)agent.boundary();
        own=false;
        vote=await agent.decide(b);
        if(!vote)return;
      }
      const graph=own?new WorldGraph(b.o.frame_hash,++count,ontology):
        model.graph?.frame===b.o.frame_hash?model.graph:undefined;
      const teaching=learner.issue(b,vote,graph,intervention);
      pending={before:b,vote,intervention};
      return {...vote,modeling:teaching};
    },
    async feedback(next){
      if(!pending)throw Error('Missing model proposal');
      if(pending.restoration){
        const outcome=recovery.verify(next);
        learner.returned(next,outcome,pending.restoration);
        agent.boundary();
        own=false;
        pending=undefined;
        return outcome;
      }
      const {before,vote,intervention}=pending;
      const credit=next.o.levels_completed>before.o.levels_completed;
      const outcome=own?(credit?'credit':before.o.frame_hash===next.o.frame_hash?'still':'change')
        :await agent.feedback(next);
      if(!own)receipt=agent.receipt();
      const assessment=learner.observe(before,vote,next,credit,intervention);
      if(options.recovery)recovery.learn(before,vote.action,next,outcome,assessment);
      pending=undefined;
      return assessment?.matched!==undefined&&own&&!credit?
        (assessment.matched?'confirmed':'refuted'):outcome;
    },
    modelReceipt:()=>learner.receipt,
  };
}
