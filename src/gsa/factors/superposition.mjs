import {modulo as mod} from './collections.mjs';
import {indicators} from './linked-indicators.mjs';
// Learn a common readout from independent finite variables. Each setting
// contributes a vector. One command can change multiple coordinates,
// including ones whose outputs already agree with the current objective.
import {firstGoal,costGoal,alternatives} from './search.mjs';
import {account,permitsInput,updatedChannels,fitSources,ConditionalEffects} from './effect-lenses.mjs';
import {planEvidence} from './plan-tests.mjs';
import {deliberate} from './inquiry.mjs';
import {informativePair,compareChannels} from './controlled-pairs.mjs';
import {allChoices} from './balance.mjs';
import {contours} from './sampled-contours.mjs';

const equal=(u,v)=>v!=null&&u.length===v.length&&u.every((x,i)=>x===v[i]);
const key=s=>[s.selected,...s.values].join()+(s.disabled?.length?'/'+s.disabled.join():'');
const issue=c=>[c.d,...(c.p??[])].join();
const sameSetting=(a,b)=>a.selected===b.selected&&equal(a.values,b.values);
const combine={sum:x=>x,direction:Math.sign};

export function readout(table,values,relation){
 const result=table[0][0].map(()=>0);
 for(const [i,v]of values.entries()){
   const effects=table[i][v];
   for(let k=0;k<result.length;k++)result[k]+=effects[k];
 }
 return result.map(combine[relation]);
}
export const satisfied=(expected,measured)=>expected.every((x,k)=>x==null||x===measured[k]);

// Express the readout as bounds for the same sparse balance solver
// used by network ports, cumulative rates and counts of filled prefixes.
// A sign reports a half-line. Unconstrained coordinates contribute nothing.
export function preimages({table,target},relation,limit=70000){
 const bounds=[],axes=[];
 for(const [i,y] of target.entries()){
   if(y==null)continue;
   axes.push(i);
   if(relation==='sum'||y===0)bounds.push([y]);
   else if(relation==='direction'&&(y===1||y===-1)){
     bounds.push(y>0?[Number.MIN_VALUE,Infinity]:[-Infinity,-Number.MIN_VALUE]);
   }else return {result:new Set(),inspected:0};
 }
 const domains=table.map(unit=>unit.map((vector,index)=>{
   const terms=[];
   for(const [k,i]of axes.entries())if(vector[i])terms.push([k,vector[i]]);
   return {index,terms};
 }));
 const all=allChoices(domains,bounds,{limit});
 if(!all)return;
 const result=new Set(all.choices.map(a=>a.map(t=>t.index).join()));
 return {result,inspected:all.nodes};
}

export function explain(model,state){
 const hypotheses=[];
 for(const relation of Object.keys(combine)){
   if(!equal(state.measures,readout(model.table,state.values,relation)))continue;
   const goals=preimages(model,relation);
   if(!goals?.result.size)continue;
   hypotheses.push({relation,...goals});
 }
 return hypotheses;
}
export function operation(model,state,op,effects,keepFixed=false){
 if(!permitsInput(state,op))return;
 const selected=op.select??state.selected;
 const disabled=updatedChannels(state,op);
 const delta=effects.response?effects.response(op,state):effects.get(op)??op.delta;
 const values=delta?state.values.map((v,i)=>mod(v+delta[i],model.table[i].length)):state.values;
 if(!keepFixed&&selected===state.selected&&equal(values,state.values)&&
   equal(disabled??[],state.disabled??[]))return;
 return {values,selected,...disabled&&{disabled}};
}
export function arrange(model,initial,goal,left,effects=new Map(),refused=new Set(),limit=30000){
 const commands=model.controls.map(op=>({command:op,project(s){
   const t=operation(model,s,op,effects);
   if(t&&!refused.has(key(s)+'/'+issue(op.command)))return {state:t,...weighted&&{cost:costsOf(op,s)}};
 }}));
 const solved=s=>atGoal(s,goal);
 if(solved(initial))return;
 const weighted=model.controls.some(op=>op.cost!=null||op.switchCost!=null);
 const limits={limit,remaining:left,identify:key};
 const out=weighted?alternatives(initial,commands,[costGoal(solved)],
   {...limits,estimate:()=>0,complete:solved}):firstGoal(solved).search(initial,commands,limits);
 if(!out.paths.length)return;
 const path=out.paths[0].path;
 return {path,expanded:out.expanded};
}
// Commands are observable. The phase-dependent operator that realizes
// one of them can be different on each side of a comparison.
export function testChannels(model,before,relation,effects,refused,remaining){
 const applicable=(s,op)=>permitsInput(s,op)&&
   !refused.has(key(s)+'/'+issue(op.command));
 const options=s=>model.controls.filter(op=>applicable(s,op)).map(t=>t.command);
 const step=(s,d)=>{
   const ops=model.controls.filter(op=>applicable(s,op)&&issue(d)===issue(op.command));
   if(ops.length!==1)return;
   return operation(model,s,ops[0],effects,true);
 };
 const read=s=>readout(model.table,s.values,relation);
 return compareChannels(before,{options,step,remaining,read,target:model.target,identify:key,
   coordinates:s=>[...s.values,...(s.selected!=null?[s.selected]:[])],
   terminal:s=>satisfied(model.target,read(s))});
}
export class Contributions{
 constructor(options={}){
   if(options.vectorLaws)this.counts={models:0,reopened:0,aligned:0,tested:0,revisions:0,scoped:0,offers:0,checked:0,credit:0};
   this.coupledChecks=options.coupledChecks;
   this.channelTests=options.sharedChannelTests;this.comparisons=options.comparisons;this.programTests=options.programTests;this.boundary()}
 boundary(){
   this.model=this.current=undefined;this.tested=false;
   this.readings=[];this.reviews=0;
   this.effects=this.counts?new ConditionalEffects(this.counts):new Map();
   this.refused=new Set();this.goals=[];this.confirmed=0;this.errors=0;
 }
 propose(s,menu,left){
   if(!this.tested){
     this.tested=true;
     this.model=contours(s,menu)??indicators(s,menu)??(this.counts?contours(s,menu,true):undefined);
     if(this.model){
       const t=this.model.read(s);
       if(t){
         this.goals=explain(this.model,t);
         if(this.counts){
           this.counts.models++;
           this.readings.push(t);
           if(!this.goals.length)this.goals=broadenReadings(this.model,this.readings,this.counts);
         }
       }
     }
   }
   const g=this.model;
   if(!g||!this.goals.length)return;
   const before=this.current=g.read(s);
   if(!before)return;
   const control=(p,relation,table)=>{
     const candidates=g.controls.filter(t=>t!==p);
     const choice=informativePair(before,p,candidates,{
       apply:(s,t)=>operation(g,s,t,this.effects),
       identify:t=>[t.selected,t.values],view:t=>readout(table,t.values,relation),
       terminal:t=>satisfied(g.target,readout(table,t.values,relation))
     });
     if(choice)return {a:p.command,b:choice.b.command,proof:choice.proof};
   };
   const compete=this.counts&&this.goals.length>1&&this.goals.some(h=>h.table);
   const choice=compete&&compareReadings(g,before,this.goals,left,this.effects,this.refused);
   if(compete&&!choice)return;
   for(const hypothesis of choice?[choice.hypothesis]:this.goals){
     const route=choice?.route??arrange(g,before,hypothesis,left,this.effects,this.refused);
     if(!route)continue;
     const order=this.coupledChecks?comparePrefixes(g,before,route.path,this.effects,this.refused,left):undefined;
     if(order&&!order.path)continue;
     const path=order?.path??route.path,{expanded}=route,{command:op,edge:{state:future}}=path[0];
     const {relation,inspected}=hypothesis;
     const table=hypothesis.table??g.table;
     const next=readout(table,future.values,relation);
     if(this.counts)this.counts.offers++;
     const proof={law:'contributions',phase:'projection',kind:g.kind,axes:g.axes,
       terms:g.table.map(t=>t.length),relation,hypotheses:this.goals.length,
       target:g.target,observed:before.measures,values:before.values,selected:before.selected,
       goals:hypothesis.result.size,inspected,expanded,remaining:path.length,
       projection:next,projected:future.values,select:future.selected,
       ...choice&&{comparison:choice.proof},
       ...order&&{order:order.contrast},
       ...this.counts&&{contributions:account(table,before.values),lenses:hypothesis.lenses,incomplete:hypothesis.incomplete,shared:!!g.shared},
       ...this.comparisons&&{contrast:control(op,relation,table)},
       ...this.channelTests&&{channels:testChannels({...g,table},before,relation,this.effects,this.refused,left)},
       ...this.programTests&&{assembly:planEvidence(path.map(t=>t.command),{
         initial:before,advance:(s,k)=>this.refused.has(key(s)+'/'+issue(k.command))?
           undefined:operation(g,s,k,this.effects),
         accept:s=>atGoal(s,hypothesis)
       })},
       revised:this.errors,verified:this.confirmed};
     return {command:op.command,op,proof,future,terminal:path.length===1,
       utility:2+Math.log2(1+g.table.length+g.target.filter(v=>v!=null).length+this.confirmed)};
   }
 }
 effect(n,test){
   const t=n&&this.model?.read(n);
   return !!t&&sameSetting(t,test.future)&&equal(t.measures,test.proof.projection);
 }
 observe(s,n,c,credit,test){
   const before=this.current;this.current=undefined;
   if(!before||!this.model)return;
   if(credit){
     if(this.counts&&test?.terminal)this.counts.credit++;
     return {ok:test?.terminal===true,credit};
   }
   const g=this.model,t=n&&g.read(n);
   if(!t){this.goals=[];return {ok:false,registration:false}}
   const count=this.goals.length;
   // An uncredited equality contradicts that proposed objective.
   this.goals=this.goals.filter(h=>equal(t.measures,readout(h.table??g.table,t.values,h.relation))&&
     !atGoal(t,h));
   const removed=count-this.goals.length;
   if(this.counts){
     this.readings.push(t);
     if(!this.goals.length&&this.reviews++<3)this.goals=broadenReadings(g,this.readings,this.counts);
   }
   const op=test?.op??g.controls.find(q=>issue(q.command)===issue(c)&&(q.when==null||q.when===before.selected));
   const matched=!!test&&sameSetting(test.future,t)&&equal(test.proof.projection,t.measures);
   const report={ok:matched&&!test.terminal,observed:t.measures,values:t.values,removed};
   if(!op)return report;
   if(this.counts){
     if(report.ok)this.counts.checked++;
     if(op.select==null&&before.selected===t.selected)
       report.revised=this.effects.learn(g,op,before,t);
   }
   if(report.ok){this.confirmed++;return report}
   if(test)this.errors++;
   // Correct motion can accompany an incorrect predicted victory.
   if(matched)return report;
   if(op.select==null&&before.selected===t.selected&&!sameSetting(before,t)){
     const delta=t.values.map((v,i)=>mod(v-before.values[i],g.table[i].length));
     if(!this.counts){this.effects.set(op,delta);report.revised=delta}
   }else{
     this.refused.add(key(before)+'/'+issue(c));
   }
   return report;
 }
}

// Some controls cost more than one tick or temporarily disarm another.
// Include re-arming and selection in the accepting state and its key.
export function atGoal(state,h){
  if(h.selection!=null&&h.selection!==state.selected)return false;
  if(h.ready?.some(i=>state.disabled?.includes(i)))return false;
  return h.result.has(state.values.join());
}
export function costsOf(op,before){
  const price=op.cost??(op.select!=null&&before.selected!==op.select?op.switchCost:undefined)??1;
  if(!Number.isSafeInteger(price)||price<1)throw Error('Invalid control cost');
  return price;
}
export function orderedEffects(m,s,orders,effects=new Map(),budget=Infinity,refused){
  return orders.map(word=>{
    let state=s,cost=0;
    const path=[];
    for(const op of word){
      if(refused?.has(key(state)+'/'+issue(op.command)))return {possible:false,refused:true,stopped:path.length,cost,path};
      const next=operation(m,state,op,effects);
      if(!next)return {possible:false,stopped:path.length,cost,path};
      cost+=costsOf(op,state);
      if(cost>budget)return {possible:false,exhausted:true,stopped:path.length,cost,path};
      state=next;path.push(state);
    }
    return {possible:true,cost,path,state};
  });
}
// Validate an interchange before treating two local effects as independent.
// A refused edge is scoped to its public departure state. Equal readings
// alone do not preserve the selected control or permission to continue.
export function comparePrefixes(g,before,path,effects,refused,left){
  if(path.length<2)return;
  const [{command:a},{command:b}]=path;
  if(a===b||issue(a.command)===issue(b.command))return;
  const [direct,reverse]=orderedEffects(g,before,[[a,b],[b,a]],effects,left,refused);
  const same=direct.possible&&reverse.possible&&key(direct.state)===key(reverse.state);
  const prefer=same&&reverse.cost<direct.cost;
  const report=({possible,cost,stopped,exhausted,refused})=>({possible,cost,
    ...!possible&&{stopped,reason:exhausted?'budget':refused?'refused':'precondition'}});
  const contrast={direct:report(direct),reverse:report(reverse),same,prefer};
  if(!direct.possible||key(direct.state)!==key(path[1].edge.state))return {contrast};
  if(!prefer)return {contrast,path};
  const replacement=[b,a].map((command,i)=>({command,edge:{state:reverse.path[i],
    cost:costsOf(command,i?reverse.path[0]:before)}}));
  return {contrast,path:replacement.concat(path.slice(2))};
}
export function broadenReadings(model,history,stats){
  const result=[];
  if(!history.length)return result;
  stats.reopened++;
  for(const relation of Object.keys(combine)){
    const fitted=fitSources(model.table,history,(t,v)=>readout(t,v,relation));
    if(!fitted)continue;
    stats.tested+=fitted.stats.tested;
    for(const q of fitted.accepted){
      if(!q.observed)continue;
      const goals=preimages({...model,table:q.state},relation,4000);
      if(!goals?.result.size||history.some(t=>goals.result.has(t.values.join())))continue;
      result.push({relation,...goals,table:q.state,lenses:q.model,incomplete:fitted.stats.cut});
      stats.aligned++;
      if(result.length>=8)return result;
    }
  }
  return result;
}

// A source with a zero reading can have two opposite orientations.
// Test entire plans under all surviving assignments, including the
// information in the first observation, before committing to a path.
export function compareReadings(model,before,goals,left,effects=new Map(),refused=new Set()){
  const modes=goals.map(h=>({state:before,
    advance:(s,i)=>refused.has(key(s)+'/'+issue(model.controls[i].command))?undefined:
      operation(model,s,model.controls[i],effects),
    visible:s=>atGoal(s,h)?true:readout(h.table??model.table,s.values,h.relation),complete:s=>atGoal(s,h)}));
  const paths=new Map();
  for(const hypothesis of goals){
    const route=arrange(model,before,hypothesis,left,effects,refused,Math.floor(30000/goals.length));
    if(!route)continue;
    const commands=route.path.map(t=>model.controls.indexOf(t.command));
    paths.set(JSON.stringify(commands),{hypothesis,route,commands});
  }
  const [best]=deliberate(modes,[...paths.values()].map(t=>t.commands),{remaining:left});
  if(!best)return;
  return {...paths.get(best.key),proof:{agreed:best.success,models:goals.length,paths:paths.size,
    separation:best.info,immediate:best.immediate}};
}
