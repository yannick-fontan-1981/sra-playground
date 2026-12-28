import assert from 'node:assert/strict';
import {replayGroup,pairedBranches} from './branch-tests.mjs';
import {geometry} from './success-orders.mjs';
import {boardHypotheses,occupancy} from '../../src/gsa/factors/phase-board.mjs';
import {selectionView} from '../../src/gsa/factors/contact-study.mjs';
import {compareReplacements} from '../../src/gsa/factors/selection.mjs';

const tag='U213t';
const plan=t=>t.modeling.question.inference.replacement;
if(import.meta.main&&process.argv[2]==='--replay'){
  let field;
  await replayGroup(tag,'factoredrefocus','DAME',async({opening,issue,state,branch})=>{
    const view=geometry(issue,state);
    if(opening)field=boardHypotheses(view.scene(state),{contracts:true})[0];
    const test=issue.inference.replacement;
    if(!test)return;
    const observe=s=>selectionView(field,occupancy(view.scene(s),field));
    assert.deepEqual(observe(state),test.before);
    const trials=[];
    for(const {method,actions}of test.tests){
      const commands=actions.map(t=>t.undo?{action:'undo'}:view.act({d:6,p:t.select}));
      const r=await branch(commands,s=>observe(s),(t,k)=>k===1&&t?.core!==test.before.core);
      trials.push({method,...r});
      if(method==='undo'&&actions.length===1){
        const again=await branch([...commands,view.act({d:6,p:test.control})],s=>observe(s));
        trials.push({method:'repeat',...again});
      }
    }
    return {trials};
  });
}
export function focusEvidence(){
  const {views,paid,ref}=pairedBranches(tag);
  const active=views.map(t=>{
    const plans=t.decisions.map(plan).filter(Boolean);
    const confirmed=t.decisions.filter(d=>d.modelReceipt.inference?.replacement?.status==='confirmed');
    return {active:t.active,finished:t.finished,view:t.view,count:plans.length,
      confirmed:confirmed.length,unsafe:plans.filter(p=>p.tests.at(-1).unsafe).length};
  });
  assert.equal(ref.decisions.filter(plan).length,paid.cases.length);
  const receipts=paid.cases.map(({i,trials})=>{
    const test=plan(ref.decisions[i]);
    assert.deepEqual(trials.slice(0,3).map(t=>t.method),test.tests.map(t=>t.method));
    if(test.tests[2].actions.length===1){
      assert.equal(trials[3].method,'repeat');
      assert.equal(trials[2].history[0].after,trials[3].history[0].after);
      assert.equal(trials[3].history[1].effect.marks.length,0);
    }
    const obs=Object.fromEntries(trials.map(t=>[t.method,t.history.map(k=>k.effect)]));
    const result=compareReplacements(test,obs);
    const same=trials[0].history[0].after===trials[1].history.at(-1).after;
    return {i,unsafe:test.tests[2].unsafe,same,stop:trials.length>3,...result};
  });
  return {views:active,costs:paid.costs,total:receipts.length,
    preferred:receipts.filter(t=>t.preferred==='direct').length,
    same:receipts.filter(t=>t.same).length,confirmed:receipts.filter(t=>t.results.every(x=>x.status==='confirmed')).length,
    stops:receipts.filter(t=>t.stop).length,
    hazards:receipts.filter(t=>t.unsafe&&t.results[2].status==='interaction').length,
    counts:['direct','release','undo'].map((m,i)=>Object.fromEntries(Object.entries(
      Object.groupBy(receipts,t=>t.results[i].status)).map(([k,v])=>[k,v.length])))};
}
