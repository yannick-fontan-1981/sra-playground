// One episode. Search never gets an extension for learning or review.
// A branch is an instantiated alternative, including those discarded.
export const limits=Object.freeze({search:60000,walks:8,edges:300000,investigations:4,
  probes:12,tests:12288});
export function account(budget=limits){
  const spent=Object.fromEntries(Object.keys(limits).map(k=>[k,0]));
  let branches=0,peak=0,calls=0;
  const report=()=>({spent:{...spent},calls,branches,peak});
  return {
    start(){branches=0;calls++},
    debit(amount){
      const next=branches+(amount.branches??0);
      if(next>32)throw Error('Too many live alternatives');
      for(const [k,v]of Object.entries(amount)){
        if(!Number.isSafeInteger(v)||v<0)throw Error('Invalid charge');
        if(k==='branches')continue;
        if(!Object.hasOwn(limits,k)||spent[k]+v>Math.min(limits[k],budget[k]??0))
          throw Error('Exceeded '+k);
      }
      for(const [k,v]of Object.entries(amount))if(k!=='branches')spent[k]+=v;
      peak=Math.max(peak,branches=next);
    },
    report
  };
}
