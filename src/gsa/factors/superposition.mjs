import {indicators} from './linked-indicators.mjs';
// Learn a common readout from independent finite variables. Each setting
// contributes a vector. One command can change multiple coordinates,
// including ones whose outputs already agree with the current objective.
import {alternatives} from './search.mjs';
import {contours} from './sampled-contours.mjs';

const mod=(k,n)=>(k%n+n)%n;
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

// Invert the measurements before planning. Suffix bounds reject a
// partial assignment only if no remaining contribution can compensate.
export function preimages({table,target},relation,limit=70000){
 const lower=[target.map(()=>0)],upper=[target.map(()=>0)];
 const f=combine[relation];
 for(const unit of table.slice().reverse()){
   lower.unshift(lower[0].map((v,i)=>v+Math.min(...unit.map(u=>u[i]))));
   upper.unshift(upper[0].map((v,i)=>v+Math.max(...unit.map(u=>u[i]))));
 }
 const result=new Set(),q=[];
 let inspected=0;
 function visit(i,values){
   if(++inspected>limit)return;
   if(target.some((n,j)=>n!=null&&(f(lower[i][j]+values[j])>n||f(upper[i][j]+values[j])<n)))return;
   if(i===table.length){result.add(q.join());return}
   for(const [k,vector]of table[i].entries()){
     q.push(k);visit(i+1,values.map((x,j)=>x+vector[j]));q.pop();
     if(inspected>limit)return;
   }
 }
 visit(0,target.map(()=>0));
 if(inspected<=limit)return {result,inspected};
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
export function operation(model,state,op,effects){
 if(op.when!=null&&op.when!==state.selected)return;
 const selected=op.select??state.selected;
 const delta=effects.get(op)??op.delta;
 const values=delta?state.values.map((v,i)=>mod(v+delta[i],model.table[i].length)):state.values;
 if(selected===state.selected&&equal(values,state.values))return;
 return {values,selected};
}
export function arrange(model,initial,goal,left,effects=new Map(),refused=new Set()){
 const commands=model.controls.map(op=>({command:op,project(s){
   const t=operation(model,s,op,effects);
   if(t&&!refused.has(key(s)+'/'+issue(op.command)))return {state:t};
 }}));
 let met=false;
 const solved=s=>goal.result.has(s.values.join());
 if(solved(initial))return;
 const out=alternatives(initial,commands,[{holds:s=>solved(s)&&(met=true),charge:a=>a,worth:()=>0}],
   {limit:30000,remaining:left,identify:key,complete:()=>met});
 if(!out.paths.length)return;
 const path=out.paths[0].path;
 return {path,expanded:out.expanded};
}
export class Contributions{
 constructor(){this.boundary()}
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
