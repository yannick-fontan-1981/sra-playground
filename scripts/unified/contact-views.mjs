// The projection changes only the visible symbols and licensed
// operations. Pilot and learner never receive the view designation.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {projections} from '../hid/strategy-views.mjs';
import {read,save,sum} from './harness.mjs';
import {play,firstChange} from './continuous-play.mjs';
import {motionCohort,studies,score} from './contact-trials.mjs';
import {createContactReader} from '../../src/gsa/factors/contact-world.mjs';

export function compareVision(records,roster=motionCohort(),views=projections){
  assert.equal(records.length,views.length*roster.length);
  assert.equal(new Set(records.map(r=>r.code+'/'+r.view)).size,records.length);
  for(const r of records){
    assert(roster.includes(r.code)&&views.includes(r.view));
    for(const item of [r.before,r.after]){
      assert.equal(item.proof.count,item.count);
      assert.equal(item.proof.won,item.won);
      assert.equal(item.proof.view,r.view);
      assert.equal(item.proof.code,r.code);
    }
    assert.equal(!r.firstChange,r.before.proof.hash===r.after.proof.hash);
  }
  const total=rows=>({
    n:rows.length,first:sum(rows,r=>r.before.won),last:sum(rows,r=>r.after.won),
    gained:sum(rows,r=>Math.max(0,r.after.won-r.before.won)),
    lost:sum(rows,r=>Math.max(0,r.before.won-r.after.won)),
    original:rows.filter(r=>r.before.proof.state==='WIN').length,
    complete:rows.filter(r=>r.after.proof.state==='WIN').length,
    acquired:rows.filter(r=>r.before.proof.state!=='WIN'&&r.after.proof.state==='WIN').length,
    dropped:rows.filter(r=>r.after.proof.state!=='WIN'&&r.before.proof.state==='WIN').length,
    replayed:sum(rows,r=>r.before.count+r.after.count),
    changed:rows.filter(r=>r.firstChange).length});
  return {all:total(records),views:Object.fromEntries(views.map(v=>[v,total(records.filter(r=>r.view===v))]))};
}
function describe(row){
  const t=score([row]);
  return {proof:row.proof,count:row.steps.length,won:row.won,cost:row.cost,opening:row.opening,
    searched:t.pursued,restorations:t.returns??0,recognized:t.identified,finishedByPlan:t.settled,
    recalled:row.decisions.filter(d=>d.before.candidate.proof?.recall?.accepted).length,
    rescinded:row.decisions.filter(d=>d.replyA?.analogy?.revoked).length,
    cpuUs:t.cpuUs,stopped:row.stopped};
}
export async function review(views,control,active,roster=motionCohort()){
  assert(new Set(views).size===views.length&&views.every(t=>projections.includes(t)));
  const admitted=motionCohort();
  assert(roster.length&&roster.every(k=>admitted.includes(k)));
  const records=[];
  for(const view of views){
    for(const code of roster){
      const run=settings=>play(code,{view,factory:()=>createContactReader(settings)});
      const a=await run(control),b=await run(active),d=firstChange(a,b);
      records.push({code,view,before:describe(a),after:describe(b),
        ...d&&{firstChange:{at:d.at,prior:d.prior,old:d.old,issued:d.issued}}});
    }
    const t=compareVision(records.filter(t=>t.view===view),roster,[view]).all;
    console.log(view,t.n,t.first,t.last,t.gained,t.lost,t.complete,t.replayed);
  }
  return records;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const [target,key,...settings]=process.argv.slice(2);
  const inherited=key==='precedent'||key==='merge';
  const {exclusive,open}=inherited?
    {exclusive:studies.precedent.fresh,open:studies.precedent.mechanism}:studies.coexistence;
  if(key==='join'||key==='merge'){
    const records=settings.flatMap(k=>read(k));
    const result=compareVision(records);
    save(target,{scope:'Transformed development members with known outcomes, new episodes. Not unseen games.',
      records,control:exclusive,active:open,result});
    console.log(result.all);
  }else{
    assert(key==='test'||key==='precedent');
    const records=await review(settings,exclusive,open);
    save(target,records);
  }
}
