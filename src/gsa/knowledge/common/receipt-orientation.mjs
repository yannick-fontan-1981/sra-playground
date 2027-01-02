// Lab C. A public answer has two possible interpretations when both
// the world law and the reader of the result may have changed. Keep the
// content question pending until the readings justify the distinction.
function readings(values,requireContrast,g){
  if(!g.spend('formed',8,requireContrast?2:4))return;
  const possible=[];
  for(const left of values)for(const right of values){
    if(requireContrast&&left===right)continue;
    possible.push([left,right]);
  }
  return possible;
}

function compare(answers,interpretations,refs,live,observation,g,opts,remainingQuestions){
  if(!g.spend('constraints',2*live.length*interpretations.length))return;
  const pairs=[];
  for(const [i,table]of interpretations.entries())for(const j of live){
    const value=answers[j];
    if(table[value]===observation)pairs.push({i,j,value});
  }
  if(!g.spend('links',pairs.length,pairs.length))return;
  const remaining=interpretations.filter((_,i)=>pairs.some(t=>t.i===i));
  const kept=[...new Set(pairs.map(t=>t.j))];
  if(!kept.length||kept.length<live.length)
    return {remaining,kept,pairs,offers:[]};
  const offers=[];
  for(const {signal,index}of refs){
    if(!g.spend('comparisons',pairs.length*pairs.length+pairs.length,1))return;
    let conflicts=0,removed=0,residual=0,nominal=0;
    for(const [i,a]of pairs.entries()){
      const first=interpretations[a.i][signal];
      if(first===signal)nominal++;
      for(let j=0;j<i;j++){
        const b=pairs[j];
        if(a.value===b.value)continue;
        conflicts++;
        if(first!==interpretations[b.i][signal])removed++;
        else if(first===signal)residual++;
      }
    }
    if(!g.spend('comparisons',pairs.length*3))return;
    // A constant channel can never distinguish its world variants.
    // Count it once as a failure mode. For an informative channel every
    // distinct law still matters to the next learning opportunity.
    const groups=[new Set(),new Set()];
    for(const {i,j}of pairs){
      const t=interpretations[i];
      const label=opts.rawPairs||t[0]!==t[1]?i+'/'+j:i+'/unknown';
      groups[t[signal]].add(label);
    }
    const loads=groups.map(t=>t.size);
    const peak=Math.max(...loads);
    if(removed&&(!opts.fixedProbe||index===0))
      offers.push({index,signal,removed,conflicts,residual,nominal,loads,peak});
  }
  // Distinguish interpretations with different consequences first.
  // Preserve room to resolve the largest residual branch when a
  // subsequent test can still be issued, otherwise favor continuity.
  const later=opts.learn&&remainingQuestions>1&&!opts.myopic;
  if(opts.fixedOrder)offers.sort((a,b)=>opts.fixedOrder*(a.index-b.index));
  else if(opts.fixedReading)offers.sort((a,b)=>opts.fixedReading*(a.signal-b.signal));
  else offers.sort((a,b)=>b.removed-a.removed||(later?a.peak-b.peak:0)||
    a.residual-b.residual||a.nominal-b.nominal);
  return {remaining,kept,pairs,offers};
}

export function interpret(pending,live,bit,prior,cost,g,trace,opts){
  const {forecast,choice,proposal,anchor}=pending;
  const tables=prior??readings([0,1],opts.bijective,g);
  const refuse=reason=>({reason});
  if(!tables||!g.spend('inspected',forecast.length+tables.length*2))return refuse('reading-budget');
  const possible=pending.calibration==null?tables:tables.filter(t=>t[pending.calibration]===bit);
  const observed=pending.observed??bit;
  const effects=forecast.map(v=>choice.predictions[Number(v)]);
  const references=[];
  for(const index of [0,1])if(anchor[index])
    references.push({index,signal:choice.predictions[index]});
  const slots=Math.min(cost.budget.investigations,Math.floor(cost.budget.probes/proposal.length));
  const q=compare(effects,possible,references,live,observed,g,opts,slots);
  if(!q)return refuse('reading-budget');
  const {remaining,kept,offers,pairs}=q;
  trace.reading={slots,possible,observed,received:bit,remaining,kept,
    calibration:pending.calibration??null,pairs,offers};
  if(!kept.length)return refuse('inconsistent-reader');
  if(kept.length<live.length){
    if(!opts.imposePrior)return {kept,remaining};
    return {kept:live.filter(i=>effects[i]===observed),remaining};
  }
  if(!offers.length)return refuse('unidentified-effect');
  const chosen=offers[0],n=proposal.length;
  if(!cost.budget.investigations||cost.budget.probes<n)return refuse('reading-limit');
  if(!g.spend('links',n+1)||!g.spend('formed',n,1))return refuse('reading-budget');
  const issued=proposal.slice();
  issued[choice.slot]=anchor[chosen.index];
  trace.reading.requested=chosen.signal;
  if(opts.withoutCheck)return refuse('unverified-direction');
  cost.budget.investigations--;
  cost.budget.probes-=n;
  return {remaining,pending:{...pending,calibration:chosen.signal,observed},issued};
}
