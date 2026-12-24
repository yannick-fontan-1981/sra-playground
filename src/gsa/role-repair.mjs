import { deckPlan, project } from './cargo-passage.mjs';
import { reciprocalMaterial } from './contact-motion.mjs';
import { delivered } from './delivery.ts';

export class RoleRepair {
  constructor(world) {
    this.world=world?.options.reviewRoles&&world.diagnosis?world:undefined;
    this.reset();
  }
  reset() {
    this.evidence=undefined;
    this.claim=undefined;
  }
  propose(board,budget,ref) {
    if(!this.world)return;
    const plan=deckPlan(board,budget,ref,this.world);
    if(plan){
      this.claim=plan.claim;
      this.evidence=plan.evidence;
    }
    return plan;
  }
  trace(b,route,source) {
    if(!this.evidence)return;
    if(!this.evidence.tests){
      const run=project(b,route);
      this.evidence={...this.evidence,from:source,tests:[{method:this.evidence.method,
        cost:route.length,complete:!!run&&delivered(run.state)}]};
    }
    return {inference:this.evidence};
  }
  receive(b,t,steps,source,ref) {
    if(!this.world||!b.delivery||!t.delivery)return;
    const {diagnosis,knowledge:k,options}=this.world;
    if(this.claim){
      for(const [p,host]of Object.entries(t.aboard??{})){
        if(b.aboard?.[p]===host)continue;
        k.justify(this.claim,true,{kind:'bearing',ref,source,host,cell:Number(p),load:t.cells[p]});
      }
    }
    if(t.delivery.ground===b.delivery.ground||!steps.length)return;
    const cell=t.positions[t.active];
    const was=b.delivery.ground[cell],now=t.delivery.ground[cell];
    if(was===now)return;
    const next=project(t,steps);
    if(next&&delivered(next.state))return;
    const old={cell,was,now,source,invalidated:steps.length};
    diagnosis.investigate('law',ref,old);
    if(!options.invalidate)return;
    const rival=reciprocalMaterial(t)&&now===t.grid.roles[t.active].floor;
    const contextual=options.byRole&&rival;
    const board=contextual?{...t,contextual:true}:t;
    const method=contextual?'actor-relative-ground':'reroute';
    this.evidence={method,trigger:ref,...old};
    return board;
  }
}
