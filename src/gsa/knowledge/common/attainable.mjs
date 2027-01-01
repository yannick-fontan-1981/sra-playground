// Materialize the consequences of hypotheses only when their evidence
// can still change the conclusion. The key is independent of realization.
// A failed realization opens the next grade. A cut proves nothing.
// Never break a partially examined tie by the order of enumeration.
export function attainable(candidates,{cost,grade,charge,realize,reserve=0,exhaustive=false}){
  const stats={submitted:candidates.length,opened:0,complete:0,skipped:0,classes:0,examined:0};
  const fail=()=>({stats,cut:true});
  if(!Number.isSafeInteger(reserve)||reserve<0)throw Error('Invalid reserve');
  if(!cost.assess(0,2*candidates.length))return fail();
  const byGrade=Map.groupBy(candidates,grade);
  const ranks=[...byGrade.keys()];
  if(!ranks.every(Number.isFinite))throw Error('Non-numeric evidence');
  if(!cost.assess(0,ranks.length*ranks.length))return fail();
  stats.classes=ranks.length;
  ranks.sort((a,b)=>b-a);
  let admitted=[],score=null;
  for(const k of ranks){
    if(score!==null&&!exhaustive)break;
    const tier=byGrade.get(k);
    // Pay the entire tier or suspend the decision before opening it.
    if(tier.length>cost.available-reserve)return fail();
    const bill=tier.reduce((s,c)=>{
      const amount=charge(c);
      if(!Number.isSafeInteger(amount)||amount<0||!Number.isSafeInteger(s+amount))
        throw Error('Unbounded realization');
      return s+amount;
    },0);
    if(!cost.assess(tier.length,bill))return fail();
    stats.examined++;
    stats.opened+=tier.length;
    const supported=[];
    for(const entry of tier){
      const value=realize(entry);
      if(value!=null)supported.push({entry,value});
    }
    stats.complete+=supported.length;
    if(score===null&&supported.length){
      admitted=supported;
      score=k;
    }
  }
  stats.skipped=stats.submitted-stats.opened;
  return {admitted,score,stats};
}
