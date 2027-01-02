// A menu of consumable interventions, several possible laws and
// a set of outstanding obligations. A report is a set of established
// facts. Until a receipt distinguishes two laws they share one choice.
// A candidate which satisfies one law can strand a different one.
const bits=x=>{let n=0;while(x){x&=x-1;n++}return n};
const index=n=>Array.from({length:n},(_,i)=>i);
const compare=(a,b)=>b.worst-a.worst||b.distinct-a.distinct||b.total-a.total;
export function bundleMasks(signs,offer,g){
  if(!signs.length||signs.length>24||new Set(signs).size!==signs.length||
    !offer.length||offer.length>24||!offer[0].length||offer[0].length>8)return;
  const n=offer[0].length;
  if(!g.spend('links',2*signs.length+(n+1)*offer.length))return;
  const code=new Map(signs.map((s,i)=>[s,1<<i]));
  const effects=index(n+1).map(()=>[]),odd=index(n+1).map(()=>[]);
  for(const rows of offer){
    if(rows.length!==n)return;
    let all=0,frequency=0;
    for(const [j,row] of rows.entries()){
      if(!g.spend('links',row.length*2))return;
      let current=0,parity=0;
      for(const t of row){
        if(!code.has(t))return;
        current|=code.get(t);parity^=code.get(t);
      }
      effects[j].push(current);all|=current;
      odd[j].push(parity);frequency^=parity;
    }
    effects[n].push(all);odd[n].push(frequency);
  }
  return {effects,odd,target:(1<<signs.length)-1};
}
// Generate additional laws only if a sign can recur across or
// within interventions. The same conditions get the same services
// across all branches. Never infer a law from the ease of its plan.
export function dynamics({effects,odd},g,options={}){
  const protocols=[];
  const all=effects.length-1;
  if(!g.spend('comparisons',effects.length*effects[0].length*6))return;
  for(const [field,row] of effects.entries()){
    if(options.poolFields?field!==all:options.firstField?field!==0:
      options.lastField?field!==all-1:!options.mergedFields&&field===all)continue;
    let touched=0,collision=false;
    const repeated=row.some((v,k)=>v!==odd[field][k]);
    for(const effect of row){
      if(touched&effect)collision=true;
      touched|=effect;
    }
    const make=(change,units,masks)=>{
      if(g.spend('links',3,1))protocols.push({field,change,units,masks});
    };
    if(!options.toggleOnly)make('accumulate','any',row);
    if(!options.cumulativeOnly){
      if((options.toggleOnly||collision)&&!options.eachOccurrence)make('invert','once',row);
      if((repeated||options.eachOccurrence)&&!options.onceOnly)make('invert','all',odd[field]);
    }
  }
  if(!protocols.length||g.stats.cuts.length)return;
  return protocols;
}
export function reportMask(state,law,choice,protocols){
  const {change,masks}=protocols[law];
  return change==='invert'?state^masks[choice]:state|masks[choice];
}

export function coordinate({effects,target,active,laws,state,left},g,cost,config={}){
  if(left<=0||!active.length||!laws.length||state===target||
    !cost.budget.walks||!g.spend('links',active.length+laws.length+3))return;
  cost.budget.walks--;
  const stats={expanded:0,arcs:0,merged:0,impossible:0,proposals:0,maxDepth:0};
  const failed=new Set();
  const save=(key)=>{failed.add(key);return null};
  const n=Math.min(left,active.length);
  let cut=false;
  function pay(work){
    if(cut)return false;
    if(!g.spend('constraints',work)){cut=true;return false}
    return true;
  }
  function explore(worlds,available,depth,origin){
    if(!pay(2*worlds.length+available.length+3))return;
    const need=worlds.filter(w=>w.state!==target);
    if(!need.length)return {done:true};
    if(!depth)return null;
    // Preserve finished laws only until an observation of completion.
    const key=available.join('.')+'/'+depth+'/'+need.map(w=>w.law+':'+w.state).join('.');
    if(failed.has(key)){stats.merged++;return null}
    if(!cost.budget.search){cut=true;return}
    cost.budget.search--;stats.expanded++;
    stats.maxDepth=Math.max(stats.maxDepth,origin-depth+1);
    if(!pay(need.length*(available.length*(7+2*bits(target))+3)))return;
    const list=available.map(choice=>({choice,worst:Infinity,total:0,seen:new Set(),after:[]}));
    for(const {law,state:here} of need){
      let possible=here,best=0;
      for(const row of list){
        const next=reportMask(here,law,row.choice,effects);
        stats.arcs++;
        const value=bits(next)-bits(here);
        best=Math.max(best,bits(next&~here));
        possible|=next;
        row.after.push({law,state:next});
        row.worst=Math.min(value,row.worst);
        row.total+=value;
        row.seen.add(next);
      }
      if(!config.myopic&&(possible!==target||bits(target^here)>best*depth)){
        stats.impossible++;return save(key);
      }
    }
    if(!pay(list.length*(4+Math.ceil(Math.log2(list.length+1)))))return;
    for(const row of list)row.distinct=config.noContrast?0:row.seen.size;
    if(config.reverseMenu)list.reverse();
    list.sort(compare);
    // Only identical vectors of *effects*, including for future
    // needs, authorize exchanging two consumable entries.
    const classes=new Set();
    for(const {choice,worst,total,distinct,after} of list){
      if(!pay(need.length*3+available.length+4))return;
      const vector=need.map(w=>effects[w.law].masks[choice]).join('.');
      if(!config.literalMenu&&classes.has(vector)){stats.merged++;continue}
      classes.add(vector);
      if(after.every((t,i)=>t.state===need[i].state))continue;
      if(config.myopic)return {choice,worst,total,distinct,after,follow:[]};
      const groups=new Map();
      for(const w of after){
        if(w.state===target)continue;
        const label=config.openLoop?-1:w.state;
        if(!groups.has(label))groups.set(label,[]);
        groups.get(label).push(w);
      }
      let ok=true;
      const follow=[];
      const remaining=available.filter(v=>v!==choice);
      for(const [observed,children] of groups){
        const path=explore(children,remaining,depth-1,origin);
        if(cut)return;
        if(!path){ok=false;break}
        follow.push({observed,path});
      }
      if(ok)return {choice,worst,total,distinct,after,follow};
    }
    return save(key);
  }
  if(!pay(laws.length*2))return;
  const initial=laws.map(law=>({law,state}));
  for(let depth=1;depth<=n;depth++){
    if(!g.spend('formed',laws.length+1,1)){cut=true;break;}
    stats.proposals++;
    const tree=explore(initial,active,depth,depth);
    if(cut)break;
    if(tree)return {tree,depth,stats};
  }
  return {stats,stop:cut?'coverage-limit':'no-common-start'};
}
