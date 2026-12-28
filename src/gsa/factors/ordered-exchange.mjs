import {sameSequence as same} from './collections.mjs';
import {comparisons,inventories} from './precedence-table.mjs';
import {reduceFront,provision,optimizeQueues,addUnit,examineSuffix} from './ordered-resources.mjs';
import {predictVerb} from './syntax.mjs';
import {contains} from './scene.mjs';

const options=[{}, {reverse:true}, {consume:true}, {tie:'keep'}, {tie:'yield'}];
function compose(model,budget,surviving,improve){
 const {stages}=model.display;
 const {rel,names,controls}=model.legend;
 const cost=stages.reduce((k,t)=>k+1+t.supply,0);
 if(cost>budget)return;
 const choice=names.map((_,i)=>i);
 for(const mode of surviving){
   const result=provision(stages,rel,choice,mode);
   if(!result)continue;
   const optimum=improve&&optimizeQueues(stages,rel,choice,mode,result);
   const path=[];
   for(const {queue,i,right,survivors,add}of optimum?.plan??result.plan){
     const terminal=i===stages.length-1;
     path.push({phase:'reduce',command:{d:5},i,before:{left:queue,right},after:{left:survivors,right:[]},next:i,terminal});
     for(const [j,k]of add.entries()){
       const a=addUnit(survivors,add.slice(0,j),mode);
       const next=i+Number(j===add.length-1);
       path.push({phase:'supply',command:{d:6,p:controls[k].point},i,before:{left:a,right:[]},
         after:{left:addUnit(a,[k],mode),right:next===i?[]:stages[next].right},next,terminal:false});
     }
   }
   const comparisons=model.audit?examineSuffix(optimum?.plan??result.plan,rel,mode):undefined;
   return {path,mode,tried:result.tried,analysis:optimum?.analysis,comparisons};
 }
}
const match=(a,b)=>same(a.left,b.left)&&same(a.right,b.right);
export class OrderedExchange{
 constructor(reference,memory,abilities={}){
   this.improve=abilities.residualTests;
   this.reference=reference;this.memory=memory;
   this.modes=options.slice();
   if(abilities.stockLaws){
     for(const variant of [{tail:true},{otherTail:true},{tail:true,otherTail:true},{supplyFirst:true}]){
       for(const m of options)this.modes.push({...variant,...m});
     }
     this.metrics=abilities.stockCounts;
   }
   this.boundary();
 }
 boundary(){
   this.previous=undefined;
   this.parsed=this.retired=false;
   this.model=this.route=this.retry=this.resume=undefined;
   this.hits=0;
 }
 setup(s,menu,left){
   if(this.parsed||!menu.includes(5)||!menu.includes(6))return;
   this.parsed=true;
   const views=[...comparisons(s,this.reference)].sort((a,b)=>b.channel.value-a.channel.value);
   for(const legend of views){
     const display=inventories(s,legend);
     if(!display||display.stages.slice(0,-1).some(t=>!t.supply))continue;
     const model={display,legend,audit:!!this.metrics};
     const route=compose(model,left,this.modes,this.improve);
     if(!route)continue;
     this.model=model;this.route=route;return;
   }
 }
 propose(s,menu,left){
   this.setup(s,menu,left);
   const current=this.route?.path[0];
   if(!current||this.retired||!menu.includes(current.command.d)||this.route.path.length>left)return;
   const {display,legend}=this.model,{channel,rel}=legend;
   if(!match(display.read(s,current.i),current.before))return;
   const previous=this.previous;
   const verb=predictVerb(this.memory,menu,previous,current.phase==='reduce');
   const fit=verb?.name===(current.command.d===5?'activate':'point')?verb.advantage:0;
   const evidence=Math.log2(1+display.stages.length)+Math.log2(1+this.hits);
   const utility=1+evidence+channel.value+fit;
   const {i,terminal,command,phase,after,next,before}=current;
   const proof={law:'order',phase,stage:i,relation:rel,channel,expected:after,before,next,
     mode:this.route.mode,tried:this.route.tried,terminal,remaining:this.route.path.length,
     ...!this.hits&&this.route.analysis&&{residuals:this.route.analysis},
     ...!this.hits&&this.route.comparisons&&{reordering:this.route.comparisons},
     compatible:this.modes.length,verb,confirmed:this.hits};
   return {command,proof,terminal,utility};
 }
 effect(n,trial){
   if(!this.model)return false;
   const {expected,next}=trial.proof;
   return match(this.model.display.read(n,next),expected);
 }
 recovery(b,initial){
   if(!this.retry||!b.canReset||b.left<=this.retry.path.length)return;
   this.resume=this.retry;this.retry=undefined;
   return {host:'reset',before:initial,rationale:'a rejected precedence law leaves a testable alternative',
     question:{surviving:this.modes.length,remaining:this.resume.path.length}};
 }
 restored(){this.previous=undefined}
 observe(s,n,c,credit,trial){
   const t=this.route?.path[0];
   if(!t||this.retired)return;
   const {display,legend}=this.model;
   if(!trial&&(t.command.d!==c.d||t.command.p&&
       !legend.controls.some(a=>a.point===t.command.p&&c.p&&contains(a.bbox,c.p)))){
     if(credit||!n||!match(display.read(n,t.i),t.before))this.retired=true;
     return;
   }
   this.previous=c.d;
   const after=!credit&&n?display.read(n,t.next):undefined;
   const ok=credit?t.terminal:!!after&&!t.terminal&&match(after,t.after);
   let removed=0;
   if(t.phase==='reduce'){
     const valid=this.modes.filter(mode=>{
       const result=reduceFront(t.before.left,t.before.right,legend.rel,mode);
       if(!result)return false;
       if(credit)return t.terminal&&!!result.left.length;
       if(t.terminal)return !result.left.length;
       if(!after)return false;
       return result.left.length?match(result,after):match(after,display.stages[0]);
     });
     if(valid.length){removed=this.modes.length-valid.length;this.modes=valid}
     if(this.metrics&&trial){
       this.metrics.reductions++;
       this.metrics.removed+=removed;
       if(t.phase==='reduce'&&(this.route.mode.tail||this.route.mode.otherTail||this.route.mode.supplyFirst))this.metrics.reversed++;
     }
   }
   if(ok){this.route.path.shift();this.hits++}
   else{
     this.retired=true;
     if(removed&&!this.modes.includes(this.route.mode))this.retry=compose(this.model,Infinity,this.modes,this.improve);
   }
   return {ok,removed,after,compatible:this.modes.length};
 }
}
