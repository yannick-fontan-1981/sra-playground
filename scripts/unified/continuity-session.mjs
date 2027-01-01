// Examiner side of the experiment. The worker never receives an episode
// address or a list of tasks. A new worker is required after a revision.
import {fork} from 'node:child_process';
import assert from 'node:assert/strict';
import {chamber} from './continuity-chamber.mjs';
import {checksum} from './continuity-seals.mjs';

export function replay({view,law},trial){
  const game=chamber(view,law);
  const sequence=trial.actions.map(x=>game.apply(x));
  assert.equal(checksum(sequence),trial.returns);
  const {visits,remaining,done}=game.audit();
  const {report}=trial;
  assert.equal(done,report.stop==='credit');
  assert.equal(remaining,report.left);
  assert.equal(visits.length,report.receipts.length);
  for(const [j,v]of visits.entries()){
    const row=report.receipts[j],proposal=report.proposals[j];
    assert.equal(row.cost,v.at-(visits[j-1]?.at??0));
    assert.equal(v.test,row.success);
    assert.equal(proposal.forecast.predicted,row.predicted);
    const p=v.predicates;
    assert.deepEqual(row.features,{available:p.now,continuous:p.every,linked:p.touch,
      constant:p.one,returns:p.back,fresh:p.new,shared:p.double});
  }
  return done;
}

export async function session(problems,snapshot,options={}){
  const start=performance.now();
  const worker=fork(new URL('./continuity-actor.mjs',import.meta.url),[],{
    execArgv:[],windowsHide:true,stdio:['ignore','ignore','inherit','ipc']
  });
  let waiting;
  const closed=new Promise(resolve=>worker.once('exit',code=>{
    waiting?.reject(Error('Worker stopped while measuring, status '+code));
    resolve(code);
  }));
  worker.on('error',error=>waiting?.reject(error));
  worker.on('message',value=>{
    const recipient=waiting;
    waiting=undefined;
    recipient.resolve(value);
  });
  function exchange(payload){
    if(waiting||!worker.connected)throw Error('Unpaired experiment');
    return new Promise((resolve,reject)=>{
      waiting={resolve,reject};
      worker.send(payload);
    });
  }
  try{
    const load=await exchange({snapshot,options});
    assert.equal(load.loaded,snapshot.sha256);
    const ready=performance.now()-start,episodes=[];
    let replayMs=0;
    for(const problem of problems){
      const {view,law}=problem;
      const examiner=chamber(view,law);
      const actions=[],returns=[],cycle=[];
      let response=await exchange({view});
      while('op' in response){
        cycle.push(response.ms);
        actions.push(response.op);
        const feedback=examiner.apply(response.op);
        returns.push(feedback);
        response=await exchange({feedback});
      }
      cycle.push(response.ms);
      const trial={opening:checksum(view),actions,returns:checksum(returns),
        report:response.report,cycle,receiptMs:response.receiptMs};
      const stamp=performance.now();
      replay(problem,trial);
      replayMs+=performance.now()-stamp;
      episodes.push(trial);
    }
    const usage=await exchange({end:true});
    assert.equal(await closed,0);
    return {load,options,ready,usage,episodes,replayMs,totalMs:performance.now()-start};
  }finally{
    if(worker.connected&&worker.exitCode===null)worker.kill();
    await closed;
  }
}
