// Predictions of a common effect. Decode each source independently,
// then merge equal predictions. The learner never gets a donor index.
const ORIGIN=1,END=2;
function ends(sequence,word){
  return sequence.length>=word.length&&word.every((v,i)=>v===sequence[sequence.length-word.length+i]);
}

function recover(rows,width){
  // A candidate response is incomplete until there is evidence for
  // the address of its beneficiary. A shorter statistical suffix alone
  // does not bind that role.
  const found=new Map();
  for(const row of rows)if(row.effect){
    let n=Math.max(1,width);
    while(n<row.past.length&&!row.past.slice(-n).includes(END))n++;
    const pattern=row.past.slice(-n);
    if(!pattern.includes(END)||pattern.includes(0))return;
    found.set(pattern.join(''),pattern);
  }
  if(found.size!==1)return;
  const word=[...found.values()][0];
  if(rows.some(t=>Number(ends(t.past,word))!==t.effect))return;
  return word;
}

// First service time for the pending movement assuming a particular
// condition is correct. Later movements start without a preparation.
export function due(sequence,condition,count){
  if(!count)return 0;
  let held=condition.length;
  while(held&&!ends(sequence,condition.slice(0,held)))held--;
  return count*condition.length-held;
}

function better(a,b){
  return !b||a.some((v,i)=>v>b[i]&&a.slice(0,i).every((x,j)=>x===b[j]));
}

// Necessary time to exercise competing conditions if the output
// stays silent. In each length class, the first test of a different
// condition either extends the current prefix or follows another
// distinct test. Its price is at least the cheapest of those links.
// The links need not form a path: this is an optimistic bound only.
export function continuation(words,prefix,steps,left,cost){
  const classes=new Map(),bounds=[];
  let possible=0;
  for(const word of words){
    if(!classes.has(word.length))classes.set(word.length,[]);
    classes.get(word.length).push(word);
  }
  for(const [length,set]of classes){
    if(!cost.test(set.length**2))return;
    const deadline=left-(steps-1)*length;
    const incoming=set.map(target=>{
      let least=due(prefix,target,1);
      for(const other of set)if(other!==target)least=Math.min(least,due(other,target,1));
      return least;
    }).sort((a,b)=>a-b);
    let n=0,total=0;
    for(const price of incoming){
      total+=price;
      if(total<=deadline)n++;
    }
    possible+=n;
    bounds.push({length,deadline,incoming,affordable:n});
  }
  return {possible,bounds};
}

function evaluate(role,live,past,count,left,more,cost,method){
  if(!cost.assess(1,live.length)||!cost.test(2*live.length))return;
  const seq=past.concat(role);
  const expected=live.map(word=>Number(ends(seq,word)));
  const prices=live.map(word=>due(seq,word,count));
  const possible=prices.filter(n=>n<left).length;
  const moves=expected.reduce((s,x)=>s+x,0);
  const gain=moves*(live.length-moves);
  let supported=possible,information=gain,steps=moves;
  const after=[];
  if(more&&left>1){
    supported=0;
    for(const y of [0,1]){
      const rest=live.filter((_,i)=>expected[i]===y);
      if(!rest.length)continue;
      if(y&&count===1){supported+=rest.length;continue}
      const contenders=[END,ORIGIN].map(v=>evaluate(v,rest,y?[]:seq,count-y,left-1,false,cost,method));
      if(contenders.some(t=>!t))return;
      const best=contenders.reduce((a,b)=>better(b.rank,a.rank)?b:a);
      supported+=best.possible;
      information+=best.gain;
      steps+=best.moves;
      after.push({ifArrival:!!y,role:best.role,possible:best.possible,alternatives:rest.length});
    }
  }
  // Equal deadlines and equal future observations can hide a useless
  // repetition. The remaining work includes the unfinished prefix.
  const work=prices.reduce((s,n)=>s+n,0);
  let delay;
  if(['reserve','reserveOne','protect','protectOne'].includes(method)){
    delay=continuation(live.filter((_,i)=>!expected[i]),seq,count,left-1,cost);
    if(!delay)return;
    const ready=expected.filter((v,i)=>v&&prices[i]<left).length;
    supported=Math.min(supported,ready+delay.possible);
  }
  const rebuild=delay?.bounds.reduce((n,t)=>n+t.incoming.reduce((s,price)=>s+price-1,0),0)??0;
  const rank=method==='protect'||method==='protectOne'?[supported,possible,information,steps,-rebuild,-work]:
    method==='immediate'?[moves,gain]:
    method==='split'?[gain,moves]:method==='noDeadline'?[information,steps,-work]:
    method==='noSplit'?[supported,possible,steps,-work]:
    method==='near'?[possible,-work]:
    method==='feasible'?[supported,possible,information,steps]:
    method==='economy'?[supported,possible,information,-work,steps]:
    [supported,possible,information,steps,-work];
  return {role,expected,prices,possible,moves,gain,supported,information,after,rank,...delay&&{delay}};
}

export function weigh(live,prefix,count,remaining,cost,method,first=live.length){
  const lookahead=['compare','feasible','economy','noDeadline','noSplit','reserve','protect'].includes(method);
  const two=lookahead&&cost.available>=13;
  const alternatives=[END,ORIGIN].map(k=>evaluate(k,live,prefix,count,remaining,two,cost,method));
  if(alternatives.some(t=>!t))return {lack:'comparison-budget'};
  const best=alternatives.reduce((a,b)=>better(b.rank,a.rank)?b:a);
  // A deadline may remove a possible success. It never disproves
  // a source. Only a public measurement may do that.
  return {method,first,two,live:live.map(a=>a.slice()),prefix:prefix.slice(),count,remaining,
    alternatives,role:best.role,forecast:best.expected,uncertain:best.gain>0};
}

export function test(rows,v,cost){
  if(!cost.assess(1,rows.length))return;
  if(!cost.q)return rows.map(x=>x===v?-1:0);
  return cost.q.ask('evidence.counterexample',{
    'evidence.forecasts':rows.map(t=>[t]),'evidence.return':[v],'evidence.measured':[0]
  },'history-against-arrival').value;
}

// Strong amnesic rival. Generate the full grammar over both endpoints,
// with the same maximum history as the induction mechanism. No evidence.
function generate(group,depth,cost){
  const q=[[]];
  for(const prefix of q)for(const role of [END,ORIGIN]){
    if(!cost.assess(1,prefix.length+1))return false;
    const seq=prefix.concat(role);
    if(seq.includes(END))group.set(seq.join(''),seq);
    if(seq.length<depth)q.push(seq);
  }
  return true;
}

export function competition(options,validate,order,depth){
  if(!Array.isArray(options.historyBank)||options.historyBank.length>32)
    throw Error('Invalid comparison set');
  const raw=options.historyBank.map(validate);
  if(raw.some(r=>!r.length))throw Error('Missing evidence');
  if(options.enumerateHistory&&raw.length)throw Error('Evidence supplied to generation control');
  let live,first,completed=false;
  const method=options.historyChoice??'protect';
  if(!['protect','protectOne','reserve','reserveOne','immediate','split','near','noDeadline',
    'noSplit','one','compare','economy','feasible'].includes(method))throw Error('Unknown selection rule');
  function compare(prefix,count,remaining,cost){
    if(completed)return;
    if(!live){
      const group=new Map();
      if(!cost.test(raw.reduce((n,rows)=>n+rows.length,0)))return {lack:'source-budget'};
      const unique=new Map();
      for(const rows of raw){
        const key=rows.map(r=>r.past.join('')+r.effect).sort().join('.');
        unique.set(key,rows);
      }
      for(const rows of unique.values()){
        const width=options.positiveOnly?1:order(rows,cost);
        if(width==null)return {lack:'no-source-induction'};
        const word=recover(options.positiveOnly?rows.filter(t=>t.effect):rows,width);
        if(word)group.set(word.join(''),word);
      }
      if(options.enumerateHistory&&!generate(group,depth,cost))return {lack:'generation-budget'};
      live=[...group.values()].sort((a,b)=>a.length-b.length||a.join('').localeCompare(b.join('')));
      first=live.length;
      if(!live.length){completed=true;return}
    }
    return weigh(live,prefix,count,remaining,cost,method,first);
  }
  function receive(proposal,effect,cost){
    if(!proposal||completed||!live)return;
    const results=test(proposal.forecast,effect,cost);
    if(!results){completed=true;return {unmeasured:true}}
    const before=live.length;
    if(!options.ignoreHistoryFeedback)live=live.filter((_,i)=>results[i]<0);
    completed=!live.length;
    return {effect,before,after:live.length,
      rejected:results.flatMap((t,i)=>t>=0?[i]:[]),uncovered:completed};
  }
  return {compare,receive};
}
