// The head of one ordered collection can remove a competing head,
// both can be consumed, or neither ordering may be justified.
// A set or histogram would lose the identities that survive a round.
import {reserveRoles} from './material-flow.mjs';
export function eligible(left,stage){
 if(left.length<(stage.minimum??1))return false;
 if(!stage.roles?.length)return true;
 const r=reserveRoles(left,stage.roles,(unit,role)=>Array.isArray(role)?role.includes(unit):role===unit);
 return r.status==='reserved'?true:r.status==='unknown'?undefined:false;
}
export function addUnit(left,add,mode){
 return mode?.supplyFirst?add.slice().reverse().concat(left):left.concat(add);
}
export function reduceFront(left,right,rel,mode={}){
 if(mode.tail)left=left.slice().reverse();
 if(mode.otherTail)right=right.slice().reverse();
 let i=0,j=0;
 const beats=(a,b)=>rel.some(([x,y])=>mode.reverse?y===a&&x===b:x===a&&y===b);
 while(i<left.length&&j<right.length){
   const a=left[i],b=right[j];
   if(a===b){
     if(mode.tie!=='keep')i++;
     if(mode.tie!=='yield')j++;
   }else{
     const u=beats(a,b),v=beats(b,a);
     if(u===v)return;
     if(u)j++;else i++;
     if(mode.consume){if(u)i++;else j++}
   }
 }
 return {left:mode.tail?left.slice(i).reverse():left.slice(i),
   right:mode.otherTail?right.slice(j).reverse():right.slice(j)};
}
// Backtrack over typed replenishments. Cache a failed continuation
// only by the pending suffix and the stage of the observed chain.
export function provision(stages,rel,choices,mode={},limit=60000){
 if(stages.some(t=>!Number.isSafeInteger(t.supply)||t.supply<0)||
    stages.reduce((n,t)=>n+t.supply+1,0)>Math.min(limit,512))return;
 const seen=new Set();
 let tried=0;
 function visit(i,queue){
   if(++tried>limit)return;
   const key=JSON.stringify([i,queue]);
   if(seen.has(key))return;
   const {right,supply}=stages[i];
   const out=reduceFront(queue,right,rel,mode);
   if(!out||out.right.length||!eligible(out.left,stages[i]))return;
   const prefix={i,queue,right,survivors:out.left};
   if(i===stages.length-1)return [{...prefix,add:[]}];
   const add=[];
   function augment(){
     if(add.length===supply){
       const tail=visit(i+1,addUnit(out.left,add,mode));
       if(tail)return [{...prefix,add:add.slice()},...tail];
       return;
     }
     for(const k of choices){
       add.push(k);
       const done=augment();
       add.pop();
       if(done||tried>=limit)return done;
     }
   }
   const result=augment();
   if(!result)seen.add(key);
   return result;
 }
 if(!stages.length||!choices.length)return;
 const plan=visit(0,stages[0].left);
 if(plan)return {plan,tried};
}

import {residuals,replayResidual,traceDifference} from './residuals.mjs';

// Identify an allocation separately from the quota authorizing the next
// operation. Each path is an ordered word. The reduced queue is generally
// neither a bag nor a sufficient description without the pending stage.
export function optimizeQueues(stages,rel,choices,mode,prior,options){
 if(!prior?.plan?.length)return;
 const initial={i:0,left:stages[0].left,pending:0};
 const dag=residuals({
   initial,terminal:t=>t.end,
   choices:t=>t.pending?choices:['reduce'],
   step(t,op){
     const {i,left,pending}=t;
     if(pending)return {i:i+Number(pending===1),left:addUnit(left,[op],mode),pending:pending-1};
     const {right,supply}=stages[i],v=reduceFront(left,right,rel,mode);
     if(!v)return;
     const admitted=eligible(v.left,stages[i]);
     if(admitted==null)return;
     if(!admitted)return {end:{won:false}};
     if(i===stages.length-1)return {end:{won:true,value:v.left.length}};
     return {i:i+Number(!supply),left:v.left,pending:supply};
   }
 },options);
 if(dag.incomplete||!dag.root.best)return;
 const original=prior.plan.flatMap(t=>['reduce',...t.add]);
 const before=replayResidual(dag.root,original);
 if(!before.end?.won||dag.moves.length!==original.length||dag.report.value<before.end.value)return;
 const changed=dag.report.value>before.end.value;
 const moves=changed?dag.moves:original;
 const actual=replayResidual(dag.root,moves),plan=[],variants=[];
 for(const [k,op]of moves.entries()){
   const state=actual.path[k].state;
   if(op==='reduce'){
     const {i,left}=state;
     const result=reduceFront(left,stages[i].right,rel,mode);
     plan.push({i,queue:left,right:stages[i].right,survivors:result.left,add:[]});
     continue;
   }
   plan.at(-1).add.push(op);
   const other=choices.map(a=>{
     const order=moves.with(k,a),candidate=replayResidual(dag.root,order);
     const difference=traceDifference(actual,candidate);
     const node=actual.path[k+1],alt=candidate.path[k+1];
     return {choice:a,possible:!!alt.best,value:alt.best?.value,
       equivalent:node.class===alt.class,sameWinners:node.credit===alt.credit,difference};
   });
   const deleted=replayResidual(dag.root,moves.toSpliced(k,1));
   const swap=state.pending>1&&op!==moves[k+1]?
     traceDifference(actual,replayResidual(dag.root,moves.with(k,moves[k+1]).with(k+1,op))):undefined;
   variants.push({k,other,omit:deleted.blocked,swap});
 }
 return {plan,analysis:{...dag.report,changed,previous:before.end.value,original,moves,variants}};
}

// Compare two equal-length histories through a common, specified suffix.
// A common count is not an equivalence. Rejoining has to be exact unless
// all remaining dependencies are known to have expired.
export function separation(a,b,suffix,rel,mode={}){
 const trace=[];
 for(const [i,t] of suffix.entries()){
   if(JSON.stringify(a)===JSON.stringify(b))return {trace,rejoined:i};
   const compare=left=>{
     const r=reduceFront(left,t.right,rel,mode);
     if(!r)return;
     const valid=eligible(r.left,t);
     if(valid==null)return;
     return {valid:valid&&!r.right.length,next:addUnit(r.left,t.add??[],mode)};
   };
   const u=compare(a),v=compare(b);
   if(!u||!v)return {trace,unknown:i};
   trace.push([u,v]);
   if(u.valid!==v.valid)return {trace,different:i};
   if(!u.valid)return {trace,bothBlocked:i};
   a=u.next;b=v.next;
 }
 return JSON.stringify(a)===JSON.stringify(b)?{trace,rejoined:suffix.length}:
   {trace,open:true};
}
export function examineSuffix(plan,rel,mode,limit=64){
 const tests=[];
 for(const [i,step]of plan.entries()){
   const a=step.queue;
   for(let j=1;j<a.length;j++){
     if(a[j-1]===a[j])continue;
     if(tests.length>=limit)return {tests,cut:true};
     const b=a.slice();[b[j-1],b[j]]=[b[j],b[j-1]];
     const {trace,...status}=separation(a,b,plan.slice(i),rel,mode);
     tests.push({i,j,...status,compared:trace.length});
   }
 }
 return {tests,cut:false};
}
