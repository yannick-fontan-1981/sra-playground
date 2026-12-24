import { readProduction,readStock } from './resource-display.mjs';
import { multiset,produce,applyRule } from './production.mjs';

const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const empty=s=>s.hand===null&&s.loads.every(xs=>xs.every(x=>x===null));

export function compilePlan(scene,state,left,options={}){
  if(!empty(state))return;
  const required=scene.goals.flatMap(({c},i)=>state.given[i]?[]:[c]);
  if(!required.length||required.length*2>left)return;
  const stock=new Map(state.stock);
  const search=produce(stock,multiset(required),scene.rules,left-2*required.length,options);
  if(!search)return;
  const actions=[];
  let current=stock;
  for(const rule of search.route){
    const r=scene.rules[rule];
    current=applyRule(current,r);
    if(!current||r.to.some(c=>!stock.has(c)))return;
    for(const [seat,c]of r.from.entries()){
      actions.push({op:'take',c},{op:'place',c,rule,seat});
    }
    actions.push({op:'operate',rule});
  }
  for(const [i,{c}]of scene.goals.entries()){
    if(state.given[i])continue;
    current=applyRule(current,{from:[c],to:[]});
    if(!current)return;
    actions.push({op:'take',c},{op:'deliver',c,i});
  }
  if(actions.length!==search.cost+required.length*2)return;
  return {search,actions};
}

export function predictBalance(scene,state,act){
  const {op,c,rule,i,seat}=act;
  const r=scene.rules[rule],next=structuredClone(state);
  const counts=new Map(state.stock);
  if(op==='take'){
    if(state.hand!==null||!(counts.get(c)>0))return;
    counts.set(c,counts.get(c)-1);
    next.hand=c;
  }else if(op==='place'){
    if(state.hand!==c||r?.from[seat]!==c||state.loads[r.slots][seat]!==null)return;
    next.hand=null;
    next.loads[r.slots][seat]=c;
  }else if(op==='operate'){
    if(state.hand!==null||!r||!equal(state.loads[r.slots],r.from))return;
    next.loads[r.slots].fill(null);
    for(const t of r.to){
      if(!counts.has(t))return;
      counts.set(t,counts.get(t)+1);
    }
  }else if(op==='deliver'){
    if(state.hand!==c||scene.goals[i]?.c!==c||state.given[i])return;
    next.hand=null;
    next.given[i]=true;
  }else return;
  next.stock=[...counts];
  return next;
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
