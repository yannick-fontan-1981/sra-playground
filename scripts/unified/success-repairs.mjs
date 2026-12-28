// Deliver a different public command at a nominated decision, without
// giving the observer any help on later choices. Replaying a known
// prefix is charged separately. Each run ends at the first credit.
import assert from 'node:assert/strict';
import {dispatcher} from '../hid/native.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {MaskedChoice} from '../../src/gsa/factors/partial-figures.mjs';
import {bench,signature} from './interventions.mjs';
import {read,save,digest,evidence} from './harness.mjs';

const file=evidence+'U211v-';
const original=data=>data.find(t=>t.row.code==='GRIL'&&t.row.view==='native'&&!t.row.policy.includes('without'));
const point=p=>({x:p[0],y:p[1]});
const issue=c=>({action:c.d,...c.p&&{point:point(c.p)}});
export function interventions(t){
  const ids=Object.values(Object.groupBy(t.row.steps.map((_,i)=>i),j=>t.row.steps[j].level));
  return ids.map(a=>{
    const errors=[],resets=[];
    for(const j of a){
      const q=t.decisions[j].modeling.question.inference;
      if(q.phase==='identify'){
        for(const [v,k]of q.offers.entries())if(k!==q.chosen)errors.push({j,v});
        resets.push({j,reset:true});
      }
    }
    return {first:a[0],last:a.at(-1),trials:[...errors,...resets]};
  });
}
async function recover(t,b,{first,last},{j,v,reset},retain){
  const solver=new MaskedChoice({inquiryTests:true,returnTests:retain});
  let s=await b.prefix(first);
  const start=s.levelsCompleted,opening=signature(s);
  const actions=[];
  let phase,restarted,planned;
  const push=async c=>{
    const next=await b.call(issue(c));
    actions.push({step:issue(c),hash:signature(next),won:next.levelsCompleted>start});
    return next;
  };
  for(let k=first;k<first+90;k++){
    const surface=scan(s.frame);
    const tsk=solver.propose(surface,s.availableActionIds,90-k+first);
    if(!tsk)break;
    const {command,proof}=tsk;
    let c=command;
    if(k<=j)assert.deepEqual(issue(c),{action:t.row.steps[k].action,...t.row.steps[k].point&&{point:t.row.steps[k].point}});
    if(k===j){
      planned=issue(c);
      if(reset){
        const context=solver.memoryForReset();
        s=await b.call({action:'reset'});
        assert.equal(signature(s),opening);
        actions.push({step:'reset',hash:opening});
        solver.boundary();
        if(context)solver.restoreRecords(context);
        restarted=true;continue;
      }
      c={d:6,p:solver.pending.g.choices[v].p};
      assert.notDeepEqual(c,command);
    }
    const next=await push(c);
    const won=next.levelsCompleted>start;
    const outcome=solver.observe(surface,won?undefined:scan(next.frame),c,won,c===command?tsk:undefined);
    if(k===j){
      phase=outcome;restarted=signature(next)===opening;
      assert(!won);
    }
    Object.assign(actions.at(-1),{recalled:!!proof.recalled,phase:proof.phase});
    s=next;
    if(won)break;
  }
  const tail=actions.slice(j-first+1);
  return {j,v,reset,retain,planned,restarted,phase,won:s.levelsCompleted>start,
    extra:actions.length-(last-first+1),remaining:tail.length,
    questions:tail.filter(t=>t.phase==='reveal').length,recalled:tail.filter(t=>t.recalled).length,actions};
}
export async function rehearse(t,small=false){
  const r=t.row,host=dispatcher(r.seed),b=bench(host,r);
  try{
    const results=[];
    for(const entry of interventions(t)){
      const variants=small?entry.trials.slice(0,1).concat(entry.trials.filter(t=>t.j===entry.last).slice(-2)):entry.trials;
      for(const trial of variants){
        const result=await recover(t,b,entry,trial,true);
        results.push(result);
        if(trial.reset)results.push(await recover(t,b,entry,trial,false));
      }
      console.log(entry.first,results.length,results.filter(x=>x.won).length,b.costs.paid);
      if(small&&results.length)break;
    }
    return {source:r.hash,costs:b.costs,results};
  }finally{host.close()}
}
if(import.meta.main&&['--capture','--probe'].includes(process.argv[2])){
  const t=original(read(file+'paired.json.gz'));
  const small=process.argv[2]==='--probe';
  const result=await rehearse(t,small);
  if(small)console.log(result.results.map(({j,v,reset,phase,won,remaining})=>[j,v,!!reset,phase?.phase,won,remaining]));
  else save(evidence+'U211w-repairs.json.gz',result);
}

export function inspectRepairs(dataset,measurement){
  const t=original(dataset),r=t.row;
  assert.equal(digest(r.steps),r.hash);
  assert.equal(digest(t.decisions),r.audit);
  assert.equal(measurement.source,r.hash);
  const summary={early:0,late:0,filled:0,reset:0,retained:0,cold:0,saved:0,reused:0,controls:measurement.costs.paid};
  let i=0,total=0;
  for(const entry of interventions(t)){
    const {first,last}=entry;
    const opening=first?r.steps[first-1].after:r.opening;
    const size=t.decisions[last].modeling.question.inference.contract.keys.length;
    for(const trial of entry.trials){
      const check=retain=>{
        const u=measurement.results[i++];
        const {j,v,reset}=trial;
        assert.equal(u.j,j);assert.equal(u.v,v);assert.equal(u.reset,reset);
        assert.equal(u.retain,retain);assert(u.won);assert(u.actions.at(-1).won);
        assert.equal(u.extra,u.actions.length-(last-first+1));
        const fork=u.actions[j-first],tail=u.actions.slice(j-first+1);
        assert.deepEqual(u.actions.slice(0,j-first).map(t=>t.hash),r.steps.slice(first,j).map(t=>t.after));
        assert.equal(fork.hash===opening,u.restarted);
        assert(!fork.won);
        assert.equal(tail.length,u.remaining);
        assert.equal(u.questions,tail.filter(t=>t.phase==='reveal').length);
        assert.equal(u.recalled,tail.filter(t=>t.recalled).length);
        assert.equal(u.planned.action,r.steps[j].action);assert.deepEqual(u.planned.point,r.steps[j].point);
        total+=u.actions.length+first;
        return u;
      };
      const a=check(true);
      if(trial.reset){
        const b=check(false);
        assert(a.restarted&&b.restarted);assert.equal(a.actions[a.j-first].step,'reset');
        assert.equal(b.recalled,0);assert.equal(b.remaining,last-first+1);
        assert.equal(b.questions-a.questions,b.remaining-a.remaining);
        assert(a.recalled>0&&b.questions>=a.questions);
        summary.reset++;summary.cold+=b.remaining;summary.retained+=a.remaining;
        summary.reused+=a.recalled;summary.saved+=b.questions-a.questions;
      }else{
        assert.notDeepEqual(a.planned,a.actions[a.j-first].step);
        if(trial.j===last){
          assert(a.restarted&&a.phase.phase==='restore');
          assert.equal(a.questions,0);assert.equal(a.remaining,2*size-1);
          assert.equal(a.remaining,a.recalled);
          assert.equal(a.phase.review.needed,size);
          assert.equal(a.phase.review.belief.survivors,1);
          summary.late++;summary.filled+=a.remaining;
        }else{
          assert(!a.restarted&&a.phase.phase==='correct');
          assert.equal(a.phase.key,trial.v);
          assert.equal(a.extra,1);
          assert.deepEqual(a.actions[trial.j-first+1].step,a.planned);
          summary.early++;
        }
      }
    }
  }
  assert.equal(i,measurement.results.length);assert.equal(total,measurement.costs.paid);
  return {...summary,attempts:i,proof:digest(measurement)};
}
export function repairs(){
  return inspectRepairs(read(file+'paired.json.gz'),read(evidence+'U211w-repairs.json.gz'));
}
if(import.meta.main&&process.argv[2]==='--check')console.log(repairs());
