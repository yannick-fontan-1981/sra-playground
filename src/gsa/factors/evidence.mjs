// Outcomes of simultaneous predictions must be read against the same
// history. Count each sign at most once per observation and context,
// even if many objects share the same support.
export class Evidence{
  counts=new Map();
  estimate(key,prior){
    if(typeof prior!=='number'||!(prior>=0&&prior<=1))throw Error('Invalid prior');
    const {yes,no,ref}=this.counts.get(key)??{yes:0,no:0};
    return {key,prior,yes,no,ref,value:(prior+yes)/(1+yes+no)};
  }
  resolve(forecast,truth,ref){
    if(!forecast||typeof truth!=='boolean')return;
    this.resolveTogether([{forecast,truth}],ref);
  }
  resolveTogether(outcomes,ref){
    const updates=new Map();
    for(const {forecast,truth} of outcomes){
      if(!forecast||typeof truth!=='boolean')continue;
      const {key,yes,no}=forecast;
      const previous=this.counts.get(key);
      if((previous?.yes??0)!==yes||(previous?.no??0)!==no)throw Error('Previous result already consumed');
      const next=updates.get(key)??{yes,no,ref};
      if(truth)next.yes=yes+1;
      else next.no=no+1;
      updates.set(key,next);
    }
    for(const [k,v] of updates)this.counts.set(k,v);
  }
}
