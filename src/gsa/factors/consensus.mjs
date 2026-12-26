// An unresolved joint goal generally admits a distribution of useful
// assignments. A command can prepare several of them, even while it
// temporarily extinguishes a response. Value discriminatory probes on
// their paths and discount a return to an already sampled assignment.
const count=state=>{
 let n=0;
 for(let v=state;v;v&=v-1)n++;
 return n;
};
export function compromise(all,here,seen,left){
 const open=all.filter(t=>!seen.has(t.state)&&count(t.state^here)<=left);
 if(!open.length)return;
 const plausible=open.filter(t=>!t.impossible);
 const alternatives=plausible.length?plausible:open;
 const weights=alternatives.map(v=>v.joint/count(v.state^here));
 const total=weights.reduce((a,b)=>a+b,0);
 if(!total)return;
 const certain=alternatives.filter(t=>t.complete&&t.joint===1);
 if(certain.length){
   certain.sort((a,b)=>count(a.state^here)-count(b.state^here));
   return {target:certain[0],known:true};
 }
 const near=all.filter(t=>count(t.state^here)===1);
 let best;
 for(const x of near){
   const bit=x.state^here;
   const support=alternatives.map((t,j)=>((t.state^here)&bit)?weights[j]/total:0);
   const overlap=support.reduce((a,b)=>a+b,0);
   if(!overlap)continue;
   const vote=Math.max(...support);
   const information=x.gates.reduce((z,t)=>z+(t.explicit?0:t.p*(1-t.p)*4),0)/x.gates.length;
   const value=overlap+vote+(!seen.has(x.state)?x.joint+information/2:0);
   if(!best||value>best.value){
     best={value,overlap,information,first:x,target:alternatives[support.indexOf(vote)]};
   }
 }
 if(best?.first&&seen.has(best.first.state)){
   // Repeated visits may be useful inside a plan. To prevent loops,
   // follow the closest untested member of the preferred group.
   const nearest=alternatives.slice().sort((a,b)=>count(a.state^here)-count(b.state^here))[0];
   const fresh=near.some(t=>!seen.has(t.state));
   if(fresh)return;
   return {target:nearest};
 }
 return best;
}
