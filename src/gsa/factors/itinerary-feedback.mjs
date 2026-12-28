// A traversal needs an independent readout of the state it claims to
// visit. A pixel change under a click can also be a timer or a refusal.
import {pixel as at} from './geometry.mjs';
import {hollow} from './readouts.mjs';
import {revisit} from './continuations.mjs';

const uniform=xs=>new Set(xs).size===1?xs[0]:undefined;
function border(s,t){
 const c=s.rows[t.y][t.x];
 for(let x=t.x;x<=t.r;x++)if(s.rows[t.y][x]!==c||s.rows[t.s][x]!==c)return;
 for(let y=t.y+1;y<t.s;y++)if(s.rows[y][t.x]!==c||s.rows[y][t.r]!==c)return;
 return c;
}

// Recover the column describing each factor from its range, rather
// than from its position in the sample. Abstain on ambiguous bindings.
export function catalogue(s,{population,controls,palettes}){
 if(!population||!controls)return;
 const {a,b}=population[0];
 const columns=palettes.map(()=>new Map());
 for(let j=1;j<b-1;j++)for(let i=1;i<a-1;i++){
   const v=population.map(t=>s.rows[t.y+j][t.x+i]);
   const range=new Set(v);
   for(const [k,p]of palettes.entries())if(range.size===p.length&&p.every(c=>range.has(c)))columns[k].set(v.join(),v);
 }
 if(columns.some(c=>c.size!==1))return;
 const values=columns.map(c=>c.values().next().value);
 const samples=new Map(population.map((t,i)=>[values.map(p=>p[i]).join(),t]));
 if(samples.size!==population.length)return;
 const addresses=controls.map(t=>t.p),current=addresses.map(p=>at(s,p));
 const first=samples.get(current.join());
 if(!first)return;
 const focus=border(s,first),neutral=uniform(population.filter(t=>t!==first).map(t=>border(s,t)));
 if(focus==null||neutral==null||focus===neutral)return;
 return {samples,addresses,palettes,focus,neutral,seen:new Set([current.join()]),
   directions:palettes.map(p=>p.length===2?[1]:[1,-1])};
}

// A separated population may represent remaining opportunities. Observe
// the competing interpretations and retire those contradicted by a trial.
function registers(s,m,count){
 const bounds=m.box??m.controls?.reduce((b,t)=>b.map((v,i)=>i<2?Math.min(v,t.bbox[i]):Math.max(v,t.bbox[i])),[s.w,s.h,0,0]);
 if(!bounds)return [];
 const groups=[];
 for(const ts of s.kinds.values()){
   if(ts.length<Math.max(2,count)||!ts[0].rectangular)continue;
   if(![0,1].some(d=>ts.every(t=>t.bbox[d+2]<bounds[d])||ts.every(t=>t.bbox[d]>bounds[d+2])))continue;
   groups.push({base:ts[0].color,points:ts.map(t=>t.p),left:ts.length});
 }
 return groups;
}
export function expectations(s,m,count){
 const meters=registers(s,m,count);
 const data={meters,path:[m.start],law:m.law};
 if(m.sites){
   const p=m.sites[m.start];
   const ring=s.objects.filter(t=>t.p[0]===p[0]&&t.p[1]===p[1]&&hollow(t)).sort((a,b)=>a.area-b.area)[0];
   if(ring)data.mark={kind:ring.kind,sites:m.sites};
   if(m.law==='directed'){
     const possible=m.edges[m.start].filter(t=>t.to!==m.goal);
     const ink=uniform(possible.map(t=>at(s,t.command.p)));
     if(ink!=null)data.rays={ink,sites:m.sites,edges:m.edges,goal:m.goal};
   }
 }
 data.table=catalogue(s,m);
 return data;
}
export function forecastVisit(s,data,step){
 if(!data)return;
 const {mark,rays,table,path}=data;
 const forecast={};
 if(mark)forecast.marker=mark.sites[step.to];
 if(rays)forecast.offered=rays.edges[step.to].filter(t=>t.to!==rays.goal).map(t=>t.to);
 if(data.meters.length)forecast.reserves=data.meters.map(m=>m.left-1);
 if(table){
   const k=step.factor,p=table.palettes[k];
   const current=table.addresses.map(q=>at(s,q)),i=p.indexOf(current[k]);
   forecast.outcomes=table.directions[k].flatMap(d=>{
     const value=current.slice();
     value[k]=p[(i+p.length+d)%p.length];
     const sample=table.samples.get(value.join());
     return sample?[{value,d,site:[sample.x,sample.y],fresh:!table.seen.has(value.join())}]:[];
   });
 }
 if(data.law!=='directed')forecast.first=!path.includes(step.to);
 return forecast;
}
export function checkVisit(n,data,predicted,step,learn=false){
 if(!data||!predicted||!n)return;
 const {mark,rays,table}=data;
 const observed={};
 if(mark){
   const [x,y]=predicted.marker;
   observed.marker=n.kinds.get(mark.kind)?.some(t=>t.p[0]===x&&t.p[1]===y)??false;
 }
 if(rays)observed.offered=rays.sites.every((p,i)=>i===step.to||i===rays.goal||
   (at(n,p)===rays.ink)===predicted.offered.includes(i));
 if(data.meters.length){
   const left=data.meters.map(m=>m.points.filter(p=>at(n,p)===m.base).length);
   observed.reserves=left.map((n,i)=>n===predicted.reserves[i]);
   if(learn)data.meters=data.meters.flatMap((m,i)=>observed.reserves[i]?[{...m,left:left[i]}]:[]);
 }
 if(table){
   const now=table.addresses.map(p=>at(n,p)).join();
   const option=predicted.outcomes.find(t=>t.value.join()===now);
   observed.value=!!option;
   observed.membership=!!option&&option.fresh===predicted.first;
   observed.focus=!!option&&border(n,table.samples.get(now))===table.focus;
   const used=new Set();
   observed.retained=true;
   for(const [key,sample]of table.samples)if(key!==now){
     const c=border(n,sample);
     if(table.seen.has(key)){
       if(c==null||c===table.neutral||c===table.focus)observed.retained=false;
       used.add(c);
     }else if(c!==table.neutral)observed.retained=false;
   }
   if(used.size>1)observed.retained=false;
   if(learn&&option){
     table.directions[step.factor]=[option.d];
     table.seen.add(now);
   }
 }
 if(learn)data.path=revisit(data.path,step.to,data.law==='coverage').path;
 // The timing and display of auxiliary highlights may differ from the
 // hypothesis. A contradictory position or tuple invalidates the suffix.
 observed.compatible=[observed.marker,observed.value,observed.membership,observed.focus,observed.retained].every(t=>t!==false);
 return observed;
}
