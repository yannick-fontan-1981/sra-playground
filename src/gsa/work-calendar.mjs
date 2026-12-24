import {opportunities,compile,commit,combinations,clean,workKey,quantity,TRANSFER} from './work-batch.mjs';

// Relax all personnel and capacity constraints. Compute a route to a
// consuming event for one unit at each site. Its length lower-bounds
// actual work, not elapsed time. Relocations also move an operator.
export function unitWork(m){
  const d=m.product.map((_,z)=>m.inks.map((v,t)=>m.requires[z]===t?1:Infinity));
  let changed=true;
  while(changed){
    changed=false;
    for(const [z,values] of d.entries())for(const t of values.keys()){
      const produce=m.source[z]===t?d[z][m.product[z]]:Infinity;
      const work=1+Math.min(produce,...d.map(row=>row[t]));
      if(work<d[z][t]){d[z][t]=work;changed=true}
    }
  }
  return d;
}
function bound(work,s){
  let effort=0,longest=0,idle=0,stranded=0;
  for(const [z,cells] of s.stock.entries()){
    let n=0;
    for(const [t,count] of cells.entries())if(count){
      n+=count;
      effort+=count*work[z][t];longest=Math.max(work[z][t],longest);
    }
    const crew=s.where.filter(t=>t===z).length;
    if(!crew&&n)stranded++;
    if(!n)idle+=crew;
  }
  return {effort,min:Math.max(longest,Math.ceil(effort/s.where.length)),idle,stranded};
}

function expand(m,s,emit){
  const domains=opportunities(m,s);
  const programs=domains.map((pool,i)=>{
    const table=new Map();
    for(const t of [null,...pool])table.set(t,compile(s.configs[i],pool,t));
    return table;
  });
  combinations(m,s,domains,jobs=>{
    if(!jobs.some(Boolean)&&!s.hot.some(Boolean))return;
    const edits=[],sets=[];
    jobs.forEach((job,i)=>{
      const {cfg,steps}=programs[i].get(job);
      sets.push(cfg);
      for(const [j,col] of steps)edits.push([i,j,col]);
    });
    const next=commit(m,s,jobs);
    if(!jobs.some(t=>t&&t.mode!==TRANSFER)&&!s.hot.some(Boolean)&&workKey(s)===workKey(next))return;
    emit({next,jobs,edits,sets});
  });
}

export function calendar(m,start,left,turns,width=42){
  const work=unitWork(m),count=quantity(start);
  let beam=[{s:start,cost:0,path:[]}],expanded=0,branches=0,best;
  const seen=new Map();
  for(let t=1;t<=Math.min(turns,left)&&beam.length;t++){
    const frontier=new Map();
    for(const {s,cost,path} of beam){
      expanded++;
      expand(m,s,({next,jobs,edits,sets})=>{
        branches++;
        const price=cost+edits.length+1;
        if(price>left||best&&price>=best.cost)return;
        const {min,effort,stranded,idle}=bound(work,next);
        if(min+t>turns||price+min>left)return;
        const stage={jobs,edits,effort};
        if(!effort){
          best={cost:price,turns:t,path:path.concat(stage)};
          return;
        }
        const key=workKey(next);
        if(seen.get(key)<=price)return;
        const score=effort*3+stranded*2+idle+price*0.6+min;
        const prev=frontier.get(key);
        if(prev&&prev.score<=score)return;
        frontier.set(key,{key,next,sets,cost:price,score,path:path.concat(stage)});
      });
    }
    if(best)break;
    beam=[...frontier.values()].sort((a,b)=>a.score-b.score||a.cost-b.cost).slice(0,width).map(item=>{
      const {key,next,sets,cost,path}=item;
      seen.set(key,cost);
      const options=opportunities(m,next);
      next.configs=sets.map((cfg,i)=>clean(cfg,options[i]));
      return {s:next,cost,path};
    });
  }
  if(best){
    const steps=best.path.flatMap((t,i)=>[...t.edits,null].map(control=>({i,control})));
    return {...best,count,work,steps,expanded,branches};
  }
}
