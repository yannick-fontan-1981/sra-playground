import { readTransport,readLoads } from './transport-display.mjs';
import { transport,flow,shiftCarrier } from './transport.mjs';

const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export const complete=(goals,state)=>goals.length>0&&goals.every(g=>state.slots[g.k]===g.want);
const contrasts=['forward','oneHop'];

export function reveal(scene,view,options={}){
  const discovered=[];
  const goals=scene.goals.map(g=>{
    const want=view.marks[g.k];
    if(g.want>=0||want<=0||options.visibleOnly)return g;
    discovered.push({k:g.k,want});
    return {k:g.k,want};
  });
  return {next:{...scene,forms:view.forms,goals},discovered};
}

function relation(k,option){
  return k.expect({subject:'aligned supports',scope:'universe',relation:'transfer-law',
    object:option==='forward'?'directed by each connector':'repeated until stable',
    when:{trigger:'reposition'},alternative:option});
}

function competing(scene,before,step,options,actual,terminal){
  const trials=[];
  for(const key of contrasts){
    const outcome=flow(scene,before,step,{...options,[key]:!options[key]});
    if(!outcome||same(actual.state,outcome.state))continue;
    const other=complete(scene.goals,outcome.state);
    trials.push({key,other,terminal,state:outcome.state});
  }
  return trials;
}

function evidence(world,source,ref,changes,scene){
  const k=world.knowledge;
  return changes.map(({k:slot,want})=>{
    const id=k.expect({scope:world.scope,subject:{slot},relation:'requires-symbol',
      object:scene.forms[want-1],when:{role:'recipient'},alternative:'accept any'});
    const proof=k.justify(id,true,{kind:'uncovered-sign',source,ref});
    return {id,proof,slot};
  });
}

// Observations can revise the destination even when no controlled
// displacement was predicted for that particular support.
export class Conveyor {
  constructor(world){
    this.world=world;
    this.options=world.options.transport;
    this.boundary();
  }
  boundary(){
    this.pending=undefined;
    this.stopped=false;
    this.plan=this.scene=undefined;
    this.obligations=[];
  }
  settings(){
    const k=this.world.knowledge,options={...this.options};
    const context=contrasts.map(key=>{
      const id=relation(k,key);
      const {yes,no}=k.status(id);
      if(!Object.hasOwn(options,key)&&no>yes)options[key]=true;
      return {key,id,yes,no};
    });
    return {options,context};
  }
  propose(b){
    if(this.stopped||!b.o.available_action_refs.includes('ACTION6'))return;
    const scene=this.scene??=readTransport(b.rows);
    const seen=scene&&readLoads(b.rows,scene);
    if(!seen){this.stopped=true;return}
    const {options,context}=this.settings(),source=b.o.observation_ref;
    const before=seen.state;
    if(this.plan&&!same(this.plan.options,options))this.plan=undefined;
    let opening;
    if(!this.plan){
      if(this.obligations.some(x=>this.world.knowledge.status(x.id).state!=='supported'))return;
      // A transfer macro can miss a necessary preparatory move. Reopen
      // elementary commands with a bounded, forward-only portfolio.
      const route=transport(scene,before,b.left,options) ??
        transport(scene,before,b.left,{...options,portfolio:true,elementary:true,limit:3000});
      if(!route?.steps.length){this.stopped=true;return}
      opening={...route,scene,options,obligations:this.obligations.slice()};
      this.plan={options,route,at:0,origin:source};
    }
    const {route,at,origin}=this.plan,step=route.steps[at];
    if(route.steps.length-at>b.left)return;
    const expected=flow(scene,before,step,options);
    const pt=shiftCarrier(scene,before,step.i,step.q);
    if(!pt||!expected)return;
    const [x,y]=seen.point(pt),command={action_ref:'ACTION6',data:{x,y}};
    const terminal=complete(scene.goals,expected.state);
    const rivals=competing(scene,before,step,options,expected,terminal);
    const inference={method:'transport',from:source,origin,at,step,before,expected,
      opening,terminal,rivals,context};
    this.pending={source,command,inference,options};
    const support=scene.links.length+context.filter(x=>x.yes>x.no).length+1;
    return {command,cost:route.steps.length-at,rule:'transport',operations:[],
      support:Math.min(7,support),induction:{intent:{inference}},
      test:a=>!terminal&&same(readLoads(a.rows,scene)?.state,expected.state)};
  }
  observe({trial,after,credit}){
    const q=this.pending;
    this.pending=undefined;
    if(!q||trial.source!==q.source)return;
    const used=trial.action.action_ref===q.command.action_ref&&
      trial.action.data?.x===q.command.data.x&&trial.action.data?.y===q.command.data.y;
    const seen=credit?undefined:readLoads(after.rows,this.scene);
    const {source,options,inference:f}=q;
    const ref=after.o.observation_ref,k=this.world.knowledge;
    const proofs=[],goals=[];
    if(seen){
      const {next,discovered}=reveal(this.scene,seen,options);
      this.scene=next;
      goals.push(...evidence(this.world,source,ref,discovered,next));
      this.obligations.push(...goals);
    }
    if(!used){
      this.plan=undefined;
      return {used:false,goals};
    }
    const agrees=(state,last)=>credit?last:seen&&!last&&same(seen.state,state);
    const matched=agrees(f.expected.state,f.terminal);
    if(credit||seen)for(const rival of f.rivals){
      const alt=agrees(rival.state,rival.other);
      if(matched===alt)continue;
      const id=relation(k,rival.key);
      const positive=options[rival.key]?!matched:matched;
      const proof=k.justify(id,positive,{kind:'transfer-contrast',source,ref});
      proofs.push({id,proof,positive,key:rival.key});
    }
    if(!matched){
      this.plan=undefined;
      this.stopped=!seen||same(seen.state,f.before);
    }else if(++this.plan.at===this.plan.route.steps.length||goals.length)this.plan=undefined;
    return {used,matched,proofs,goals,marks:seen?.marks,forms:seen?.forms};
  }
}
