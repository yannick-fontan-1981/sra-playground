import {modulo as mod} from './collections.mjs';
import {indicators} from './linked-indicators.mjs';
// Learn a common readout from independent finite variables. Each setting
// contributes a vector. One command can change multiple coordinates,
// including ones whose outputs already agree with the current objective.
import {firstGoal} from './search.mjs';
import {planEvidence} from './plan-tests.mjs';
import {informativePair,compareChannels} from './controlled-pairs.mjs';
import {allChoices} from './balance.mjs';
import {contours} from './sampled-contours.mjs';

const equal=(u,v)=>v!=null&&u.length===v.length&&u.every((x,i)=>x===v[i]);
const key=s=>[s.selected,...s.values].join();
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
 if(op.when!=null&&op.when!==state.selected)return;
 const selected=op.select??state.selected;
 const delta=effects.get(op)??op.delta;
 const values=delta?state.values.map((v,i)=>mod(v+delta[i],model.table[i].length)):state.values;
 if(!keepFixed&&selected===state.selected&&equal(values,state.values))return;
 return {values,selected};
}
export function arrange(model,initial,goal,left,effects=new Map(),refused=new Set()){
 const commands=model.controls.map(op=>({command:op,project(s){
   const t=operation(model,s,op,effects);
   if(t&&!refused.has(key(s)+'/'+issue(op.command)))return {state:t};
 }}));
 const solved=s=>goal.result.has(s.values.join());
 if(solved(initial))return;
 const out=firstGoal(solved).search(initial,commands,
   {limit:30000,remaining:left,identify:key});
 if(!out.paths.length)return;
 const path=out.paths[0].path;
 return {path,expanded:out.expanded};
}
// Commands are observable. The phase-dependent operator that realizes
// one of them can be different on each side of a comparison.
export function testChannels(model,before,relation,effects,refused,remaining){
 const applicable=(s,op)=>(op.when==null||op.when===s.selected)&&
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
 constructor(options={}){this.channelTests=options.sharedChannelTests;this.comparisons=options.comparisons;this.programTests=options.programTests;this.boundary()}
 boundary(){
   this.model=this.current=undefined;this.tested=false;this.effects=new Map();
   this.refused=new Set();this.goals=[];this.confirmed=0;this.errors=0;
 }
 propose(s,menu,left){
   if(!this.tested){
     this.tested=true;
     this.model=contours(s,menu)??indicators(s,menu);
     if(this.model){
       const t=this.model.read(s);
       if(t)this.goals=explain(this.model,t);
     }
   }
   const g=this.model;
   if(!g||!this.goals.length)return;
   const before=this.current=g.read(s);
   if(!before)return;
   const control=(p,relation)=>{
     const candidates=g.controls.filter(t=>t!==p);
     const choice=informativePair(before,p,candidates,{
       apply:(s,t)=>operation(g,s,t,this.effects),
       identify:t=>[t.selected,t.values],view:t=>readout(g.table,t.values,relation),
       terminal:t=>satisfied(g.target,readout(g.table,t.values,relation))
     });
     if(choice)return {a:p.command,b:choice.b.command,proof:choice.proof};
   };
   for(const hypothesis of this.goals){
     const route=arrange(g,before,hypothesis,left,this.effects,this.refused);
     if(!route)continue;
     const {path,expanded}=route,{command:op,edge:{state:future}}=path[0];
     const {relation,inspected}=hypothesis;
     const next=readout(g.table,future.values,relation);
     const proof={law:'contributions',phase:'projection',kind:g.kind,axes:g.axes,
       terms:g.table.map(t=>t.length),relation,hypotheses:this.goals.length,
       target:g.target,observed:before.measures,values:before.values,selected:before.selected,
       goals:hypothesis.result.size,inspected,expanded,remaining:path.length,
       projection:next,projected:future.values,select:future.selected,
       ...this.comparisons&&{contrast:control(op,relation)},
       ...this.channelTests&&{channels:testChannels(g,before,relation,this.effects,this.refused,left)},
       ...this.programTests&&{assembly:planEvidence(path.map(t=>t.command),{
         initial:before,advance:(s,k)=>this.refused.has(key(s)+'/'+issue(k.command))?
           undefined:operation(g,s,k,this.effects),
         accept:s=>hypothesis.result.has(s.values.join())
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
   if(credit)return {ok:test?.terminal===true,credit};
   const g=this.model,t=n&&g.read(n);
   if(!t){this.goals=[];return {ok:false,registration:false}}
   const count=this.goals.length;
   // An uncredited equality contradicts that proposed objective.
   this.goals=this.goals.filter(h=>equal(t.measures,readout(g.table,t.values,h.relation))&&
     !h.result.has(t.values.join()));
   const op=test?.op??g.controls.find(q=>issue(q.command)===issue(c)&&(q.when==null||q.when===before.selected));
   const matched=!!test&&sameSetting(test.future,t)&&equal(test.proof.projection,t.measures);
   const report={ok:matched&&!test.terminal,observed:t.measures,values:t.values,removed:count-this.goals.length};
   if(!op)return report;
   if(report.ok){this.confirmed++;return report}
   if(test)this.errors++;
   // Correct motion can accompany an incorrect predicted victory.
   if(matched)return report;
   if(op.select==null&&before.selected===t.selected&&!sameSetting(before,t)){
     const delta=t.values.map((v,i)=>mod(v-before.values[i],g.table[i].length));
     this.effects.set(op,delta);report.revised=delta;
   }else{
     this.refused.add(key(before)+'/'+issue(c));
   }
   return report;
 }
}
