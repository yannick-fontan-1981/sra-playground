import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {directory,versioned,seal,digest} from './anticipation-log.mjs';
import {initial} from './anticipation-initial.mjs';
import {second} from './projection-initial.mjs';
import {setup,contrast} from './realized-contracts.mjs';
import {situationRoom,leased} from './situation-room.mjs';

export const third=directory+'U923d-receipts.json.gz';
export const room=()=>situationRoom('receipt-seat',['service-projection']);

// Each element of a batch is a distinct reset. The restricted child
// sees its own committed plan, a single real return and current balance.
export async function play(bundle,cases,options={},size=12){
  const out=await leased(bundle,{},async reader=>{
    let queries=0;
    const trials=cases.map(({frame,history,decision})=>({
      machine:setup(frame,history),tree:decision.value?.tree,
      balance:{...decision.charge.left},history:[],revision:false}));
    for(let k=0;k<3;k++){
      const pending=[];
      for(const t of trials)if(t.tree?.emit!=null){
        const receipt=t.machine.issue(t.tree.emit);
        if(!receipt){
          t.history.push({id:t.tree.emit,reason:'unavailable-at-intervention'});
          t.tree=null;continue;
        }
        pending.push({t,receipt});
      }
      if(!pending.length)break;
      for(let offset=0;offset<pending.length;offset+=size){
        const group=pending.slice(offset,offset+size);
        const frames=group.map(({t,receipt})=>({tree:t.tree,receipt,balance:t.balance}));
        const {result}=await reader.send({frames});
        assert.equal(result.length,frames.length);queries+=group.length;
        for(const [j,{response,balance}] of result.entries()){
          const {t,receipt}=group[j];
          assert(Object.values(balance).every(n=>n>=0));
          t.history.push({id:t.tree.emit,receipt,response});
          t.balance=balance;
          const follow=t.tree.arms[response.branch]?.future;
          if(options.noReturn||response.emit==null)t.tree=null;
          else{
            assert.equal(response.emit,follow.emit);
            if(response.why==='rescue'){assert(!t.revision);t.revision=true}
            t.tree=follow;
          }
        }
      }
    }
    return {queries,trials:trials.map(t=>{
      assert(t.tree?.emit==null);
      return {receipts:t.history,balance:t.balance,actual:t.machine.outcome()};
    })};
  });
  assert.equal(out.performance.state.queries,out.result.queries);
  return {record:{manifest:bundle.manifest,...out.result},performance:out.performance};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const t0=versioned(initial),t1=versioned(second);
  assert.equal(t1.record.previous,t0.hash);
  assert.equal(t1.hash,'241cd4ac588a03e6d438f70aec438a0e29d7333317a887e1296a2a48eed01de3');
  const trials=[0,1,2,2].map((index,i)=>{
    const frame=t0.record.frames[index],forecast=t0.record.answers[index],ticket=t1.record.answers[index];
    assert.equal(digest(frame),ticket.prefix);
    return {index,frame,history:{11:{present:i!==3}},forecast:forecast.forecast,decision:ticket.decision};
  });
  const {record,performance}=await play(await room(),trials);
  const data=trials.map(({index,frame,forecast:f,history},i)=>{
    const test=contrast(frame,history,[11,95]);
    const trial=record.trials[i];
    assert(trial.actual.safe);
    const band=f.tested.find(t=>t.pair[0]===11).interaction;
    assert(test.sign>=band.min&&test.sign<=band.max);
    return {index,test,...trial};
  });
  const saved=seal(third,{previous:t1.hash,manifest:record.manifest,
    queries:record.queries,data},performance,process.argv[2]==='--write');
  assert(saved.sealedAt>t1.sealedAt);
  console.log(saved.sealedAt,saved.hash,record.manifest.seal);
  for(const d of data)console.log(d.index,d.test.rights,d.actual,
    d.receipts.map(t=>[t.id,t.response?.why]));
}
