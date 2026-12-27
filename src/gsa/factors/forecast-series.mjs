// A projection about material state and a projection about expenditure
// answer different questions. A completed objective can coincide with the
// last available opportunity. Keep the two causes of an interruption apart.
export function windowOf(agent){
  const reading=agent?.forecast();
  if(!reading)return;
  const {ticks,hits}=agent.best;
  const {remaining,minimum,maximum}=reading;
  return {remaining,duration:ticks+remaining,minimum,maximum,hits};
}
export function series(start,commands,{advance,complete,opening,time,lateCredit=false}){
  const steps=[];
  let state=start,left=time?.remaining;
  for(const action of commands){
    const next=advance(state,action);
    const due=left!=null&&--left===0;
    const reached=!!next&&complete(next);
    const credit=reached&&!(due&&lateCredit);
    const hazard=!next;
    const restart=!credit&&(hazard||due);
    state=restart?opening:next;
    steps.push({state,credit,due,hazard,restart});
    if(credit)break;
    if(restart)left=time?.duration;
  }
  return steps;
}
