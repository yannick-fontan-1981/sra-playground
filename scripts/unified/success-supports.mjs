import assert from 'node:assert/strict';
import {pairedBranches,replayGroup} from './branch-tests.mjs';
import {geometry} from './success-orders.mjs';
import {crossingSeeds,rootOrders} from '../../src/gsa/factors/lattice-faces.mjs';
import {build,predict,matches} from '../../src/gsa/factors/lattice-study.mjs';

const tag='U213y';
const info=d=>d.modeling.question.inference;
if(import.meta.main&&process.argv[2]==='--replay'){
  let active;
  await replayGroup(tag,'factoredscaffold','ISOS',async({opening,issue,state,branch})=>{
    if(!opening)return;
    const view=geometry(issue,state),model=issue.inference.scaffold;
    const {input,path}=build(view.scene(state),256,{faceTests:true,scaffolds:true});
    const pose=t=>view.act({d:6,p:t.p.map(x=>x*input.model.zoom+Math.floor(input.model.zoom/2))});
    const trials=[],directions=rootOrders(input);
    if(!active){
      active=directions.slice();
      for(const steps of crossingSeeds(input)){
        const calibration=active.length>1;
        const result=await branch(steps.map(pose),(s,credit,j)=>{
          const scene=view.scene(s);
          if(j<2)return {seed:matches(scene,input,predict(input,steps.slice(0,j+1)))};
          return {fit:directions.filter(k=>matches(scene,input,predict(input,steps,k)))};
        });
        const fit=result.history.at(-1).effect.fit;
        active=active.filter(k=>fit.includes(k));
        trials.push({calibration,roots:true,...result});
      }
    }
    async function probe(order,reason){
      const steps=order.map(t=>path[t.item]);
      const goals=steps.map((_,i)=>predict(input,steps.slice(0,i+1)));
      const omission=model.effects[reason.omit];
      const rebound=active.map(k=>{
        const placements=[];
        const law=omission?.laws.find(t=>t.order===k);
        const forecasts=omission?.steps.map(step=>{
          const t=law?.deviations.find(t=>t.j===step.j)??step;
          if(t.actual)placements.push(t.actual);
          return predict(input,placements,k);
        });
        return forecasts;
      });
      const local=[];
      const depth=omission?.steps.map(t=>{
        if(t.actual)local.push(t.actual);
        return predict(input,local);
      });
      const simulation=await branch(order.map(pose),(s,credit,j)=>{
        const hit=scene=>matches(view.scene(scene),input,goals[j]);
        const localFit=depth&&matches(view.scene(s),input,depth[j]);
        const remeasured=omission&&active.length>0&&rebound.every(a=>matches(view.scene(s),input,a[j]));
        return {localFit,remeasured,projected:credit?s.frames.some(frame=>hit({frame})):hit(s),item:order[j].item};
      });
      trials.push({...reason,order:order.map(t=>t.item),...simulation});
    }
    for(const {item}of model.omissions){
      const text=path.map((step,item)=>({item,p:step.p})).filter(t=>t.item!==item);
      await probe(text,{omit:item});
    }
    for(const [index,steps]of model.alternatives.entries())await probe(steps,{index});
    return {trials,active,directions};
  });
}
export function supportEvidence(){
  const {views,ref,paid}=pairedBranches(tag);
  const counts=views.map(t=>{
    const a=t.decisions.flatMap(d=>info(d).scaffold??[]),c=a.flatMap(z=>z.contrasts);
    return {active:t.active,view:t.view,finished:t.finished,
      complete:a.filter(z=>z.complete).length,items:a.flatMap(z=>z.omissions).length,
      changed:c.filter(z=>z.role.kind==='shift'&&z.status==='avoidable').length,
      alternatives:a.flatMap(z=>z.alternatives).length,
      hidden:a.flatMap(z=>z.temporary).length,
      unobservable:a.flatMap(z=>z.visibleWithout).filter(z=>z.same).length,
      necessary:c.filter(z=>z.role.kind==='omit'&&z.status==='required in model').length};
  });
  let omitted=0,prevented=0,blocked=0,conflicts=0,different=0,verified=0,intermediate=0,matched=0;
  const latent=[];
  const roots=paid.cases.flatMap(t=>t.trials.filter(r=>r.roots));
  const orders=paid.cases[0].directions.map(k=>({k,matches:roots.filter(t=>
    t.history.at(-1).effect.fit.includes(k)).length}));
  const laws=orders.filter(t=>t.matches===roots.length).map(t=>t.k);
  const learned=roots.filter(t=>t.calibration).length;
  assert(roots.every(t=>t.history.slice(0,2).every(u=>u.effect.seed)));
  let local=0,calibrated=0,studied=0;
  for(const {i,trials:raw,active}of paid.cases){
    assert.deepEqual(laws,active);
    const trials=raw.filter(t=>!t.roots);
    const q=info(ref.decisions[i]).scaffold;
    assert.equal(trials.length,q.omissions.length+q.alternatives.length);
    for(const {order,omit,index,history}of trials){
      assert.deepEqual(order,history.map(t=>t.effect.item));
      const won=history.at(-1).credited;
      if(omit!=null){
        omitted++;
        local+=history.filter(t=>t.effect.localFit).length;
        calibrated+=history.filter(t=>t.effect.remeasured).length;
        studied+=history.length;
        assert.deepEqual(order,q.omissions.map(t=>t.item).filter(k=>k!==omit));
        const test=q.omissions[omit];
        if(!won)prevented++;
        const first=history.find(t=>!t.effect.projected)?.effect.item;
        if(test.blocked!=null){
          blocked++;if(test.blocked===first)conflicts++;
        }
        if(q.temporary.includes(omit))latent.push({i,omit,first,blocked:test.blocked,won,
          unchanged:q.visibleWithout.find(t=>t.item===omit).same});
      }else{
        assert.deepEqual(order,q.alternatives[index].map(t=>t.item));
        different++;if(won)verified++;
        intermediate+=history.length;
        matched+=history.filter(k=>k.effect.projected).length;
      }
    }
  }
  return {views:counts,costs:paid.costs,omitted,prevented,blocked,conflicts,different,verified,
    intermediate,matched,latent,studied,local,calibrated,orders,laws,learned,roots:roots.length};
}
