// AC-Access/1. This observer owns no plan. Its only future states come
// from the current project or from the command fixed before the observation.
import {center,conditionKey,datePremise,evidenceFor,movement,permits,precondition} from './access-premises.mjs';

const horizon=24;
const maximum=128;
function pay(cost,n=1){
  if(cost.checks+n>maximum){cost.truncated=true;return false}
  cost.checks+=n;return true;
}
function oneStep(expected){
  if(!expected)return [];
  if(expected.forecast){
    const {indices,projections,op}=expected.forecast;
    return indices.map(i=>({op,s:projections[i].state,coverage:'live',law:i}));
  }
  // Named contacts do not cover all joint layer configurations.
  return expected.alternatives.map(({state,kind})=>({
    op:expected.preview.op,s:state,coverage:'partial',hypothesis:kind
  }));
}
function nextReadings(m,x,command,expected,cost){
  const rows=oneStep(expected);
  if(!pay(cost,rows.length))return [];
  const predictions=[];
  for(const {s,...model} of rows){
    const position=center(m.g,s.agents[x.need.actor]);
    if(!position)return [];
    predictions.push({...model,command,position,open:permits(m,s,x.need),
      progress:movement(m,x.need,x.beyond,s,x.origin)});
  }
  return predictions;
}

// The command dates are inclusive. An interval can start later than
// the project: a future reestablishment can supersede an earlier opening.
// The first distinct point after the passage must not be the approach side.
function* crossings(m,states,at,cost){
  const {state:s,g}=m;
  const state=i=>i<0?s:states[i];
  const end=Math.min(states.length,horizon);
  const found=new Set();
  for(let i=-1;i<end-1;i++)for(const [actor,via] of state(i).agents.entries()){
    if(found.size===s.agents.length||!pay(cost))return;
    const previous=i<0?null:state(i-1).agents[actor];
    if(previous===via||found.has(actor)||!center(g,via))continue;
    const need=precondition(m,actor,via);
    if(!need)continue;
    let exit=i+1;
    while(exit<end&&state(exit).agents[actor]===via){
      if(!pay(cost))return;
      exit++;
    }
    if(exit===end)continue;
    const beyond=state(exit).agents[actor];
    if(previous===beyond||!center(g,beyond))continue;
    let start=Math.max(0,i);
    // An opening on the same step as entry is a hypothesis about
    // a coupled operation, never a measured antecedent.
    if(i>0){
      start=0;
      // A route that opens the passage at j needs its opener from
      // that command, not from the preceding closed observation.
      for(let j=i-1;j>=0;j--){
        if(!pay(cost))return;
        if(!permits(m,state(j),need)){start=j+1;break}
        if(!permits(m,state(j-1),need)){start=j;break}
      }
    }
    found.add(actor);
    yield {need,beyond,previous,origin:s.agents[actor],entry:at+Math.max(0,i),
      from:at+start,until:at+exit,release:!permits(m,state(exit),need)};
  }
}
function currentView(m,last){
  return last?.model===m?last:{map:m.g.m};
}
const keyOf=(m,x)=>conditionKey(m,x.need)+'/'+x.beyond;
const queryLimit=4;
export class AccessWindows{
  constructor({direct=false,limit=32}={}){
    this.direct=direct;
    this.limit=limit;
    this.boundary();
  }
  boundary(){
    this.model=this.packet=this.last=this.active=this.chosen=undefined;
    this.live=new Map();
    this.serial=0;
  }
  before(m,at,command,expected,states,available){
    this.packet=this.active=this.chosen=undefined;
    this.spent={branches:0,checks:0};
    if(!command||!m||!expected||!states?.length){this.live.clear();return}
    // Reserve enough queries for the actual command, the comparison
    // after motion and revalidation. A cut never displaces the host.
    const remaining=Math.min(queryLimit,this.limit-available-8);
    if(remaining<1){this.live.clear();return}
    const cost=this.spent,items=[],active=[];
    const view=currentView(m,this.last);
    for(const x of crossings(m,states,at,cost)){
      const {need,origin,beyond,entry,from,until,release}=x;
      if(!pay(cost,2+(need.ties?.length??need.gate?.condition?.plates.length??1)))break;
      const ref=keyOf(m,x),known=this.live.get(ref);
      // Changing the intended exit does not change the side of entry.
      // A reversal is not a new window from a body already on the access.
      if(origin===need.via&&[...this.live.values()].some(p=>p.model===m&&p.actor===need.actor&&
        p.position===origin&&p.via&&p.before===beyond))continue;
      const continuity=known?.model===m&&known.until>=at&&known.position===origin;
      const id=continuity?known.id:'w'+(++this.serial);
      const visited=!!(continuity&&known.via&&origin===need.via);
      const before=continuity?known.before:x.previous;
      if(visited&&before===beyond)continue;
      const now=evidenceFor(m,m.state,need,view);
      const {state,contradictions,branches}=datePremise(now,from,until,at,this.direct);
      cost.branches+=branches;
      const predictions=nextReadings(m,x,command,expected,cost);
      const item={id,actor:need.actor,origin:center(m.g,origin),via:center(m.g,need.via),beyond:center(m.g,beyond),
        state,reason:need.kind,open:now.open,modeled:now.modeled,source:now.source,
        supports:now.supports,from,entry,until,expires:'observed-passage',
        departure:release?'closure':'available',visited,predictions,contradictions};
      items.push(item);
      active.push({...x,item,ref,before,visited});
      if(items.length>=remaining&&items.length<m.state.agents.length)cost.truncated=true;
      if(items.length>=remaining||cost.truncated)break;
    }
    this.live.clear();
    if(!items.length)return;
    this.active=active;
    this.model=m;
    this.packet={version:1,at,items,cost};
    return this.packet;
  }
  read(){
    return this.packet&&!this.chosen?structuredClone(this.packet):undefined;
  }
  commit(command,expected,aligned){
    if(!this.packet)return;
    const {at,cost}=this.packet;
    const actual={branches:0,checks:cost.checks};
    const items=this.active.map(x=>{
      const predictions=aligned?x.item.predictions:nextReadings(this.model,x,command,expected,actual);
      return {id:x.item.id,predictions};
    });
    actual.checks-=cost.checks;
    return this.chosen={version:1,at,items,cost:actual};
  }
  after(m,{credit,readable,map,latent,invalidated=false}){
    this.last=m&&readable&&!credit?{model:m,map,latent}:undefined;
    if(!this.chosen)return;
    const {at}=this.chosen;
    const items=this.active.map((x,i)=>{
      const {id,until}=x.item;
      const {need,ref,origin,beyond}=x;
      const unknown=status=>({id,progress:'unknown',open:null,status});
      if(credit||!readable||!m)return unknown('unmeasured');
      if(m!==this.model||invalidated||keyOf(m,x)!==ref)return unknown('revised');
      const s=m.state;
      const progress=movement(m,need,beyond,s,origin);
      if(progress==='unknown')return unknown('unmeasured');
      const position=center(m.g,s.agents[need.actor]);
      const update=evidenceFor(m,s,need,this.last),open=update.open;
      const predictions=this.chosen.items[i].predictions;
      const refuted=predictions.length>0&&predictions.every(p=>
        p.position[0]!==position[0]||p.position[1]!==position[1]||
        open!=null&&p.open!=null&&p.open!==open);
      const observed={id,progress,open,position,refuted,supports:update.supports};
      // A closing mechanism can cause the exit itself. Test passage
      // before a negative access reading, never on credit or a timeout.
      if(progress==='beyond'&&x.visited&&origin===need.via&&x.before!==beyond)
        return {...observed,status:'crossed'};
      if(open===false&&x.item.state==='maintain'&&progress!=='via'){
        // A new footprint may obscure the marker. Preserve a disagreement
        // when the same controls still predict an open passage.
        const stable=update.supports.length===x.item.supports.length&&update.supports.every((u,j)=>{
          const p=x.item.supports[j];
          return u.present!=null&&u.present===p.present&&u.kind===p.kind&&
            u.at[0]===p.at[0]&&u.at[1]===p.at[1];
        });
        return update.modeled&&stable?{...observed,status:'revised',contradiction:'mark'}:
          {...observed,status:'lost'};
      }
      if(refuted||progress==='beyond'||x.visited&&progress!=='via')
        return {...observed,status:'revised'};
      if(until<=at)return {...observed,status:'expired'};
      const arrived=progress==='via'&&(x.visited||origin!==need.via);
      this.live.set(ref,{id,until,actor:need.actor,model:m,via:arrived,position:s.agents[need.actor],
        before:arrived&&origin!==need.via?origin:x.before});
      return {...observed,status:'pending'};
    });
    this.packet=this.chosen=this.active=this.model=undefined;
    return {version:1,at,items};
  }
}
