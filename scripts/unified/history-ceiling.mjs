// Intrusive comparator. It knows the possible laws and the number
// of advances to request, never the actual law. Restrict the action
// set to the two addresses of each transition on one shortest path.
// The two possible public readings are no change and an advance.
export function ceiling(words,steps,budget){
  const unique=[...new Set(words)];
  if(!words.length||unique.length!==words.length||words.some(t=>!/^[12]*2[12]*$/.test(t))||
    !Number.isInteger(steps)||steps<1||!Number.isInteger(budget)||budget<0)
    throw Error('Invalid information problem');
  const width=Math.max(...words.map(t=>t.length));
  let tested=0;
  const memo=new Map();
  const tail=s=>width===1?'':s.slice(1-width);
  function best(live,n,t,prefix){
    if(!n||!live.length)return live.length;
    if(t<n)return 0;
    const key=[live.join('.'),n,t,prefix].join(':');
    if(memo.has(key))return memo.get(key);
    let high=0;
    for(const command of ['1','2']){
      tested++;
      const next=prefix+command,yes=[],idle=[];
      for(const word of live)(next.endsWith(word)?yes:idle).push(word);
      const value=best(yes,n-1,t-1,'')+best(idle,n,t-1,tail(next));
      high=Math.max(high,value);
      if(high===live.length)break;
    }
    memo.set(key,high);
    return high;
  }
  return {possible:best(unique,steps,budget,''),positions:memo.size,tested};
}
