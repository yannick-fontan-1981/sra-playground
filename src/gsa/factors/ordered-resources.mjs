// The head of one ordered collection can remove a competing head,
// both can be consumed, or neither ordering may be justified.
// A set or histogram would lose the identities that survive a round.
export function reduceFront(left,right,rel,mode={}){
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
 return {left:left.slice(i),right:right.slice(j)};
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
   const key=i+'/'+queue.join(',');
   if(seen.has(key))return;
   const {right,supply}=stages[i];
   const out=reduceFront(queue,right,rel,mode);
   if(!out?.left.length||out.right.length)return;
   const prefix={i,queue,right,survivors:out.left};
   if(i===stages.length-1)return [{...prefix,add:[]}];
   const add=[];
   function augment(){
     if(add.length===supply){
       const tail=visit(i+1,out.left.concat(add));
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
