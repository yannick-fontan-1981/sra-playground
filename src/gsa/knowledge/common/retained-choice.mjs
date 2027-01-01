// When an observation changes a preferred intervention, a larger
// average coverage need not preserve an earlier feasible outcome.
// Only compare the surviving forecasts, never their true identities.
export function supportedChange(rows,alive,before,after,meter){
  if(!alive.length||before==null||after==null)return {admitted:false,reason:'unknown'};
  let gained=0,lost=0;
  for(const index of alive){
    meter.debit({tests:1,edges:2});
    const old=rows[index]?.[before],next=rows[index]?.[after];
    if(typeof old!=='boolean'||typeof next!=='boolean')return {admitted:false,reason:'unknown'};
    if(next&&!old)gained++;
    if(old&&!next)lost++;
  }
  return {admitted:gained>0&&!lost,gained,lost,reason:lost?'incompatible':gained?'extends':'same'};
}
