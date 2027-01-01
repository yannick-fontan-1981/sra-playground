// Runs in its own process. Only a versioned operational memory, the
// declared policy, a current public view and measured returns enter.
// There is no simulator, generator, family, order, grading or seed input.
import {compile} from '../../src/gsa/knowledge/common/temporal-induction.mjs';
import {undertake} from '../../src/gsa/knowledge/common/service-network.mjs';
import {open} from './continuity-seals.mjs';

function only(x,names){
  if(!x||typeof x!=='object'||Object.keys(x).some(k=>!names.includes(k)))
    throw Error('Unexpected field in the experiment');
}
function inspect(view){
  only(view,['count','initial','target','horizon','reset','signals','moves']);
  for(const signal of view.signals){
    only(signal,['pin','contacts','pattern']);
    for(const witness of signal.contacts)only(witness,['item','identity']);
  }
  for(const move of view.moves){
    only(move,['on','off','add','remove','read']);
    if(move.read)only(move.read,['pin','pattern']);
  }
}
let store,options,agent,began,initialCpu;
process.on('message',message=>{
  const start=performance.now();
  const send=x=>process.send({...x,ms:performance.now()-start});
  if(!store){
    only(message,['snapshot','options']);
    const cpu=process.cpuUsage();
    const memo=open(message.snapshot);
    only(memo,['revision','entries','effort']);
    options=message.options;
    only(options,['challenge','withdraw','representation','direct','flat','fixed','noRestart',
      'cap','abstain','unbind','unlinked','rethink','shadow','recourse','preview','economy','continueProof']);
    store=compile(memo,options);
    const cost=process.cpuUsage(cpu);
    initialCpu=process.cpuUsage();
    began=performance.now();
    return send({loaded:message.snapshot.sha256,cpu:cost});
  }
  if(!agent&&message.end===true){
    only(message,['end']);
    process.send({cpu:process.cpuUsage(initialCpu),memory:process.memoryUsage().heapUsed,
      peak:process.resourceUsage().maxRSS,wall:performance.now()-began},()=>process.disconnect());
    return;
  }
  if(!agent){
    only(message,['view']);
    inspect(message.view);
    agent=undertake(message.view,store,options);
  }else{
    only(message,['feedback']);
    only(message.feedback,['active','status']);
    agent.feedback(message.feedback);
  }
  const op=agent.next();
  const ms=performance.now()-start;
  if(op!==undefined)return process.send({op,ms});
  const report=agent.report();
  agent=undefined;
  process.send({report,ms,receiptMs:performance.now()-start-ms});
});
