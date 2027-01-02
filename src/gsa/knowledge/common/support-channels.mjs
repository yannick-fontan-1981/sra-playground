// Different observations can warrant the same input to a proof. Preserve
// scope: counts of people, continuity of a service and continuity of the
// initial person's participation are not interchangeable.
const nat=n=>Number.isSafeInteger(n)&&n>=0;

export function provenance(n,packet,g){
  const {stamps,pairs,labels}=packet;
  const proposals=[],declined=[];
  if(labels)declined.push('distinct-labels-are-not-independent-origins');
  if(!g.spend('inspected',n*3+1))return {stop:'budget'};
  const anchored=Array.isArray(stamps)&&stamps.length===n&&stamps.every(nat);
  if(anchored)proposals.push({method:'ledger',value:stamps,price:n});
  if(pairs!=null){
    if(!Array.isArray(pairs)||pairs.length>n*n||!g.spend('links',pairs.length*(n+5)+n*n))
      return {stop:'unpriced-relationships'};
    const belongs=Array.from({length:n},(_,i)=>i);
    for(const edge of pairs){
      if(!Array.isArray(edge)||edge.length!==3)return {stop:'invalid-relationship'};
      const [i,j,same]=edge;
      if(!nat(i)||i>=n||!nat(j)||j>=n||![0,1].includes(same))return {stop:'invalid-relationship'};
      if(anchored&&same!==Number(stamps[i]===stamps[j]))return {stop:'conflicting-origins'};
      if(!same)continue;
      const prior=belongs[j],now=belongs[i];
      for(let k=0;k<n;k++)if(belongs[k]===prior)belongs[k]=now;
    }
    const apart=new Set();
    for(const [i,j,same]of pairs)if(!same){
      if(belongs[i]===belongs[j])return {stop:'inconsistent-quotient'};
      apart.add(belongs[i]+':'+belongs[j]);
      apart.add(belongs[j]+':'+belongs[i]);
    }
    const total=belongs.every(i=>belongs.every(j=>i===j||apart.has(i+':'+j)));
    if(total)proposals.push({method:'closure',value:belongs,price:n+pairs.length+1});
    else declined.push('independent-roots-not-proved');
  }
  return {proposals,declined};
}

// A direct implementation can use the same sufficient conditions
// independently of the profile language. Keep that control separate.
export function restrictions(claim,options={}){
  const direct=options.direct;
  const inspected=claim.precise.map(t=>[t.axis,t.choice]);
  const values=direct?claim.terms:Object.fromEntries(inspected);
  const known=(key,v)=>values[key]===v;
  const proofs=[];
  if(known('identity','any'))proofs.push('substitution');
  if(known('identity','initial'))proofs.push('fixed');
  if(known('handover','open'))proofs.push('no-bridge');
  if(known('interval','use'))proofs.push('last-only');
  if(known('strength','joint'))proofs.push('joint');
  return {inspected:direct?[]:inspected,proofs};
}

export function representations(source,rights,g,options={}){
  const {frames,totals,people,original}=source;
  const decline=[],proposals=[];
  if(!nat(people)||!people||people>16||!nat(original)||original>=people)return {stop:'unanchored'};
  const m=totals?.length??frames?.length;
  if(!nat(m)||m<2||m>32||!g.spend('constraints',m*(people*5+6)))return {stop:'clock'};
  const valid=row=>Array.isArray(row)&&row.length===people&&row.every(v=>[-1,0,1].includes(v));
  if(frames&&(!Array.isArray(frames)||!frames.every(valid)||frames.length!==m))
    return {stop:'different-series'};
  if(totals&&(!Array.isArray(totals)||!totals.every(n=>nat(n)&&n<=people)))return {stop:'impossible-count'};
  for(let i=0;i<m;i++){
    const row=frames?.[i],n=totals?.[i];
    // The start is part of the evidence even if its bit was masked.
    const bound=row&&i===0&&row[original]===-1?row.with(original,1):row;
    if(bound&&n!=null&&(bound.filter(v=>v===1).length>n||bound.filter(v=>v!==0).length<n))
      return {stop:'contradictory-instruments'};
  }
  if(frames?.[0][original]===0||totals?.[0]===0)return {stop:'missing-witness'};
  const use=right=>rights.proofs.includes(right);
  const exact=frames&&!frames.some(t=>t.includes(-1));
  if(frames)proposals.push({method:'trace',value:frames,price:m*people+(exact?0:m*people)});
  if(totals){
    const threshold=use('joint')?2:1;
    const overlap=use('fixed')||use('last-only')||use('no-bridge')||
      (!options.noQuorum&&2*threshold>people);
    const anonymous=use('substitution')&&!options.noSubstitution;
    const anchor=totals.every((n,i)=>i===0||n===0||n===people||
      (frames?.[i]?.[original]??-1)!==-1);
    const witness=anonymous||use('fixed')&&anchor;
    if(options.naive||!options.noAggregate&&overlap&&witness){
      const value=totals.map((n,i)=>{
        const held=frames?.[i]?.[original]??-1;
        const first=i===0||n===people||(held===1&&n>0);
        const ordered=Array.from({length:people},(_,k)=>k).filter(k=>k!==original);
        if(first)ordered.unshift(original);
        else ordered.push(original);
        const members=Array(people).fill(0);
        for(const k of ordered.slice(0,n))members[k]=1;
        return members;
      });
      proposals.push({method:'cardinality',value,price:m+(anonymous?0:m),
        certificate:{anonymous,overlap,witness,quorum:2*threshold>people}});
    }else decline.push(!overlap?'a-count-cannot-preserve-a-bridge':'unproved-substitutability');
    // A wider set of completions is sound for a universal answer. It
    // can be inconclusive and carries the cost of a real enumeration.
    if(!frames||!exact){
      const weak=totals.map((n,i)=>Array.from({length:people},(_,j)=>
        n===people?1:n===0?0:i===0&&j===original?1:frames?.[i]?.[j]??-1));
      proposals.push({method:'partial',value:weak,price:m*people*3});
    }
  }
  if(g.stats.cuts.length)return {stop:'budget'};
  return {proposals,declined:decline};
}
