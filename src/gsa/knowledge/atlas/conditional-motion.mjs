// A local search can hypothesise that a missing support will be
// provided. Every such relaxation becomes an explicit premise. The
// result is an explanation of a possible route, never a public command.
import {accomplished,covered,requireStep} from './pledges.mjs';
import {providers} from './function-holders.mjs';

const identity=(s,i)=>[s.agents[i],...s.boxes[i]].join(',');
const demandKey=x=>x.from+'/'+x.site+'/'+x.mode;
const ancestors=node=>{
  const ops=[];
  while(node.parent){ops.push(node.op);node=node.parent}
  return ops.reverse();
};
const relation=(i,site,from,mode,via,load)=>({to:i,site,from,mode,via:[via],load});
const points=t=>new Set(t.map(x=>x.site)).size;

function coherent(m,claims){
  // Cheap necessary test only. Full assignment is performed later.
  for(const i of new Set(claims.map(t=>t.from))){
    const uses=claims.filter(t=>t.from===i);
    if(points(uses)>1+m.state.boxes[i].length)return false;
    if(points(uses.filter(t=>t.allowed.every(v=>v.kind==='agent')))>1)return false;
    if(points(uses.filter(t=>t.allowed.every(v=>v.kind==='cargo')))>m.state.boxes[i].length)return false;
  }
  return true;
}
function push(bucket,node){
  const k=node.depth+node.penalty;
  if(!bucket.has(k))bucket.set(k,{next:0,entries:[]});
  bucket.get(k).entries.push(node);
}
function pop(bucket){
  const k=Math.min(...bucket.keys()),r=bucket.get(k);
  const result=r.entries[r.next++];
  if(r.next===r.entries.length)bucket.delete(k);
  return result;
}
export class ConditionalMotion{
  constructor(m,i,menu,remaining,budget,brain,settings){
    this.m=m;
    this.i=i;
    this.budget=budget;
    this.remaining=remaining;
    this.menu=menu;
    this.brain=brain;
    this.settings=settings;
    this.stock=new Map();
    this.seen=new Map();
    this.pending=new Map();
    this.available=[];
    this.counts={expanded:0,edges:0,impossible:0,conditions:0,collision:0};
    // Only the selected subject's positions are assertions. Any other
    // placement used in a move will have to be justified separately.
    const state={turn:i,agents:m.state.agents.map((x,k)=>k===i?x:-1),
      boxes:m.state.boxes.map((r,k)=>k===i?r:[])};
    this.start={state,depth:0,penalty:0,claims:[]};
    this.enqueue(this.start);
  }
  condition(t){
    const key=demandKey(t);
    if(!this.stock.has(key)){
      const rows=providers(this.m,[t],this.budget,this.brain,this.settings);
      this.stock.set(key,rows?.[0]);
    }
    const source=this.stock.get(key);
    if(!source?.allowed.length)return;
    let allowed=source.allowed;
    if(!this.brain.has('substitute')){
      allowed=source.current.length?allowed.filter(a=>source.current.includes(a.id)):
        allowed.filter(a=>a.kind==='agent');
      if(!allowed.length)return;
    }
    return {...source,...t,allowed,key};
  }
  enqueue(node){
    const key=identity(node.state,this.i);
    // A route demanding two supplies does not dominate a route to the
    // same position that uses a different or smaller set.
    const old=this.seen.get(key)??[];
    if(old.some(t=>t.depth<=node.depth&&t.claims.every(x=>node.claims.some(y=>x.key===y.key))))return;
    if(old.length>=16){this.truncated=true;return}
    old.push(node);this.seen.set(key,old);
    push(this.pending,node);
  }
  project(node,op){
    const {m,i}=this,{g}=m;
    const claims=node.claims.slice();
    const require=t=>{
      if(t.from<0||t.from===i)return false;
      if(!this.brain.has(t.mode==='occupant'?'trigger':'support')||
        t.load&&!this.brain.has('carried'))return false;
      const key=demandKey(t),k=claims.findIndex(x=>x.key===key);
      if(k>=0){
        const prev=claims[k];
        if(!prev.via.includes(t.via[0])||t.load&&!prev.load)
          claims[k]={...prev,via:[...new Set(prev.via.concat(t.via))],load:prev.load||t.load};
        return true;
      }
      if(claims.length>=8)return false;
      const need=this.condition(t);
      if(!need){this.counts.impossible++;return false}
      claims.push(need);
      this.counts.conditions++;
      return true;
    };
    const state=requireStep(g,node.state,op,m.rules,(x,load)=>{
      const role=g.owners[x];
      if(role<0||role!==i&&!require(relation(i,x,role,'agent',x,load)))return false;
      for(const t of g.ties){
        if(!t.receivers.includes(x)||covered(node.state,t.site))continue;
        if(!require(relation(i,t.site,g.owners[t.site],'occupant',x,load)))return false;
      }
      return true;
    });
    if(!state)return;
    if(claims.length>node.claims.length&&!coherent(m,claims)){
      this.counts.collision++;return;
    }
    const penalty=claims.reduce((n,t)=>n+(t.current.length?1:3),0);
    return {state,parent:node,depth:node.depth+1,penalty,op,claims};
  }
  // No successor enumeration. Project only the precise residual
  // commands of this actor, deriving their premises again from scratch.
  // Each projection costs an edge. Opening a frontier still costs a walk.
  reconsider(ops){
    if(!ops?.length||ops.length>this.remaining)return;
    let node=this.start;
    for(const op of ops){
      if(op<1||op>4||!this.menu.includes(op)||!this.budget.edges)return;
      this.budget.edges--;
      this.counts.edges++;
      this.counts.residual=(this.counts.residual??0)+1;
      node=this.project(node,op);
      if(!node)return;
    }
    this.available.push(node);
    this.counts.reprojected=node.depth;
  }
  // Reuse the same unsettled frontier when another task asks whether
  // this actor could supply it. A cutoff does not mean impossibility.
  find(goal,extra=1200,obligation=true){
    const accepts=t=>{
      if(this.budget.tests<1)return false;
      this.budget.tests--;
      return goal(t.state);
    };
    if(accepts(this.start))return this.start;
    const cached=this.available.find(accepts);
    if(cached)return cached;
    const {budget}=this;
    if(!budget.tests||!this.pending.size||budget.search<1||budget.edges<4)return;
    if(!this.charged&&budget.walks<1)return;
    // Charge the first expansion of this frontier for a prospective
    // obligation beyond its owner's goal. Shared endpoints are cached.
    if(obligation&&!this.investigated){
      if(budget.investigations<1)return;
      budget.investigations--;
      this.investigated=true;
    }
    if(!this.charged){
      this.charged=true;budget.walks--;
    }
    const cap=Math.min(this.counts.expanded+extra,12000);
    while(budget.tests&&this.pending.size&&this.counts.expanded<cap&&budget.search>0&&budget.edges>=4){
      const node=pop(this.pending);
      this.available.push(node);
      if(node.depth<this.remaining){
        this.counts.expanded++;
        budget.search--;
        for(const op of this.menu){
          if(op<1||op>4)continue;
          budget.edges--;
          this.counts.edges++;
          const next=this.project(node,op);
          if(next)this.enqueue(next);
        }
      }
      if(accepts(node))return node;
    }
  }
  finish(){
    return this.find(s=>accomplished(this.m.g,s,{i:this.i,kind:'finish'},this.m.rules),2400,false);
  }
  proof(node){
    return {i:this.i,ops:ancestors(node),needs:node.claims.map(({key,via,load})=>({key,via,load})),
      end:{actor:node.state.agents[this.i],boxes:node.state.boxes[this.i]}};
  }
}
