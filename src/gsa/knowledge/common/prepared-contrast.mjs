// Productive interventions can agree now and still create a later
// distinction. The domain proposes legal prefixes (including the empty
// one), projects their effects and enumerates possible continuations.
// The relative merit of each resulting observation is decided here.
// An undefined expansion means unpaid work: never use a partial search.
function prefer(a,b){
  if(!b)return true;
  if(a.advantage!==b.advantage)return a.advantage>b.advantage;
  if(a.distinct!==b.distinct)return a.distinct>b.distinct;
  if(a.common!==b.common)return a.common>b.common;
  if(a.risk!==b.risk)return a.risk<b.risk;
  return a.switches<b.switches;
}
export function prepareContrast({starts,project,forecast}){
  let best,considered=0;
  for(const start of starts){
    const stage=project(start);
    if(stage===undefined)return;
    if(!stage)continue;
    for(const candidate of stage.continuations){
      const row=forecast(stage,candidate);
      if(row===undefined)return;
      if(!row)continue;
      considered++;
      const distinct=new Set(row.possibility).size;
      if(distinct<2||row.advantage<=0)continue;
      const prospect={first:row.first,second:row.second,distinct,...row};
      if(prefer(prospect,best))best=prospect;
    }
  }
  if(best)return {best,considered};
}

// Values are observable outcomes, one per live interpretation. Choices
// are projected acceptances, not truth labels. A split solely between
// readings leading to the same choice creates no additional coverage.
export function contingentChoices(choices,observations){
  if(!choices.length||choices.length!==observations.length)return;
  const frequencies=new Map(),width=choices[0].length;
  for(let i=0;i<choices.length;i++){
    const outcome=observations[i],row=choices[i];
    if(row.length!==width||outcome==null)throw Error('Misaligned predictions');
    if(!frequencies.has(outcome))frequencies.set(outcome,Array(width).fill(0));
    const counts=frequencies.get(outcome);
    for(let j=0;j<width;j++)if(row[j])counts[j]++;
  }
  let covered=0;
  const actions=[];
  for(const [outcome,counts] of frequencies){
    const n=Math.max(0,...counts);
    covered+=n;
    actions.push({outcome,choose:n?counts.indexOf(n):null,coverage:n});
  }
  return {covered,actions};
}
