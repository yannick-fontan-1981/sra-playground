// A repeated *visible* transition through another command can invalidate
// the belief that a new command produced a new effect. No equivalence of
// hidden states or future returns follows. Never suppress a command here.
export function transitions(){
  const seen=new Map();
  return function record(from,command,to,index){
    if(from===to) return;
    if(!seen.has(from)) seen.set(from,new Map());
    const destinations=seen.get(from);
    if(!destinations.has(to)) destinations.set(to,{command,index});
    const prior=destinations.get(to);
    if(prior.command!==command) return {earlier:prior.index,now:index,commands:[prior.command,command]};
  };
}
