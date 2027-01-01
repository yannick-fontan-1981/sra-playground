// Accounting for the work BEFORE a forecast or physical search. All debits
// go to the host account. The counters here are not a second allowance.
export function generation(cost,tag){
  const stats={tag,inspected:0,links:0,comparisons:0,constraints:0,formed:0,
    rejected:0,invalidations:0,hits:0,peak:0,frontier:0,cuts:[],start:cost.available};
  function cut(reason){
    if(!stats.cuts.includes(reason))stats.cuts.push(reason);
    return false;
  }
  function spend(key,n=1,branches=0){
    if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(branches)||branches<0||
      !Object.hasOwn(stats,key)||typeof stats[key]!=='number')throw Error('Uncounted generation');
    if(!cost.assess(branches,n))return cut('account');
    stats[key]+=n;
    return true;
  }
  function held(n){
    stats.peak=Math.max(stats.peak,n);
  }
  return {stats,cut,spend,held};
}
