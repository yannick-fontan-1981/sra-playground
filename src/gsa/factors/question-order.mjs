// Optimize the number of distinct questions under the hypothesis that
// each probe is refused in place. Passage, motion or a signal change
// invalidate the schedule. This is a comparison of information costs.
// Only lengths are needed between experimental positions. Reconstruct
// the selected path in the caller after fixing its first destination.
function costs(graph,start,limit){
  const q=[start],d=new Map([[start,0]]);
  for(const at of q){
    const t=d.get(at)+1;
    if(t>limit)continue;
    for(const e of graph.get(at)??[]){
      if(d.has(e.to))continue;
      d.set(e.to,t);q.push(e.to);
    }
  }
  return d;
}

function compare(a,b){
  return b.count-a.count||a.elapsed-b.elapsed||a.arrivals-b.arrivals||
    a.cost-b.cost||a.index-b.index;
}
export function schedule(graph,start,questions,left,{depth=7,width=18,limit=6000,required=[]}={}){
  const ids=new Map();
  for(const t of questions)if(!ids.has(t.name))ids.set(t.name,ids.size);
  if(!ids.size||ids.size>24||left<1||!graph.has(start))return;
  if(required.some(k=>!ids.has(k)))return;
  const must=required.reduce((mask,name)=>mask|(1<<ids.get(name)),0);
  const memo=new Map();
  function between(v){
    if(!memo.has(v)){
      const paths=costs(graph,v,left-1);
      memo.set(v,questions.flatMap((q,i)=>{
        const path=paths.get(q.from);
        if(path==null)return [];
        return [{i,flag:1<<ids.get(q.name),stop:q.from,time:path+1}];
      }));
    }
    return memo.get(v);
  }
  let layer=[{at:start,mask:0,count:0,elapsed:0,arrivals:0}],best,tested=0,cut=false;
  const horizon=Math.min(depth,left,ids.size);
  for(let h=0;h<horizon&&layer.length;h++){
    const cells=new Map();
    for(const t of layer){
      for(const w of between(t.at)){
        if(t.mask&w.flag||t.elapsed+w.time>left)continue;
        if(tested>=limit){cut=true;break}
        tested++;
        const elapsed=t.elapsed+w.time,mask=t.mask|w.flag;
        const entry={at:w.stop,mask,count:h+1,elapsed,arrivals:t.arrivals+elapsed,
          index:t.index??w.i,cost:t.cost??w.time,question:w.i,prev:t};
        if((mask&must)===must&&(!best||compare(entry,best)<0))best=entry;
        const key=w.stop+'#'+mask;
        if(!cells.has(key)||compare(entry,cells.get(key))<0)cells.set(key,entry);
      }
      if(cut)break;
    }
    if(cut)break;
    layer=[...cells.values()].sort(compare).slice(0,width);
  }
  if(!best)return;
  const sequence=[];
  for(let t=best;t.prev;t=t.prev)sequence.push(questions[t.question]);
  return {first:questions[best.index],sequence:sequence.reverse(),elapsed:best.elapsed,
    arrivals:best.arrivals,scheduled:best.count,places:memo.size,tested,cut};
}
export function queryTour(all,left,mode){
  if(!all.questions?.length)return;
  const preferred=all.routes[0];
  if(!preferred||preferred.support)return;
  const label=q=>q.site.items.map(t=>t.kind).sort().join(';');
  const matching=all.questions.filter(t=>t.ground===preferred.ground&&
    label(t)===label(preferred)&&!t.support);
  if(matching.length<2||matching.length>96||new Set(matching.map(q=>q.site.name)).size<2)return;
  const candidates=matching.map(t=>({name:t.site.name,from:t.stance,t}));
  const graph=all.regions.get(preferred.ground);
  const preserving=mode==='reserve'||mode==='late';
  const z=preserving?reserveQuestions(graph.graph,graph.start,candidates,left):
    schedule(graph.graph,graph.start,candidates,left,mode==='near'?{depth:1}:undefined);
  if(!z)return;
  return {plan:z.first.t,examined:z.tested,cost:z.elapsed,
    count:z.scheduled,cut:z.cut,places:z.places,
    reserve:preserving?z.sequence.map(({name,from,t})=>({name,from,direction:t.direction,ground:t.ground})):undefined};
}

// Reserve the set of questions reachable by an existing strategy,
// not its exact order. This guarantee is conditional on refusals that
// leave both the observation and the permitted actions unchanged.
export function reserveQuestions(graph,start,questions,left,options={}){
  if(!questions.length||left<1)return;
  const required=[];
  let at=start,spent=0,effort=0,arrivals=0;
  const fulfilled=new Set();
  while(spent<left){
    const next=schedule(graph,at,questions.filter(t=>!fulfilled.has(t.name)),left-spent,{depth:1});
    if(!next)break;
    effort+=next.tested;
    const q=next.first;
    at=q.from;spent+=next.elapsed;fulfilled.add(q.name);
    arrivals+=spent;
    required.push(q);
  }
  if(!required.length)return;
  const baseline={sequence:required,elapsed:spent,scheduled:required.length,first:required[0],
    tested:effort,cut:false,places:required.length,arrivals};
  const names=[...fulfilled];
  const n=new Set(questions.map(t=>t.name)).size;
  // With one stance per question the number of extensions is at most
  // n + n(n-1)2^(n-2). Keep every nondominated state while that
  // complete search fits in the allocated work budget.
  const complete=n===questions.length&&n+n*(n-1)*2**(n-2)<=(options.limit??6000);
  const alternate=fulfilled.size===n?undefined:
    schedule(graph,start,questions,left,{width:complete?Infinity:18,...options,required:names,
      depth:complete?n:Math.max(7,required.length+2)});
  const better=alternate&&(alternate.scheduled>baseline.scheduled||
    alternate.scheduled===baseline.scheduled&&alternate.elapsed<=spent&&alternate.arrivals<arrivals);
  return {...(better?alternate:baseline),tested:effort+(alternate?.tested??0),required:names,
    cut:!!alternate?.cut,changed:!!better};
}
