// The position being addressed, the pressure or activity in the
// network, and the local pieces are separate variables. The closure
// and the counts below also apply to hypothetical, not yet visible,
// changes to the network.
import {informativePair} from './controlled-pairs.mjs';
import {sameSequence as same,total as size,difference as changed,sameEncoding} from './collections.mjs';
import {pixel as read} from './geometry.mjs';
import {unit,contains} from './scene.mjs';
import {witness} from './witness.mjs';

export const spin=(a,k)=>a.map((_,i)=>a[(i+4-k%4)%4]);

// Use both halves of a link. Component size on its own does not
// establish a closed network or the absence of a cycle.
export function closure(sides,ports,origin){
 const labels=[],parts=[];
 let leaks=0,pairs=0;
 for(const i of ports.keys()){
   if(labels[i]!=null)continue;
   const group=[i],id=parts.length;
   labels[i]=id;
   for(const k of group)for(const [d,on]of ports[k].entries()){
     if(!on)continue;
     const j=sides[k][d];
     if(!ports[j]?.[d^2]){leaks++;continue}
     if(k<j)pairs++;
     if(labels[j]==null){labels[j]=id;group.push(j)}
   }
   parts.push(group);
 }
 const cycles=pairs-ports.length+parts.length;
 return {groups:parts,links:pairs,leaks,cycles,reach:parts[labels[origin]]};
}

// Sum of exposed ends = 2 * links + leaks. The number of
// independent cycles equals links - nodes + components. These two
// identities restrict which criteria can ever be separated by rotation.
export function portBudget(ports){
 const ends=size(ports.map(size)),nodes=ports.length;
 const surplus=ends-2*(nodes-1);
 return {ends,nodes,surplus,impossibleConnection:surplus<0,
   impossibleSeal:!!(ends%2),connectionForcesTree:surplus===0,
   connectedLeakAndCycleBudget:surplus<0?null:surplus};
}
export function operationTest(process,step,menu){
 const {cfg,route}=process,from=route[0].before,next=route[0].after;
 const a=step.command;
 if(cfg.paths||a.d!==6)return;
 const view=s=>[s.show.active.length,s.show.leaks,s.show.components,s.show.cycles];
 const identity=s=>[s.ports,s.focus];
 const apply=(s,cmd)=>operate(cfg,s,cmd);
 const contrast=informativePair(from,a,cfg.g.cells.filter(t=>t.i!==next.focus)
   .map(t=>({d:6,p:t.p})),{apply,view,identify:identity,terminal:s=>s.show.complete});
 // The same key may be equivalent at one address only. The automatic
 // fallback focus is a competing hypothesis until successfully observed.
 const channel={d:5};
 const substitute=s=>{
   if(!menu.includes(channel.d))return;
   const expected=apply(s,a),trial=apply(s,channel);
   return {requested:expected.focus,actual:trial.focus,
     equivalent:sameEncoding(identity(expected),identity(trial)),view:view(trial)};
 };
 return {a,...contrast&&{b:contrast.b,proof:contrast.proof},
   budget:portBudget(from.ports),channel,
   now:substitute(from),...!next.show.complete&&{again:substitute(next)}};
}

export function extension(paths,extent,i){
 const owner=paths.findIndex(p=>p.includes(i));
 if(owner<0)return;
 const rank=paths[owner].indexOf(i),was=extent[owner];
 const next=extent.slice();
 next[owner]=rank<was?rank:rank+1;
 return {owner,rank,was,next};
}
export function loads(g,active){
 const x=Array(g.n).fill(0),y=Array(g.m).fill(0);
 for(const i of active){
   const [a,b]=g.coord(i);x[a]++;y[b]++;
 }
 return {x,y};
}
const difference=(a,b)=>a.map((v,i)=>Math.sign(v-b[i]));
function sums(g,cfg,extent){
 const active=cfg.paths.flatMap((p,i)=>p.slice(0,extent[i])).sort((a,b)=>a-b);
 const {x,y}=loads(g,active);
 const compare=difference(x,cfg.x).concat(difference(y,cfg.y));
 return {active,x,y,compare,complete:compare.every(t=>t===0)};
}
function distribution(cfg,ports){
 const {reach,links,leaks,cycles,groups}=closure(cfg.sides,ports,cfg.root);
 const active=reach.slice().sort((a,b)=>a-b);
 return {links,leaks,cycles,components:groups.length,active,
   complete:groups.length===1&&!leaks&&(!cfg.tree||!cycles)};
}
function findRoot(s,g,net){
 const centers=g.cells.map(t=>read(s,t.p));
 const candidates=[];
 for(const [j,c]of centers.entries()){
   if(centers.indexOf(c)!==j||centers.lastIndexOf(c)!==j)continue;
   const {reach}=closure(net.sides,net.ports,j);
   const values=new Set(reach.filter(i=>i!==j).map(i=>centers[i]));
   if(values.size!==1)continue;
   const [light]=values;
   if(!centers.every((x,i)=>i===j||(x===light)===reach.includes(i)))continue;
   const [x,y]=g.cells[j].p;
   if(!unit.slice(1).every(([dx,dy])=>s.rows[y+dy]?.[x+dx]===light))continue;
   candidates.push({root:j,mark:c,light});
 }
 return candidates.length===1?candidates[0]:undefined;
}
export function conduit(s,g,net,choice){
 const cfg={...choice,bg:net.bg,sides:net.sides,exact:net.exact,g,base:net.ports,
   w:s.w,h:s.h};
 if(choice.paths){
   const colors=new Set(g.cells.map(t=>read(s,t.p)));
   if(colors.size!==1)return;
   cfg.idle=[...colors][0];
   const extent=choice.paths.map(()=>0);
   cfg.initial={extent,show:sums(g,cfg,extent)};
 }else{
   const root=findRoot(s,g,net);if(!root)return;
   Object.assign(cfg,root);
   // Demand a tree only when conservation already forces that type.
   cfg.tree=net.ports.reduce((k,p)=>k+size(p),0)===2*(g.cells.length-1);
   cfg.initial={ports:net.ports,show:distribution(cfg,net.ports)};
 }
 return cfg;
}
export function operate(cfg,prior,cmd){
 let focus=prior.focus,edit=false;
 const g=cfg.g;
 if(cmd.d===6){
   const slot=g.cells.find(v=>contains(v.bbox,cmd.p));
   if(slot){focus=slot.i;edit=true}
 }else if(cmd.d>=1&&cmd.d<=4){
   focus=focus==null?0:g.neighbor(focus,unit[cmd.d])??focus;
 }else if(cmd.d===5){focus??=0;edit=true}
 else return;
 if(!edit)return {...prior,focus,edit:false};
 if(cfg.paths){
   const change=extension(cfg.paths,prior.extent,focus);
   if(!change)return;
   return {focus,edit,change,extent:change.next,show:sums(g,cfg,change.next)};
 }
 const ports=prior.ports.slice();
 ports[focus]=spin(ports[focus],cfg.sense);
 return {focus,edit,ports,show:distribution(cfg,ports)};
}
export function delta(a,b){
 const {active,complete,...facts}=b.show;
 return {focus:b.focus,edit:b.edit,complete,...facts,
   added:changed(active,a.show.active),removed:changed(a.show.active,active),
   ...b.change&&b.edit&&{path:b.change.owner,rank:b.change.rank,from:b.change.was,to:b.extent[b.change.owner]}};
}
export function correction(cfg,state,goal){
 if(goal.extent)return goal.extent.flatMap((wanted,j)=>{
   const current=state.extent[j];
   if(current===wanted)return [];
   return [cfg.paths[j][current>wanted?wanted:wanted-1]];
 });
 const out=[];
 for(const [i,r]of goal.ports.entries()){
   let k=0;
   while(k<4&&!same(spin(state.ports[i],k*cfg.sense),r))k++;
   if(k===4)return;
   for(let j=0;j<k;j++)out.push(i);
 }
 return out;
}

// A drawn frame may be one sample narrower than the detected cell.
// Require four corners of a single rectangle. Test an inset on either
// side of each axis, with no distinguished top or left. The four ink
// samples must remain distinct from each other and the central ports.
export function cornerFocus(cells,bg,rows){
 let found;
 function mark([x,y,r,b]){
   // Two opposite insets would also admit an interior block.
   const dx=r-x>=4?1:0,dy=b-y>=4?1:0;
   for(let a=x;a<=x+dx;a++)for(let c=y;c<=y+dy;c++){
     const ink=rows[c]?.[a];
     if(ink==null||ink===bg)continue;
     for(let i=r;i>=r-dx+(a-x)&&i>a;i--)if(rows[c]?.[i]===ink)
       for(let j=b;j>=b-dy+(c-y)&&j>c;j--)if(rows[j]?.[a]===ink&&rows[j]?.[i]===ink)return true;
   }
   return false;
 }
 for(const cell of cells)if(mark(cell.bbox)){
   if(found!==undefined)return null;
   found=cell.i;
 }
 return found;
}
export function reading(cfg,s,measure){
 if(!s||cfg.w!==s.w||cfg.h!==s.h)return;
 const points=cfg.g.cells.map(t=>read(s,t.p));
 const focus=cornerFocus(cfg.g.cells,cfg.bg,s.rows);
 if(focus===null)return;
 if(cfg.paths){
   if(!cfg.g.cells.every(({bbox},i)=>{
     // Corner marks can split the ink on a side of the focused tile.
     const t=measure(s,bbox,cfg.bg,cfg.exact&&i!==focus);
     return t&&same(t,cfg.base[i]);
   }))return;
   const active=points.flatMap((c,i)=>c===cfg.idle?[]:[i]);
   if(new Set(active.map(i=>points[i])).size>1)return;
   const extent=cfg.paths.map(path=>path.filter(i=>active.includes(i)).length);
   const derived=sums(cfg.g,cfg,extent);
   if(!same(derived.active,active))return;
   const symbols=cfg.marks?.map(m=>[...new Set(m.map(p=>read(s,p)))]);
   if(symbols?.some(v=>v.length!==1))return;
   return {focus,active,extent,x:derived.x,y:derived.y,inks:symbols?.map(x=>x[0])};
 }
 if(points[cfg.root]!==cfg.mark)return;
 const active=points.flatMap((c,i)=>i===cfg.root||c===cfg.light?[i]:[]);
 const ports=cfg.g.cells.map(t=>{
   let profile=measure(s,t.bbox,cfg.bg,cfg.exact);
   const movable=p=>p&&p.some((_,d)=>same(p,spin(cfg.base[t.i],d)));
   if(!movable(profile)&&t.i===focus&&focus===cfg.root){
     // An inset identifying the source can fill the whole remaining
     // tile under a selection border. Inspect the actual seam outside
     // it and preserve the piece's rotation orbit.
     const [x,y]=t.p,[a,b,r,z]=t.bbox;
     profile=[[x,b-1],[r+1,y],[x,z+1],[a-1,y]].map(p=>Number(read(s,p)===cfg.light));
   }
   return movable(profile)?profile:undefined;
 });
 if(ports.some(v=>!v))return;
 return {focus,active,ports};
}
export function reconcile(cfg,predicted,scene,credit,film,measure){
 const get=s=>reading(cfg,s,measure);
 const source=credit?witness(film,get,v=>JSON.stringify(v)):undefined;
 const actual=credit?source?.data:get(scene);
 const check={credit:predicted.show.complete===credit};
 if(!actual)return {...check,missing:true};
 const focus=actual.focus===predicted.focus;
 const active=same(actual.active,predicted.show.active);
 const local=cfg.paths?same(actual.extent,predicted.extent):
   actual.ports.every((p,i)=>same(p,predicted.ports[i]));
 return {...check,focus,active,local,actual,...source&&{frames:source.indices}};
}
export function feedback(signs,inks,calibration=new Map(),record=false){
 if(!inks||!signs||inks.length!==signs.length)return;
 let predicted=0,hits=0;
 const contradictions=[];
 for(const [j,q]of signs.entries()){
   if(calibration.has(q)){
     predicted++;
     if(calibration.get(q)===inks[j])hits++;
     else contradictions.push(j);
   }
 }
 if(record){
   for(const [j,q]of signs.entries())if(!calibration.has(q))calibration.set(q,inks[j]);
 }
 return {predicted,hits,contradictions};
}
export function correctionPath(cfg,state,goal,limit){
 const order=correction(cfg,state,goal);
 if(!order?.length||order.length>limit)return;
 const steps=[],route=[];
 for(const i of order){
   const {p,bbox}=cfg.g.cells[i],command={d:6,p};
   const after=operate(cfg,state,command),effect=delta(state,after);
   if(!after.edit||after.show.complete!==(steps.length+1===order.length))return;
   const sites=effect.added.concat(effect.removed).map(j=>cfg.g.cells[j].p);
   const check=cfg.paths?{sites}:{ports:{bg:cfg.bg,exact:cfg.exact,before:state.ports[i],after:after.ports[i]}};
   steps.push({command,to:i,box:bbox,...check});
   route.push({before:state,after,effect});
   state=after;
 }
 return {steps,route};
}
// A competing skill can change the board without invalidating the
// objective. Salvage a suffix only on a fully recognized transition.
export function resume(p,cmd,n,left,measure){
 const process=p.process;
 if(!process||!n)return;
 const {cfg,route,goal}=process;
 const current=route[0]?.before;
 if(!current)return;
 const moved=operate(cfg,current,cmd);
 if(!moved||moved.show.complete)return;
 const proof=reconcile(cfg,moved,n,false,undefined,measure);
 if(!proof.local||!proof.active||!proof.focus||!proof.credit)return;
 const path=correctionPath(cfg,moved,goal,left);
 if(!path)return;
 return {...path,effect:delta(current,moved)};
}
export function observeProcess(process,n,credit,film,measure){
 const {cfg,route}=process;
 const predicted=route[0].after;
 const {actual,...checks}=reconcile(cfg,predicted,n,credit,film,measure);
 const valid=checks.local&&checks.active&&checks.focus&&checks.credit;
 const signs=feedback(predicted.show.compare,actual?.inks,cfg.calibration,valid);
 return {...checks,...signs&&{signs},compatible:checks.missing?undefined:valid};
}
