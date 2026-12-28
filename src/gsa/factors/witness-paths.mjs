// A verified return can remove a whole excursion. Supply observations
// at the level of the relevant preconditions. An apparently shorter
// route is a hypothesis until tested from its actual starting point.
import {encoded,sameEncoding} from './collections.mjs';
export class WitnessPaths{
  states=new Map();effects=new Map();links=new Map();events=[];
  identify(observation){
    const key=encoded(observation);
    if(!this.states.has(key))this.states.set(key,this.states.size);
    return this.states.get(key);
  }
  note(before,action,after,request={}){
    const from=this.identify(before),to=this.identify(after),name=encoded([from,action]);
    this.opening??=from;
    const ix=this.events.length;
    const row={from,action,to,ix};
    this.events.push(row);
    // Undo uses the host's stack. It cannot become a context-free edge.
    if(!request.host){
      const old=this.effects.get(name);
      if(old&&old.to!==to)old.conflict=true;
      else if(!old){
        this.effects.set(name,row);
        if(!this.links.has(from))this.links.set(from,[]);
        this.links.get(from).push(row);
      }
    }
    return this.route(to);
  }
  route(goal){
    if(this.opening==null)return;
    const active=new Map([[this.opening,[]]]);
    for(const [at,path]of active){
      if(at===goal)return {indexes:path,commands:path.map(i=>this.events[i].action),
        count:this.events.length,saved:this.events.length-path.length};
      for(const t of this.links.get(at)??[])if(!t.conflict&&!active.has(t.to))
        active.set(t.to,[...path,t.ix]);
    }
  }
  anticipate(before,action){
    const from=this.states.get(encoded(before));
    if(from==null)return;
    const edge=this.effects.get(encoded([from,action]));
    if(edge&&!edge.conflict)return edge;
  }
  check(edges,steps){
    if(!edges||edges.indexes.length!==steps.length)return false;
    return edges.indexes.every((i,k)=>{
      const sample=this.events[i],t=steps[k];
      return !sample.conflict&&sameEncoding(sample.action,t.action)&&
        this.states.get(encoded(t.before))===sample.from&&this.states.get(encoded(t.after))===sample.to;
    });
  }
}

// Validate the suffix again after restoration. Stable observations can
// persist while permissions and effects from a discarded prefix cannot.
export function resumeEvidence(history,before,actions){
 let at=history.states.get(encoded(before));
 const path=[];
 for(const action of actions){
   if(at==null)return {path,open:true};
   const edge=history.effects.get(encoded([at,action]));
   if(!edge||edge.conflict)return {path,open:true};
   path.push(edge.to);at=edge.to;
 }
 return {path,open:false};
}
export function afterRestore(history,opening,before,actions){
 const a=resumeEvidence(history,opening,actions),b=resumeEvidence(history,before,actions);
 for(let i=0;i<Math.min(a.path.length,b.path.length);i++)if(a.path[i]!==b.path[i])
   return {same:false,different:i};
 if(a.open||b.open||!actions.length)return {open:true};
 return {same:true,verified:actions.length};
}
