// A model is a partition of interventions. Compare its prediction to a
// command-independent process before incorporating any part of the return.
// Mere agreement is predictive evidence, not an identified hidden cause.
const ref=c=>Number(c.action_ref.slice(6));
const encode=c=>[ref(c),c.data?.x,c.data?.y].join('/');
const possible=['fixed','local','remote','coupled','shift','diffuse'];
const axes=[[0,0],[0,-1],[0,1],[-1,0],[1,0]];
export function effect(x,y,c){
 const id=ref(c),{x:u,y:v}=c.data??{},changes=[],lost=new Map(),gain=new Map();
 let near=0,far=0;
 for(let j=0;j<x.length;j++)for(let i=0;i<x[j].length;i++){
   const a=x[j][i],b=y[j][i];
   if(a===b)continue;
   changes.push([i,j]);
   if(id===6){
     const d=Math.max(Math.abs(u-i),Math.abs(v-j));
     if(d<=4)near++;if(d>=10)far++;
   }else if(axes[id]){
     if(!lost.has(a))lost.set(a,[]);
     if(!gain.has(b))gain.set(b,[]);
     lost.get(a).push([i,j]);gain.get(b).push([i,j]);
   }
 }
 const size=changes.length;
 if(!size)return {label:'fixed',size};
 if(id===6)return {label:near&&far?'coupled':near?'local':'remote',size,near,far};
 for(const [ink,from] of lost){
   const to=gain.get(ink);
   if(!to||from.length!==to.length||to.length<2)continue;
   const dx=to[0][0]-from[0][0],dy=to[0][1]-from[0][1];
   if(dx*axes[id][0]+dy*axes[id][1]<=0||dx*dy!==0)continue;
   if(from.every(([x,y],i)=>x+dx===to[i][0]&&y+dy===to[i][1]))
     return {label:'shift',size,from:from[0],to:to[0],mass:from.length};
 }
 return {label:'diffuse',size};
}
function site(rows,c){
 if(ref(c)!==6)return 'body';
 const {x,y}=c.data,ink=rows[y][x];
 const count=[1,2,3,4].filter(i=>rows[y+axes[i][1]]?.[x+axes[i][0]]===ink).length;
 return count>3?'interior':count>1?'edge':'point';
}
function forecast(table,key){
 const h=table.get(key),n=h?.n??0;
 const p=possible.map(k=>((h?.counts[k]??0)+.5)/(n+possible.length*.5));
 const winner=Math.max(...p);
 return {n,p,label:n&&p.filter(v=>v===winner).length===1?possible[p.indexOf(winner)]:'open'};
}
const dist=(p,q)=>p.reduce((s,v,i)=>s+(v-q[i])**2,0);
const round=n=>Math.round(n*1e5)/1e5;
export class Inquiry {
 evidence=new Map();
 scores=new Map();
 constructor(){this.boundary();}
 boundary(){
  this.previous='start';this.seen=new Set();this.overrides=0;this.last=undefined;
 }
 keys(b,c){
  const id=ref(c),role=site(b.rows,c);
  return ['clock','command/'+id,'role/'+role,'after/'+this.previous+'/'+id];
 }
 compare(b,c){
  const keys=this.keys(b,c);
  const options=keys.map(key=>({key,...forecast(this.evidence,key),
    advantage:this.scores.get(key.split('/')[0])??0}));
  const clock=options.shift();
  options.sort((a,b)=>b.advantage-a.advantage||b.n-a.n);
  const best=options.find(h=>h.n>=2&&h.label!=='open')??options[0];
  return {clock,best,options,keys};
 }
 choose(b,p){
   // Only replace a proven no-op at this very observation. Leave prepared
   // moves, role experiments and choices with a predicted effect alone.
   const tried=c=>this.seen.has(b.o.frame_hash+'|'+encode(c));
   if(!p||p.test||!['repeat','frontier'].includes(p.rule)||this.overrides>=2||
      !tried(p.command)||this.previous!=='fixed'||b.left<2)return p;
   let pick,priority=.18;
   for(const c of b.inputs){
     if(tried(c)||!b.o.available_action_refs.includes(c.action_ref))continue;
     const {clock,best}=this.compare(b,c);
     if(best.n<2||best.label==='open'||best.label===clock.label||best.label==='fixed')continue;
     const rank=dist(clock.p,best.p);
     if(rank>priority){priority=rank;pick=c}
   }
   if(!pick)return p;
   this.overrides++;
   return {rule:'causal-discriminate',cost:1,command:pick,support:1,operations:['C01','R03'],
     induction:{experiment:{kind:'contrast',hypotheses:['command or site','independent clock'],
       replaced:encode(p.command),path:[ref(pick)],terminal:false}}};
 }
 before(b,c){
   const {clock,best,options}=this.compare(b,c);
   this.last={clock,best,options};
   return this.last.record={law:best.key,support:best.n,expect:best.label,rival:clock.label,
     separation:round(dist(clock.p,best.p)),advantage:round(best.advantage)};
 }
 after(b,c,next,win){
   if(!this.last)return;
   const {clock,best,options,record}=this.last;
   this.last=undefined;
   if(win)return record.observed={label:'credit'};
   const outcome=effect(b.rows,next.rows,c);
   const truth=possible.map(k=>Number(k===outcome.label));
   const baseline=dist(clock.p,truth);
   for(const h of [clock,...options]){
     const v=this.evidence.get(h.key)??{n:0,counts:{}};
     v.n++;v.counts[outcome.label]=(v.counts[outcome.label]??0)+1;
     this.evidence.set(h.key,v);
     const type=h.key.split('/')[0];
     this.scores.set(type,(this.scores.get(type)??0)+baseline-dist(h.p,truth));
   }
   this.previous=outcome.label;
   if(!outcome.size)this.seen.add(b.o.frame_hash+'|'+encode(c));
   return record.observed={...outcome,baseline:round(baseline),error:round(dist(best.p,truth))};
 }
}