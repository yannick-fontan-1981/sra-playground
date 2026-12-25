// Track roles rather than locations. A demand can be protected while a
// different demand changes, even when there is just one shared command.
// Optional service labels distinguish merely waiting from actually opening
// a passage. The latter still requires independent observational evidence.
export function protectedIntervals(states,service){
  if(!states.length)return [];
  const held=[];
  for(let j=0;j<states[0].length;j++){
    for(let start=0;start+1<states.length;start++){
      const k=states[start][j];
      if(k==null||start&&k===states[start-1][j])continue;
      let end=start;
      while(end+1<states.length&&states[end+1][j]===k)end++;
      if(end===start)continue;
      const varied=states.slice(start,end).some((p,i)=>p.some((v,t)=>v!==states[start+i+1][t]));
      if(!varied)continue;
      const h={j,k,start,end,return:!!start&&end+1<states.length&&states[end+1][j]===states[start-1][j]};
      if(service)h.uses=states.slice(start,end).flatMap((s,i)=>service(j,k,s,states[start+i+1],start+i)??[]);
      held.push(h);
    }
  }
  return held;
}
