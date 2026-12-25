// Evaluation apparatus only. The worker never gets an expected command,
// a sample ID, a game list, a schedule or a game engine. Replacing these
// priors must not undo what the agent experienced before the boundary.
import {parentPort} from 'node:worker_threads';
import {registerHooks} from 'node:module';

const modules=new Set();
registerHooks({load(url,context,next){
  if(url.startsWith('node:'))return next(url,context);
  const name=url.split('/src/').at(-1);
  if(!/^(?:gsa\/factors\/[a-z-]+\.mjs|gsa\/(?:knowledge|revisable-world|observable-properties|learn-motion|world-schema|ontology|skill-planning|protected-intervals|quantized-reserve)\.mjs|gsa\/world-ontology\.json|logos-engine\/(?:v6-native-observer|canonical|bounded-weak-cache|sharded-weak-set)\.ts)$/.test(name))
    throw Error('Unexpected dependency '+url);
  modules.add(name);
  return next(url,context);
}});
const {agent,configuration}=await import('../../src/gsa/factors/agent.mjs');
const {checkPrior}=await import('../../src/gsa/factors/induction.mjs');
const {checkSites}=await import('../../src/gsa/factors/site-roles.mjs');

let learner;
parentPort.on('message',({op,input})=>{
  switch(op){
    case 'start':
      learner=agent(configuration('factoredtransaction'),input);
      parentPort.postMessage([...modules].sort());
      break;
    case 'boundary':
      if(learner.pending)throw Error('Missing feedback');
      learner.boundary();
      learner.models=checkPrior(input.roles);
      learner.space.prior=checkSites(input.sites);
      parentPort.postMessage(learner.report());
      break;
    case 'decision':{
      const choice=learner.decide(input);
      parentPort.postMessage(choice&&{action:choice.action,host:choice.host});
      break;
    }
    case 'response':parentPort.postMessage(learner.feedback(input));break;
    default:throw Error('Unexpected trial message');
  }
});
