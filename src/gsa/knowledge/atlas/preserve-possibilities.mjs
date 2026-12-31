// Counterfactual affordability is relative to a proposed schedule.
// An estimate with no supporting schedule is unknown, never a veto.
// Rows are alternatives, columns are still possible situations.
function invoke(q,term,args){
  const values=Object.fromEntries(Object.entries(args).map(([k,v])=>[term+'#'+k,v]));
  return q.ask(term,values,'preserve-opportunities').value;
}
const finite=n=>Number.isSafeInteger(n)&&n>=0;

export function preservePossibilities(available,baseline,alternatives,q){
  if(!finite(available)||!baseline?.length||!alternatives?.length||
    alternatives.some(a=>a.length!==baseline.length))return;
  const cells=[baseline,...alternatives].flat();
  if(cells.length>128)return;
  const known=cells.map(c=>c&&finite(c.price)&&finite(c.remaining));
  const args={costs:cells.map((c,i)=>known[i]?c.price:0),
    fallbackCosts:cells.map((c,i)=>known[i]?c.remaining:0),available,reserve:0};
  const viable=q?q.ask('opportunity.permitted',{'opportunity.costs':args.costs,
    'opportunity.fallback':args.fallbackCosts,'opportunity.available':available,
    'opportunity.reserve':0},'preserve-opportunities').value:
    cells.flatMap((c,i)=>known[i]&&c.price+c.remaining<=available?[i]:[]);
  if(!viable)return;
  const paid=new Set(viable.filter(i=>known[i]));
  const width=baseline.length;
  const kept=baseline.flatMap((_,i)=>paid.has(i)?[i]:[]);
  const uncertainty=[],gains=[],losses=[];
  for(const [j,row]of alternatives.entries()){
    const offset=(j+1)*width;
    uncertainty.push(row.flatMap((_,i)=>known[i+offset]?[]:[i]));
    losses.push(row.flatMap((_,i)=>known[i+offset]?[i]:[]));
    gains.push(row.flatMap((_,i)=>paid.has(i+offset)?[i]:[]));
  }
  const violations=q?invoke(q,'mobilization.protection.veto',{losses,gains,protected:kept,mandatory:[]}):
    losses.map((row,j)=>row.filter(i=>kept.includes(i)&&!gains[j].includes(i)));
  if(!violations)return;
  return {kept,choices:violations.map((lost,i)=>({lost,open:gains[i],uncertain:uncertainty[i]}))};
}
