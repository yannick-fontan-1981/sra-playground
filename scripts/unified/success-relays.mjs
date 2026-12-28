import assert from 'node:assert/strict';
import {pairedBranches,replayGroup} from './branch-tests.mjs';
import {geometry} from './success-orders.mjs';
import {boardHypotheses,occupancy} from '../../src/gsa/factors/phase-board.mjs';
import {relayProblem} from '../../src/gsa/factors/relay-claims.mjs';
import {sign} from '../../src/gsa/factors/line-contact.mjs';
import {encoded} from '../../src/gsa/factors/collections.mjs';

const tag='U213u';
function probes(proof){
  const paths=new Map();
  function store(steps,win,origin){
    const k=encoded(steps);
    if(!paths.has(k))paths.set(k,{steps,win,origin:[origin]});
    else paths.get(k).origin.push(origin);
  }
  for(const [i,c]of proof.competitions.entries())
    store([...c.first,...c.forced??[]],c.forced!=null,'compete'+i);
  for(const [i,t]of proof.tests.entries())if(t.witness)store(t.witness,true,'exclude'+i);
  return [...paths.values()];
}
if(import.meta.main&&process.argv[2]==='--replay'){
  await replayGroup(tag,'factoredsurvivors','DAME',async({opening,issue,state,branch})=>{
    if(!opening)return;
    const view=geometry(issue,state),proof=issue.inference.allocations;
    const field=boardHypotheses(view.scene(state),{contracts:true})[0],problem=relayProblem(field);
    const trials=[];
    for(const probe of probes(proof)){
      let q=problem.initial;
      const commands=probe.steps.map(k=>view.act({d:6,p:field.cells.get(k).p}));
      const r=await branch(commands,(s,credit,i)=>{
        const matches=Array.from(problem.successors(q)).filter(t=>t.command===probe.steps[i]);
        assert.equal(matches.length,1);
        const edge=matches[0];q=edge.state;
        if(credit)return {accept:problem.accept(q),credit};
        const seen=occupancy(view.scene(s),field);
        const invitations=Array.from(problem.successors(q)).filter(e=>e.move).map(e=>e.command).sort();
        return {accept:problem.accept(q),credit,population:!!seen&&sign(seen.bodies)===sign(q.bodies),
          invitations:!!seen&&encoded([...seen.available].sort())===encoded(invitations)};
      });
      trials.push({...probe,...r});
    }
    return {trials};
  });
}
const info=d=>d.modeling.question.inference;
export function allocationsEvidence(){
  const {views,paid,ref}=pairedBranches(tag);
  const summary=views.map(t=>{
    const items=t.decisions.map(info),a=items.flatMap(q=>q.allocations??[]),claims=a.flatMap(g=>g.tests);
    return {active:t.active,view:t.view,finished:t.finished,actions:items.length,
      verified:items.filter(q=>q.backward===q.remaining).length,
      nodes:items.reduce((n,q)=>n+q.nodes,0),price:a.reduce((n,g)=>n+g.states,0),
      edges:a.reduce((n,g)=>n+g.transitions,0),withdrawals:claims.reduce((n,t)=>n+t.expanded,0),
      required:claims.filter(c=>c.status==='required in model').length,
      alternate:claims.filter(c=>c.status==='avoidable').length,
      flexible:a.filter(q=>q.survivors.needed.length===0&&q.categories.needed.length).length,
      necessary:a.filter(q=>q.survivors.needed.length).length};
  });
  assert.equal(ref.decisions.filter(d=>info(d).allocations).length,paid.cases.length);
  let branches=0,winners=0,cut=0,matched=0,atRisk=0,exclusions=0;
  for(const {i,trials}of paid.cases){
    const proof=info(ref.decisions[i]).allocations;
    assert.deepEqual(trials.map(({steps,win,origin})=>({steps,win,origin})),probes(proof));
    for(const {steps,win,origin,history}of trials){
      branches++;assert.equal(steps.length,history.length);
      assert.equal(win,history.at(-1).credited);
      if(win)winners++;else cut++;
      exclusions+=origin.filter(t=>t.startsWith('exclude')).length;
      for(const {effect:q}of history){
        if(q.credit)assert(q.accept);
        else{
          assert(!q.accept&&q.population&&q.invitations);matched++;
        }
      }
    }
    const accepted=proof.competitions.filter(c=>c.forced);
    atRisk+=proof.competitions.filter(c=>!c.forced&&accepted.some(t=>t.actor!==c.actor&&t.target===c.target)).length;
  }
  return {views:summary,costs:paid.costs,branches,winners,cut,matched,atRisk,exclusions};
}
