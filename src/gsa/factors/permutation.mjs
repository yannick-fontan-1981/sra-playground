// Multiple occupants may have indistinguishable values. An observed
// change constrains a bijection of positions. Intersect the constraints
// of repeated applications before using geometry to compare witnesses.
import {sameSequence as same} from './collections.mjs';
import {allocations} from './material-flow.mjs';
import {by,key,vector} from './scene.mjs';

export {same};
export const inverse=p=>{
  const q=Array(p.length);
  for(const [i,j] of p.entries()){
    if(!Number.isInteger(j)||j<0||j>=p.length||q[j]!=null)throw Error('Not bijective');
    q[j]=i;
  }
  return q;
};
export function displace(values,p){
  const next=Array(p.length);
  for(let i=0;i<p.length;i++)next[p[i]]=values[i];
  return next;
}
export function partition(samples){
  if(!samples.length)return;
  const n=samples[0].before.length;
  const slots=Array.from({length:n},(_,i)=>i);
  if(samples.some(({before,after})=>before.length!==n||after.length!==n))return;
  const source=by(slots,i=>JSON.stringify(samples.map(a=>a.before[i])));
  const target=by(slots,i=>JSON.stringify(samples.map(a=>a.after[i])));
  if([...source].some(([k,v])=>v.length!==target.get(k)?.length))return;
  return [...source].map(([k,origins])=>({origins,options:target.get(k)}));
}

// Minimum cost matching by augmenting paths. Positive and negative
// finite costs are admissible. The assignment is a proposal, not proof
// of the identity of exchangeable objects.
export function assign(a){
  const n=a.length;
  if(a.some(row=>row.length!==n||row.some(x=>!Number.isFinite(x))))throw Error('Invalid cost matrix');
  const price=new Float64Array(n+1),reward=new Float64Array(n+1);
  const previous=new Int32Array(n+1),owner=new Int32Array(n+1);
  for(let i=1;i<=n;i++){
    owner[0]=i;
    let j=0;
    const touched=new Uint8Array(n+1),distance=new Float64Array(n+1).fill(Infinity);
    do{
      touched[j]=1;
      const t=owner[j];
      let delta=Infinity,best;
      for(let k=1;k<=n;k++)if(!touched[k]){
        const step=a[t-1][k-1]-reward[t]-price[k];
        if(step<distance[k]){distance[k]=step;previous[k]=j}
        if(distance[k]<delta){delta=distance[k];best=k}
      }
      for(let k=0;k<=n;k++)if(touched[k]){
        reward[owner[k]]+=delta;price[k]-=delta;
      }else distance[k]-=delta;
      j=best;
    }while(owner[j]);
    do{
      const k=previous[j];owner[j]=owner[k];j=k;
    }while(j);
  }
  const p=new Array(n);
  for(let j=1;j<=n;j++)p[owner[j]-1]=j-1;
  return p;
}

// A row must claim one column. Columns cannot be shared, and unused
// columns are allowed. Infinity forbids an edge even when the two
// endpoints belong to the same exchange cycle. For every possible
// binding, compute the extra cost of requiring it in a complete match.
export function injections(cost){
  const count=cost.length,n=cost[0]?.length??0;
  if(cost.some(r=>r.length!==n||r.some(c=>c!==Infinity&&!Number.isFinite(c))))
    throw Error('Invalid correspondence');
  if(count>n||cost.some(row=>row.every(v=>v===Infinity)))return;
  if(!count)return {best:[],cost:0,extra:[],options:[],decided:true};
  // Zero-cost anonymous rows take the surplus. Forcing one forbidden
  // link must cost more than any possible saving on all remaining links.
  let low=0,high=0;
  for(const row of cost)for(const v of row)if(v!==Infinity){
    low=Math.min(low,v);high=Math.max(high,v);
  }
  const forbidden=n*(1+high-low);
  if(!Number.isFinite(forbidden)||forbidden<=n*high-(n-1)*low)throw Error('Unsafe costs');
  const a=cost.concat(Array.from({length:n-count},()=>Array(n).fill(0)));
  const p=assign(a.map(row=>row.map(v=>v===Infinity?forbidden:v)));
  if(p.some((j,i)=>a[i][j]===Infinity))return;
  const best=p.slice(0,count),value=best.reduce((sum,j,i)=>sum+a[i][j],0);
  // Relative to the optimum, the least costly reassignment containing
  // i -> p[j] consists of that direct edge plus the cheapest way back
  // from j to i. Disjoint cycles cannot lower an optimal matching.
  const path=a.map((row,i)=>p.map(j=>row[j]-row[p[i]]));
  for(let k=0;k<n;k++)for(let i=0;i<n;i++)if(path[i][k]!==Infinity){
    for(let j=0;j<n;j++){
      const through=path[i][k]+path[k][j];
      if(through<path[i][j])path[i][j]=through;
    }
  }
  const holder=inverse(p);
  const extra=cost.map((row,i)=>row.map((v,j)=>Math.max(0,v-row[p[i]]+path[holder[j]][i])));
  const options=extra.map(row=>p.filter(j=>row[j]!==Infinity));
  return {best,cost:value,extra,options,decided:options.every(t=>t.length===1)};
}

const metric=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const edge=(x,y)=>key(vector(x,y));
export function geometry(points){
  if(new Set(points.map(key)).size!==points.length)throw Error('Duplicate position');
  const distances=points.map(t=>points.map(v=>metric(t,v)));
  const step=Math.min(...distances.map(row=>Math.min(...row.filter(t=>t>0))));
  const d=distances.map(row=>row.map(t=>t/step));
  return {points,d};
}
function witnesses({points,d},domains){
  const pressure=new Map(),focus=new Map();
  for(const {origins,options}of domains)for(const i of origins){
    if(options.includes(i))continue;
    const best=Math.min(...options.map(j=>d[i][j]));
    const near=options.filter(j=>d[i][j]===best);
    const weight=1/near.length;
    for(const j of near){
      const id=edge(points[i],points[j]);
      if(!pressure.has(id))pressure.set(id,[]);
      pressure.get(id).push({i,j,weight});
      focus.set(id,(focus.get(id)??0)+weight);
    }
  }
  return {pressure,focus};
}
function scores(g,domains){
  const {points,d}=g;
  const {pressure,focus}=witnesses(g,domains);
  const peak=Math.max(1,...focus.values());
  const flow=(i,j)=>(focus.get(edge(points[i],points[j]))??0)/peak;
  const local=(i,j)=>(pressure.get(edge(points[i],points[j]))??[])
    .reduce((n,t)=>n+t.weight/(1+d[i][t.i]**2),0);
  // Independent explanations. Small *paint* change, short transport
  // and a shared displacement field can disagree on the same image.
  return {
    sparse:(i,j)=>Number(i!==j)*points.length+d[i][j],
    short:(i,j)=>d[i][j],
    elastic:(i,j)=>d[i][j]**2,
    field:(i,j)=>d[i][j]-2*flow(i,j),
    local:(i,j)=>d[i][j]-2*local(i,j),
    coherent:(i,j)=>Math.log1p(d[i][j])-.6*local(i,j)-.5*flow(i,j)
  };
}
export function transport(domains,cost){
  const p=[];
  for(const {origins:a,options:b}of domains){
    if(a.length===1){p[a[0]]=b[0];continue}
    const image=assign(a.map(i=>b.map(j=>cost(i,j))));
    for(const [k,x]of image.entries())p[a[k]]=b[x];
  }
  return p;
}
export function propose(g,samples){
  const domains=partition(samples);
  if(!domains||g.points.length!==samples[0].before.length)return [];
  const table=scores(g,domains),models=new Map();
  function add(key,p){
    if(!p||!samples.every(({before,after})=>same(after,displace(before,p))))return;
    if(!models.has(p.join()))models.set(p.join(),{p,because:[]});
    models.get(p.join()).because.push(key);
  }
  for(const [k,cost] of Object.entries(table))add(k,transport(domains,cost));
  return [...models.values()];
}
export const measures=['sparse','short','elastic','field','local','coherent'];
export function checkTransport(lesson){
  if(!Array.isArray(lesson)||lesson.length!==measures.length||
     !lesson.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1000))throw Error('Invalid transport lesson');
  return lesson;
}
// A model may have several supporting arguments. Pooling their votes
// is a separate control because two arguments can be nearly identical.
export function weights(models,lesson){
  let total=0;
  const votes=models.map(({because})=>{
    const w=because.reduce((n,k)=>n+(lesson?lesson[measures.indexOf(k)]+1:1),0);
    total+=w;
    return w;
  });
  return votes.map(v=>v/total);
}
export function preferred(models,lesson,pool=false){
  const votes=pool||!lesson?weights(models,lesson):
    models.map(t=>Math.max(...t.because.map(k=>lesson[measures.indexOf(k)])));
  const top=Math.max(...votes);
  return models.filter((_,i)=>votes[i]===top);
}

export function cells(s){
  const out=[];
  for(const members of s.shapes.values()){
    if(members.length<3||members.length>144)continue;
    if(new Set(members.map(t=>t.color)).size<2)continue;
    const points=members.map(t=>[t.x+t.r,t.y+t.s]);
    if(new Set(points.map(key)).size!==members.length)continue;
    out.push({members,points,shape:members[0].shape});
  }
  return out;
}
export function readSites(g,s){
  const same=s.shapes.get(g.shape);
  if(!same||same.length<g.points.length)return;
  const map=new Map(same.map(t=>[key([t.x+t.r,t.y+t.s]),t.color]));
  const values=g.points.map(p=>map.get(key(p)));
  if(values.every(t=>t!=null))return values;
}

// Independent tables for each intervention. Reconsider a history only
// after intersecting it with an actual observation. A stationary sample
// alone supplies no reason to postulate mobile occupants.
export function study(table,name,g,before,after){
  const h=table.get(name)??{history:[],failures:0};
  const row={before,after},change=!same(before,after);
  const predicted=h.models??[];
  const verdicts=predicted.map(({p,because})=>{
    const image=displace(before,p);
    return {because,wrong:image.reduce((n,t,i)=>n+Number(t!==after[i]),0)};
  });
  const refuted=!partition([...h.history,row]);
  if(refuted){h.history=[];h.failures++}
  const possible=!!partition([row]);
  if(possible&&!h.history.some(t=>same(t.before,before)&&same(t.after,after)))h.history.push(row);
  h.models=h.history.some(t=>!same(t.before,t.after))?propose(g,h.history):[];
  table.set(name,h);
  return {predicted:verdicts,change,possible,refuted,active:h.models.length};
}
// A shared ordinal step can generate an entire redistribution. Test all
// visible lines parallel to a direction at once, with arbitrary spacing.
// A line with no evidence of change supplies no positive constraint.
export function shifts(g,samples){
  const {points}=g;
  const active=points.map((p,i)=>samples.some(t=>t.before[i]!==t.after[i]));
  const ids=active.flatMap((v,i)=>v?[i]:[]);
  if(ids.length<3)return [];
  const gcd=(x,y)=>y?gcd(y,x%y):Math.abs(x);
  const common=new Map();
  // Candidates come from pairs of changed sites, never a fixed screen
  // axis. Parallel lines with different arities can share a direction.
  const a=points[ids[0]];
  for(const j of ids.slice(1)){
    const d=vector(a,points[j]),m=gcd(d[0],d[1]);
    const v=d.map(x=>x/m);
    const dir=v[0]<0||!v[0]&&v[1]<0?v.map(x=>-x):v;
    common.set(key(dir),dir);
  }
  const answer=new Map();
  for(const [x,y]of common.values()){
    const lines=by(points.map((p,i)=>i),i=>x*points[i][1]-y*points[i][0]);
    const groups=[...lines.values()].filter(list=>list.some(i=>active[i]));
    if(groups.some(list=>list.filter(i=>active[i]).length<2))continue;
    for(const list of groups)list.sort((i,j)=>x*(points[i][0]-points[j][0])+y*(points[i][1]-points[j][1]));
    const secondary=i=>x*points[i][1]-y*points[i][0];
    groups.sort((a,b)=>secondary(a[0])-secondary(b[0]));
    const arrangements=[groups];
    if(groups.length>1)arrangements.push([groups.flat()],[groups.slice().reverse().flat()]);
    for(const lists of arrangements)for(const d of [1,-1]){
      const p=points.map((_,i)=>i);
      for(const list of lists)for(const [j,i]of list.entries())p[i]=list[(j+d+list.length)%list.length];
      if(samples.every(t=>same(displace(t.before,p),t.after)))answer.set(p.join(),{p,because:['order'],groups:lists.length});
    }
  }
  return [...answer.values()];
}
// Individual possibilities suffice to answer a question about one
// binding. Enumerate complete dictionaries only for joint predictions
// or coupled conditions. An acceptance check may reject a full match.
export function dictionaries(allowed,{limit=128,nodes=8192,accept=x=>x}={}){
  const fit=injections(allowed.map(row=>row.map(v=>v?0:Infinity)));
  const answers=[];
  let conflicted=0,truncated=false;
  const report={};
  if(fit){
    const order=allowed.map((row,i)=>({i,n:row.filter(Boolean).length})).sort((a,b)=>a.n-b.n);
    const domains=order.map(({i})=>allowed[i].flatMap((_,j)=>fit.extra[i][j]===Infinity?[]:[j]));
    const slots=Array.from({length:allowed[0]?.length??0},(_,i)=>i);
    for(const row of allocations(domains,slots,{nodes,report})){
      const image=Array(row.length);
      for(let j=0;j<row.length;j++)image[order[j].i]=row[j];
      const item=accept(image);
      if(item===undefined){conflicted++;continue}
      if(answers.length>=limit){truncated=true;break}
      answers.push(item);
    }
    truncated||=report.cut;
  }
  return {answers,examined:report.examined??0,conflicted,truncated,decided:!truncated&&answers.length===1};
}

// Infer a stable assignment of the input components to output
// components. Each trial supplies a matrix of still permitted matches.
// A complete matching is a possible explanation, not proof. Refuse a
// truncated list: its enumeration order must not decide a majority.
export function consistentMaps(allowed,limit=128){
  const n=allowed.length;
  if(!n||allowed.some(row=>row.length!==n))throw Error('A square correspondence is required');
  const found=dictionaries(allowed,{limit,nodes:limit*(n+1)});
  if(!found.truncated)return found.answers;
}
