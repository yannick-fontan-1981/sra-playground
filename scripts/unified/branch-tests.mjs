// Training experiments in a winning public trace. Every intermediate
// rollback is checked against its own prefix before another branch.
import assert from 'node:assert/strict';
import {join} from 'node:path';
import {read,save,evidence,digest} from './harness.mjs';
import {inspect} from './panel.mjs';
import {dispatcher} from '../hid/native.mjs';
import {bench,signature} from './interventions.mjs';

export function laboratory(b,row,i,base){
  const level=row.steps[i].level,opening=i===0||level!==row.steps[i-1].level;
  assert.equal(signature(base),b.expected(i));
  return async function branch(commands,read,stop=()=>false){
    let state=base,credited=false;
    const history=[],rollbacks=[];
    for(const cmd of commands){
      if(cmd.action==='undo'&&!state.canUndo)break;
      const before=signature(state);
      state=await b.call(cmd);
      credited=state.levelsCompleted>=level;
      const effect=read(state,credited,history.length);
      history.push({cmd,before,after:signature(state),film:digest(state.frames),credited,effect});
      if(credited||stop(effect,history.length,state))break;
    }
    // Do not conflate rollback of an earlier public action with
    // rollback of the branch's own actions.
    let depth=history.length;
    while(depth>0&&!credited){
      const last=history[depth-1];
      if(last.cmd.action==='undo'){
        if(i&&depth===1&&signature(state)===b.expected(i-1)){
          state=await b.advance(i-1);b.costs.repeated++;rollbacks.push('redo');depth=0;
        }
        break;
      }
      if(depth===1)break;
      if(!state.canUndo)break;
      b.costs.attempted++;
      state=await b.call({action:'undo'});
      if(signature(state)!==last.before)break;
      b.costs.undo++;rollbacks.push('undo');
      depth--;
    }
    if(depth){
      const back=await b.restore(i,state,credited||depth!==1||history[0].cmd.action==='undo',opening);
      state=back.state;rollbacks.push(back.restoration);
    }
    assert.equal(signature(state),b.expected(i));
    return {history,rollbacks,restored:signature(state)};
  };
}
export async function runPath(row,decisions,attempt){
  const h=dispatcher(row.seed),b=bench(h,row),cases=[];
  try{
    let state=await b.prefix(0);
    for(const [i,d]of decisions.entries()){
      const issue=d.modeling?.question,step=row.steps[i];
      const opening=!i||row.steps[i-1].level!==step.level;
      const result=await attempt({i,issue,d,step,state,opening,row,branch:laboratory(b,row,i,state)});
      if(result)cases.push({i,base:b.expected(i),...result});
      state=await b.advance(i);
    }
    assert.equal(state.state,'WIN');
    return {audit:row.audit,costs:b.costs,cases};
  }finally{h.close()}
}
export async function replayGroup(tag,policy,code,attempt){
  const dir=join(process.argv[3],'native','counted-'+policy);
  const packet=read(join(dir,code+'.json.gz'));
  const row=inspect(packet,read(join(dir,'panel.json.gz')).manifest);
  const result=await runPath(row,packet.receipt.unified.decisions,attempt);
  console.log(code,result.costs,result.cases.length);
  save(evidence+tag+'-repairs.json.gz',result);
}
export function pairedBranches(tag){
  const paired=read(evidence+tag+'-paired.json.gz'),r=read(evidence+tag+'-paired.json');
  const paid=read(evidence+tag+'-repairs.json.gz');
  assert.equal(digest(paired),r.chain);
  const views=paired.map(t=>{
    assert.equal(t.row.audit,digest(t.decisions));assert.equal(t.row.hash,t.proof.hash);
    return {...t,view:t.row.view,active:t.row.policy===r.policies[1],finished:t.row.won===t.row.levels};
  });
  const ref=views.find(t=>t.view==='native'&&t.row.audit===paid.audit&&t.active);
  assert(ref);
  const ids=new Set();
  for(const {i,base,trials=[]}of paid.cases){
    assert.equal(base,i?ref.row.steps[i-1].after:ref.row.opening);
    assert(!ids.has(i));ids.add(i);
    for(const {restored,history}of trials){
      let point=base;
      for(const step of history){
        assert.equal(step.before,point);point=step.after;
      }
      assert.equal(restored,base);
    }
  }
  return {ref,views,paid};
}
