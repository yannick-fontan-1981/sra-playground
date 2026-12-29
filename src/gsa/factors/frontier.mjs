// A second view of the observed graph for the last-resort inquiry.
// Sharing the speculative click edges with the normal planner before it
// stops would change the control condition, so keep them separate.
import {Access} from './access.mjs';
import {opKey} from './effects.mjs';
import {attributes,nominate} from './frontier-effects.mjs';
const site=o=>({hash:o.frame_hash,menu:o.available_action_refs.join(','),status:o.state,ref:o.observation_ref});
const id=c=>c.p?opKey(c):c.d;
const cmd=(node,key)=>node.points?.get(key)??{d:key};

export class Frontier extends Access{
  constructor(options,counts){
    super({...options,branchAccess:true});
    this.stats=counts;
    this.events=[];
  }
  present(o,plans=[]){
    if(o.state==='GAME_OVER')return;
    const now=this.read(site(o));
    now.seen=true;
    if(o.available_action_refs.includes('ACTION6'))this.catalogue(o,plans);
    const traits=new Map(),order=new Set(),allowed=new Set(now.choices);
    for(const p of plans){
      const c=p.command;
      if(!c||!allowed.has(id(c))||order.has(id(c)))continue;
      order.add(id(c));
      const t=p.terms?.[0];
      if(c.p&&t?.kind!=null&&t.a!=null&&t.count!=null)traits.set(id(c),attributes(c,t));
    }
    now.traits=traits;
    now.ranked=[...new Set([...order,...now.choices])];
  }
  // An action is issued one at a time. A planned suffix has no effect
  // until the observed state again warrants its use.
  observe(p,o,credit){
    // The edge belongs to the command that was actually sent. A
    // desired direction can have a different name after calibration.
    const c=p.meaning?.pressed!=null?{...p.c,d:p.meaning.pressed}:p.c;
    const current=this.read(p.snapshot);
    const issued=p.plan?.access?.frontier;
    const pending=issued&&p.plan.access;
    if(pending){
      this.stats.paid++;
      if(credit){this.stats.credited++;return}
      if(o.state==='GAME_OVER')this.stats.loss++;
      if(pending.expected){
        const seen=this.read(site(o));
        this.stats[seen.id===pending.expected?'confirmed':'failed']++;
      }else if(o.frame_hash===p.snapshot.hash)this.stats.same++;
      else if(!this.read(site(o)).seen)this.stats.newState++;
    }
    if(credit)return;
    super.learn(p.snapshot,c,o);
    if(!current.choices.includes(id(c)))return;
    const traits=current.traits?.get(id(c))??attributes(c);
    const changed=o.state!=='GAME_OVER'&&o.frame_hash!==p.snapshot.hash;
    this.events.push({traits,changed});
    this.stats.transitions++;
    if(this.events.length>256)this.events.shift();
  }
  // No attempt to restore an unobserved state. Even a real undo is
  // only a proposed edge until the image and the menu have returned.
  restore(p,restored){
    if(!p.proof?.frontier)return;
    this.stats.paid++;this.stats[restored?'confirmed':'failed']++;
    if(!restored)this.unreliable.add(p.host);
  }
  reachable(b,initial,previous,{width=32,limit=256}={}){
    const current=this.read(site(b.o)),routes=[],stats=this.stats;
    const todo=[{node:current,actions:[],refs:[]}],visited=new Set([current.id]);
    if(!this.options.noRecovery&&!this.options.noAccessControl){
      for(const [host,before,can]of [['undo',previous,b.canUndo],['reset',initial,b.canReset]]){
        if(!before||!can||this.unreliable.has(host)||b.left<2)continue;
        const node=this.read(before);
        if(!node.seen||visited.has(node.id))continue;
        visited.add(node.id);
        todo.push({node,actions:[host],refs:[before.ref],recovery:{host,before}});
      }
    }
    const bins=[];
    for(const route of todo){
      const {node,actions,refs}=route;
      if(actions.length>=b.left)continue;
      stats.connected++;
      const fresh=(node.ranked??node.choices).filter(k=>!node.edges.has(k));
      if(fresh.length)bins.push({route,fresh:fresh.slice(0,width)});
      if(this.options.noLinkedAccess||actions.length+1>=b.left)continue;
      for(const [k,e]of node.edges){
        if(visited.size>=limit)break;
        if(e.inconsistent||visited.has(e.dest))continue;
        const dest=this.states.get(e.dest);
        if(!dest?.seen)continue;
        visited.add(dest.id);
        const first=route.first??{command:cmd(node,k),expected:e.dest};
        todo.push({...route,first,node:dest,actions:actions.concat(k),refs:refs.concat(e.ref)});
      }
    }
    // Interleave branches instead of allowing a dense menu of clicks
    // to crowd out every earlier state.
    for(let rank=0;rank<width;rank++){
      let any=false;
      for(const {route,fresh}of bins){
        const key=fresh[rank];
        if(key==null)continue;
        const node=route.node,command=cmd(node,key);
        routes.push({route,fresh,command,cost:route.actions.length+1,
          traits:node.traits?.get(key)??attributes(command)});
        any=true;
        if(routes.length>=width)return routes;
      }
      if(!any)break;
    }
    return routes;
  }
  request(b,initial,previous){
    const stats=this.stats;
    stats.asked++;
    const choices=this.reachable(b,initial,previous);
    if(!choices.length){stats.empty++;return}
    stats.reachable+=choices.length;stats.points+=choices.filter(t=>t.command.p).length;
    stats.distinct+=new Set(choices.map(x=>x.route.node.id)).size;
    const choice=nominate(this.events,choices,b.left,stats,{
      analog:!this.options.frontierOrder,probe:!this.options.frontierPassive});
    const {route,command,fresh,cost}=choices[choice.index],{node,actions,refs,first,recovery}=route;
    stats.selected++;stats.changed+=+(choice.index!==0);
    stats.travel+=+(actions.length>0);
    const proof={relation:'access',frontier:true,source:b.o.observation_ref,
      goal:node.ref,alternatives:fresh,actions,via:refs,cost,rank:choice.index,
      ...choice.gain&&{gain:choice.gain,outcomes:choice.outcomes}};
    if(recovery){stats.restores++;return {...recovery,proof}}
    if(first)proof.expected=first.expected;
    return {...(first?.command??command),proof};
  }
}
