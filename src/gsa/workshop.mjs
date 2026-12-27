import { readProduction,readStock } from './resource-display.mjs';
import {produce} from './production.mjs';
import {allocate,predictBalance,empty} from './factors/material-flow.mjs';
export {predictBalance};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);

export function compilePlan(scene,state,left,options={}){
  return allocate(produce,scene,state,left,options);
}

export function locate(scene,read,act,options={}){
  const {op,c,rule,i,seat}=act;
  const r=scene.rules[rule];
  let pos;
  if(op==='take')pos=options.fixed?scene.items.find(t=>t.c===c):read.positions.get(c);
  if(op==='place')pos=scene.slots[r.slots][seat];
  if(op==='deliver')pos=scene.goals[i];
  if(op==='operate'){
    const active=scene.switches.filter((_,j)=>read.lit[j]===r.gate);
    if(active.length===1)pos=active[0];
  }
  if(!pos)return;
  const [x,y]=read.point([pos.x,pos.y]);
  return {action_ref:'ACTION6',data:{x,y}};
}

function claim(k,scene,act){
  const subject={op:act.op};
  let object,when={};
  switch(act.op){
    case 'take':object={stock:-1,hand:1};when={available:true};break;
    case 'place':object={hand:-1,load:1};when={vacant:true};break;
    case 'deliver':object={hand:-1,goal:1};when={sameToken:true};break;
    case 'operate':{
      const r=scene.rules[act.rule];
      subject.inputs=r.from;
      object={outputs:r.to,empty:true};
      when={gate:r.gate};
      break;
    }
  }
  return k.expect({scope:'universe',subject,relation:'resource-balance',object,when,
    alternative:'different quantity or destination'});
}

function matches(before,expected,after,terminal){
  if(!after)return;
  return !terminal&&equal(expected,after.state)&&!equal(before,expected);
}

export class Workshop {
  constructor(world){
    this.world=world;
    this.options=world.options.production;
    this.boundary();
  }
  boundary(){
    this.pending=undefined;
    this.stopped=false;
    this.plan=undefined;
    this.scene=undefined;
  }
  propose(b){
    if(this.stopped||!b.o.available_action_refs.includes('ACTION6'))return;
    const scene=this.scene??=readProduction(b.rows);
    const read=scene&&readStock(b.rows,scene);
    if(!read){this.stopped=true;return}
    const source=b.o.observation_ref,before=read.state;
    let opening;
    if(!this.plan){
      const p=compilePlan(scene,before,b.left,this.options);
      if(!p){this.stopped=true;return}
      this.plan={...p,origin:source,at:0};
      opening={scene,...p};
    }
    const {actions,at,origin}=this.plan;
    const act=actions[at],next=predictBalance(scene,before,act);
    const command=next&&locate(scene,read,act,this.options);
    if(!command||actions.length-at>b.left){this.stopped=true;return}
    const terminal=next.given.every(Boolean),k=this.world.knowledge;
    const id=claim(k,scene,act),prior=k.status(id);
    if(prior.no>prior.yes){this.stopped=true;return}
    const inference={method:'resource-balance',from:source,origin,opening,act,at,id,prior,
      before,next,terminal,lit:read.lit,positions:[...read.positions]};
    this.pending={source,command,inference};
    return {command,rule:'resource-balance',operations:[],cost:actions.length-at,
      support:Math.min(7,scene.rules.length+1+prior.yes),
      induction:{intent:{inference}},
      test:a=>matches(before,next,readStock(a.rows,scene),terminal)};
  }
  observe({trial,after,credit}){
    const q=this.pending;
    this.pending=undefined;
    if(!q||q.source!==trial.source)return;
    if(q.command.action_ref!==trial.action.action_ref||
      q.command.data.x!==trial.action.data?.x||q.command.data.y!==trial.action.data?.y){
      this.plan=undefined;
      return {used:false};
    }
    const {before,next,terminal,id}=q.inference;
    if(credit)return {used:true,matched:terminal};
    const actual=readStock(after.rows,this.scene);
    const matched=matches(before,next,actual,terminal);
    let proof;
    if(matched!=null&&!terminal){
      proof=this.world.knowledge.justify(id,matched,{kind:'observed-balance',
        source:q.source,ref:after.o.observation_ref});
    }
    if(matched)this.plan.at++;
    else{
      this.plan=undefined;
      this.stopped=!actual||terminal||!empty(actual.state)||equal(before,actual.state);
    }
    return {used:true,matched,proof,actual:actual?.state};
  }
}
