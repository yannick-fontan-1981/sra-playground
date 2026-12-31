// A static declaration of a cost bound, not a sequence of controls.
// The price of a path counts the union of installations it requires.
// When all origins must be sent to distinct destinations, paths may
// share an installation. In particular, adding two prices is unsound.
const free=(g,s,i)=>!g.wall[i]&&(!g.water[i]||s.bridges.includes(i)||!!g.barrier[i]);

// Relax barriers and let an otherwise forbidden wall cost one instead
// of infinity. An allowed path costs no more after this relaxation.
// Endpoints must be free so all cited distances are symmetric.
export function sharedSpan(origins,ends,stock,price,options={}){
  if(!origins.length||origins.length!==ends.length||
    new Set(origins).size!==origins.length||new Set(ends).size!==ends.length||
    !Number.isSafeInteger(stock)||stock<0)return;
  const readings=[],cache=new Map();
  function cost(a,b){
    if(a===b)return 0;
    const key=a<b?a+','+b:b+','+a;
    if(cache.has(key))return cache.get(key);
    const n=price(a,b);
    if(!Number.isSafeInteger(n)||n<0)return;
    readings.push([a,b,n]);
    cache.set(key,n);
    return n;
  }
  function diameter(sites){
    let max=0;
    for(let i=0;i<sites.length;i++)for(let j=0;j<i;j++){
      const n=cost(sites[i],sites[j]);
      if(n==null)return;
      max=Math.max(max,n);
    }
    return max;
  }
  let required=0;
  const record={readings,available:stock,origins:origins.slice(),ends:ends.slice()};
  function conclusion(basis){
    return {...record,required,basis,status:required>stock?'shortage':'open'};
  }
  // If two starts and their destinations are connected by installed
  // walks, connect the starts through those walks and an optimistic
  // destination connector. Shared cells are paid once in the union.
  // Apply the same argument in reverse for a wider destination set.
  if(!options.personalPrices&&origins.length>1){
    const a=diameter(origins),b=diameter(ends);
    if(a==null||b==null)return;
    record.spans=[a,b];
    required=Math.abs(a-b);
    if(required>stock)return conclusion('span');
  }
  const rows=[];
  for(const a of origins){
    const row=[];
    for(const b of ends){
      const n=cost(a,b);
      if(n==null)return;
      row.push(n);
    }
    rows.push(row);
    required=Math.max(required,Math.min(...row));
    if(required>stock)return conclusion('origin');
  }
  for(let j=0;j<ends.length;j++)
    required=Math.max(required,Math.min(...rows.map(r=>r[j])));
  return conclusion('target');
}

export function reprice(m,goal,q,budget,limit,options){
  const {g,state}=m;
  if(goal.role!=='agents'||g.count>1600||!state.agents.concat(goal.sites).every(i=>free(g,state,i)))return;
  const f=q.lookup('wallsToOpen:n',['board:grid','origin:p','target:p'],true);
  if(!f||budget.tests<g.count+1)return;
  budget.tests-=g.count+1;
  const board=Array.from({length:g.h},(_,y)=>
    Array.from({length:g.w},(_,x)=>Number(!free(g,state,y*g.w+x))));
  function distance(a,b){
    if(q.cost.branches+6>limit||budget.tests<g.count)return;
    budget.tests-=g.count;
    const answer=q.ask(f.output,{
      [f.inputs[0]]:board,[f.inputs[1]]:g.cells[a].p,[f.inputs[2]]:g.cells[b].p
    },'collective-price');
    return answer.status==='found'?answer.value:undefined;
  }
  const support=sharedSpan(state.agents,goal.sites,state.crates.length,distance,options);
  if(!support)return;
  return {...support,premise:'continuous motion with one installation per missing cell'};
}
