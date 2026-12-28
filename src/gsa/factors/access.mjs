// A lack of attractive moves here is not exhaustion of the reachable
// space. Replay only observed, uncontradicted edges up to a state with
// a new experiment. Equal images are a hypothesis of state identity.
// A contrary transition invalidates that shortcut for the rest of the
// episode. Never export coordinates or a path to the next episode.
import {opKey} from './effects.mjs';
const edgeId=c=>c.p?opKey(c):c.d;
const actions=menu=>menu.filter(d=>d>0&&d<6);
const address=({hash,menu,status})=>hash+'|'+menu+'|'+status;
const snapshot=o=>({hash:o.frame_hash,menu:o.available_action_refs.join(','),status:o.state,ref:o.observation_ref});

export class Access{
  constructor(options={}){
    this.options=options;
    this.states=new Map();
    this.unreliable=new Set();
  }
  read(s){
    const id=address(s);
    if(!this.states.has(id)){
      const choices=s.status==='GAME_OVER'?[]:actions(s.menu.split(',').map(k=>Number(k.slice(6))));
      this.states.set(id,{id,ref:s.ref,choices,edges:new Map()});
    }
    return this.states.get(id);
  }
  // The point domain comes from the same sensory proposals as direct
  // play. Never treat all pixels as equally plausible actions. A point
  // belongs to exactly one public state including its current menu.
  catalogue(o,plans){
    if(!this.options.branchAccess||!o.available_action_refs.includes('ACTION6')||o.state==='GAME_OVER')return;
    const current=this.read(snapshot(o));
    const points=new Map();
    for(const {command:c,relation}of plans){
      if(relation!=='responseTo'||c.d!==6||!c.p)continue;
      const key=edgeId(c);
      if(!points.has(key))points.set(key,{d:c.d,p:c.p.slice()});
    }
    current.points=points;
    current.choices=actions(o.available_action_refs.map(k=>Number(k.slice(6)))).concat([...points.keys()]);
  }
  repeated(o,plan){
    if(!this.options.branchAccess||!plan?.command.p||plan.route||plan.relation!=='responseTo')return false;
    const current=this.read(snapshot(o));
    const edge=current.edges.get(edgeId(plan.command));
    return !!edge&&!edge.inconsistent;
  }
  anchor(o){
    if(!(this.options.branchAccess||this.options.peerEffects)||!o.available_action_refs.includes('ACTION6'))return;
    const node=this.read(snapshot(o)),edge=node.anchor;
    if(!edge||edge.inconsistent)return;
    return {ref:edge.ref,p:edge.command.p,active:edge.dest!==node.id,
      tested:c=>node.pointsTried?.has(edgeId(c)),
      reaction:after=>{
        const id=address(snapshot(after)),respond=id!==node.id;
        return {respond,distinct:respond&&id!==edge.dest};
      }};
  }
  learn(before,c,o){
    const points=this.options.branchAccess||this.options.peerEffects;
    if(c.d<1||c.d>5&&!(points&&c.d===6&&c.p))return;
    if(c.p&&(c.d!==6||!before.menu.split(',').includes('ACTION6')))return;
    const a=this.read(before),b=this.read(snapshot(o));
    const key=edgeId(c);
    // Peers can observe an outcome without authorizing a navigation
    // edge. The latter changes reachability and is separately withdrawn.
    const trials=c.p?(a.pointsTried??=new Map()):a.edges;
    const prior=trials.get(key);
    const inconsistent=!!prior&&(prior.inconsistent||prior.dest!==b.id);
    const edge={dest:b.id,ref:o.observation_ref,inconsistent,mark:o.frame_hash,
      ...c.p&&{command:{d:c.d,p:c.p.slice()}}};
    trials.set(key,edge);
    if(c.p){
      a.anchor=edge;
      if(this.options.branchAccess)a.edges.set(key,edge);
    }
  }
  request(b,initial,previous){
    const current=this.read(snapshot(b.o));
    // This is a fallback for undirected exploration. If even one
    // trial per outstanding alternative in the observed component
    // is unaffordable, leave such a choice to grounded proposals.
    // Travel itself can cost more. This is only a lower bound.
    const component=new Set([current]);
    let outstanding=0;
    for(const node of component){
      for(const d of node.choices)if(!node.edges.has(d))outstanding++;
      for(const edge of node.edges.values())if(!edge.inconsistent)component.add(this.states.get(edge.dest));
    }
    // A ranked address list is an open set of hypotheses. Only budget
    // the chosen path and one trial, not a sweep of the whole picture.
    const points=!!current.points?.size;
    if(!points&&!this.engaged&&!this.options.noAccessBudget&&outstanding>b.left)return;
    const queue=[{node:current,path:[],refs:[]}],seen=new Set();
    const routes=[];
    const options=this.options;
    if(!options.noRecovery&&!options.noAccessControl){
      if(b.canUndo&&previous)routes.push({host:'undo',before:previous});
      if(b.canReset&&initial)routes.push({host:'reset',before:initial});
    }
    const append=(node,path,refs,first,control)=>{
      if(!node||path.length>=b.left||seen.has(node.id))return;
      queue.push({node,path,refs,first,control});
    };
    for(const {node,path,refs,first,control} of queue){
      if(seen.has(node.id))continue;
      seen.add(node.id);
      const fresh=node.choices.filter(d=>!node.edges.has(d));
      if(fresh.length&&path.length<b.left){
        this.engaged=true;
        const proof={relation:'access',source:b.o.observation_ref,firstObserved:current.ref,goal:node.ref,alternatives:fresh,
          via:refs,actions:path,outstanding,expanded:seen.size,cost:path.length+1};
        if(control)return {...control,proof};
        const command=path.length?first?.command:node.points?.get(fresh[0]);
        return {...(command??{d:path[0]??fresh[0]}),expected:first?.mark,proof};
      }
      if(options.noLinkedAccess||path.length+1>=b.left)continue;
      for(const [d,edge] of node.edges){
        if(edge.inconsistent||edge.dest===node.id)continue;
        append(this.states.get(edge.dest),path.concat(d),refs.concat(edge.ref),first??edge,control);
      }
      if(!path.length)for(const r of routes)if(!this.unreliable.has(r.host))
        append(this.states.get(address(r.before)),[r.host],[r.before.ref],null,r);
    }
  }
}
