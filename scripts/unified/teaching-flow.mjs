// Independent common simulation of a recorded decision and all measured
// alternatives. A public final pose can disprove a path but cannot prove
// a contact between consecutive frames. Keep the original film verdict.
import assert from 'node:assert/strict';
import {digest} from './harness.mjs';
import {signed,checkSigned} from './teaching-claims.mjs';
import {scan} from '../../src/gsa/factors/scene.mjs';
import {FieldStudy,predictedSurface} from '../../src/gsa/factors/field-study.mjs';
import {digitize} from '../../src/gsa/factors/cell-field.mjs';
import {projectMotion,placed,complete} from '../../src/gsa/factors/motion-field.mjs';

const settled=(g,s)=>s.objects.flatMap((o,i)=>placed(g,o)?[i]:[]);
function picture(g,s){
  return complete(g,s)?'complete':digest(predictedSurface(g,s));
}
function observed(g,t){
  if(t.credit)return 'complete';
  const actual=t.frame&&digitize(t.frame,g);
  return actual?digest(actual.values):undefined;
}
function pathPicture(g,q,d){
  const motion=[];
  const z=projectMotion(g,q.state,d,q.law,motion);
  if(!z){
    assert(d>=1&&d<=4&&g.start.hazards.length);
    // Explicit retrospective test of the reset hypothesis. The autonomous
    // planner only excludes this alternative. It does not assume recovery.
    return {d,unsafe:true,surface:digest(g.values)};
  }
  let before=q.state.objects;
  const crossings=[],edits=[];
  for(const [step,row] of motion.entries()){
    for(const [j,o] of row.entries()){
      const p=before[j];
      const distance=Math.abs(o.i%g.w-p.i%g.w)+Math.abs((o.i/g.w|0)-(p.i/g.w|0));
      if(distance>1)crossings.push([step,j,p.i,o.i]);
      if(o.type!==p.type)edits.push([step,j,p.type,o.type]);
    }
    before=row;
  }
  return {d,motion,edits,crossings,retained:z.held,force:z.force,placed:settled(g,z),
    stopped:z.objects,hazards:z.hazards,surface:picture(g,z),credit:complete(g,z)};
}
export function flow(){
  const study=new FieldStudy({intervals:true});
  let scene,plan;
  return {
    propose({before,local,law}){
      if(!local.length)study.boundary();
      scene=scan(before.frame);
      plan=study.propose(scene,before.menu,100);
      assert(plan);
      const {g,focus:p}=study,d=before.command[0];
      const trial=pathPicture(g,p,d);
      assert(!trial.unsafe);
      const trajectory=p.path.map(t=>t.command);
      const choices=before.alternatives.map(t=>pathPicture(g,p,t.command[0]));
      const potential=before.menu.filter(v=>v>=1&&v<=5).map(action=>{
        const rivals=study.programs.map(r=>{
          const future=projectMotion(g,r.state,action,r.law);
          return future?picture(g,future):'unsafe';
        });
        return {action,alternatives:new Set(rivals).size,unsafe:rivals.filter(t=>t==='unsafe').length};
      });
      const proposals=[...signed(before,law),{id:'credit',expected:trial.credit},
        ...trial.credit?[]:[{id:'surface',expected:trial.surface}],...choices.map((t,i)=>({id:'control/'+i,expected:t.surface}))];
      return {facts:{...plan.proof,placed:settled(g,p.state),objects:p.state.objects,
        hazards:p.state.hazards,held:p.state.held,force:p.state.force},potential,trajectory,trial,choices,proposals};
    },
    observe({before,initial,after,predictions}){
      const g=study.g;
      const next=after.frame&&scan(after.frame);
      const reduction=study.observe(scene,next,{d:before.command[0]},after.credit,plan);
      const returns=[...checkSigned(predictions,after),{id:'credit',actual:after.credit},
        ...initial.trial.credit?[]:[{id:'surface',actual:observed(g,after)}],...after.alternatives.map((t,i)=>
          ({id:'control/'+i,actual:observed(g,t)}))];
      return {returns,reduction};
    }
  };
}
