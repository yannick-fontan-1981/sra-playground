// Public observations only. Rival readings have to predict different effects
// of the same intervention. Absence of a credit is never a positive label.
import {parts,dirs} from './causal-relations.mjs';
const range=n=>Array.from({length:n},(_,i)=>i);
const actions=[1,2,3,4];
const unique=a=>[...new Set(a)];
const key=(x,y)=>x+','+y;
const cmd=d=>({action_ref:'ACTION'+d,data:{}});
const click=([x,y])=>({action_ref:'ACTION6',data:{x,y}});
const cell=(rows,x,y,w)=>rows.slice(y,y+w).flatMap(l=>l.slice(x,x+w));
const motion=(p,d,s)=>p.map((v,i)=>v+dirs[d][i]*s);
const distance=(p,q)=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);
const transforms=[(x,y)=>[x,y],(x,y)=>[-x,y],(x,y)=>[x,-y],(x,y)=>[-x,-y],
 (x,y)=>[y,x],(x,y)=>[-y,x],(x,y)=>[y,-x],(x,y)=>[-y,-x]];

// Infer whether an inset describes its neighbours. Learn a symbol-to-
// equality rule and orientation from complete demonstrations, not the paint.
// A credited inset convention can recur on sparse layouts. Ignore absent
// neighbours and overlays, never infer an action on a non-uniform tile.
function reuse(rows,squares,prior){
 const {w,s,positive,negative,orientation}=prior;
 const targets=new Map(),evidence=new Set();
 // A marked tile may affect its neighbours. Treat it before the ordinary
 // tiles and measure the resulting colours again, including satisfied ones.
 const marked=[];
 const points=new Set(squares.filter(t=>t.w===w).map(t=>key(t.x,t.y)));
 for(const t of squares.filter(t=>t.w===w))for(const d of actions){
  const [x,y]=motion([t.x,t.y],d,s);
  if(points.has(key(x,y))||x<0||y<0||y+w>rows.length||x+w>rows[0].length)continue;
  const a=range(9).map(i=>unique(cell(rows,x+i%3*w/3,y+Math.floor(i/3)*w/3,w/3)));
  const f=a.flat();
  if(f.length!==9||f[4]===f[1]||![0,2,6,8].every(i=>f[i]===f[4])||![3,5,7].every(i=>f[i]===f[1]))continue;
  marked.push({x,y,w,ink:f[4],marked:true});points.add(key(x,y));
 }
 const tiny=w/3;
 for(const t of [...marked,...squares.filter(t=>t.w===w)])for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
  if(!u&&!v)continue;
  const x=t.x-u*s,y=t.y-v*s;
  if(x<0||y<0||y+w>rows.length||x+w>rows[0].length)continue;
  const chips=range(9).map(i=>unique(cell(rows,x+i%3*tiny,y+Math.floor(i/3)*tiny,tiny)));
  if(chips.some(a=>a.length!==1))continue;
  const mask=chips.flat(),ink=mask[4];
  if(mask.filter(c=>c===ink).length!==1||!mask.includes(positive)||!mask.includes(negative))continue;
  const [a,b]=transforms[orientation](u,v),value=mask[(b+1)*3+a+1];
  if(value!==positive&&value!==negative)continue;
  evidence.add(key(x,y));
  if(!targets.has(t))targets.set(t,{equal:new Set(),avoid:new Set()});
  const r=targets.get(t);
  (value===positive?r.equal:r.avoid).add(ink);
 }
 if(evidence.size<1)return;
 const edits=[];
 for(const [t,{equal,avoid}] of targets){
  const to=[...equal][0];
  if(equal.size>1||avoid.has(to))return;
  if(marked.length||t.size!==t.w*t.w||(equal.size&&t.ink!==to)||(!equal.size&&avoid.has(t.ink))){
   const n=Math.floor(w/2);
   edits.push({point:[t.x+n,t.y+n],to,avoid:[...avoid],marked:t.marked});
  }
 }
 if(edits.length)return {...prior,edits,examples:0,prior:true,kind:'template',index:0,tries:0};
}
export function neighbourhood(rows,shapes,prior){
 const panels=[];
 const squares=shapes.filter(a=>a.w===a.h&&a.size===a.w*a.w);
 if(prior){
  // A single edge mark suggests coupling in that direction. Work from
  // the opposite edge so already checked cells are not affected again.
  const pinned=shapes.filter(t=>t.w===prior.w&&t.h===t.w&&t.size*9===8*t.w*t.w);
  const oriented=pinned.map(t=>{
   const k=t.w/3;
   const missing=range(9).filter(i=>cell(rows,t.x+i%3*k,t.y+Math.floor(i/3)*k,k).every(c=>c!==t.ink));
   if(missing.length!==1||![1,3,5,7].includes(missing[0]))return;
   return [missing[0]%3-1,Math.floor(missing[0]/3)-1];
  });
  if(pinned.length>=3&&oriented.every(Boolean)&&unique(oriented.map(String)).length===1){
   const [dx,dy]=oriented[0];
   const coupled=reuse(rows,pinned,prior);
   if(coupled){
    coupled.edits.sort((a,b)=>dx*(a.point[0]-b.point[0])+dy*(a.point[1]-b.point[1]));
    coupled.edits.forEach(t=>t.marked=true);
    return coupled;
   }
  }
  return reuse(rows,squares,prior);
 }
 for(const w of unique(squares.map(a=>a.w).filter(n=>n>=3&&n%3===0))){
  const tiles=squares.filter(a=>a.w===w);
  if(tiles.length<6)continue;
  const by=new Map(tiles.map(t=>[key(t.x,t.y),t]));
  for(let s=w+1;s<=2*w;s++){
   const seen=new Set();
   for(const t of tiles)for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
    const x=t.x+dx*s,y=t.y+dy*s,id=key(x,y);
    if(x<s||y<s||x+s+w>rows[0].length||y+s+w>rows.length||by.has(id)||seen.has(id))continue;
    seen.add(id);
    const small=w/3;
    const mask=range(9).map(i=>unique(cell(rows,x+i%3*small,y+Math.floor(i/3)*small,small)));
    if(mask.some(a=>a.length!==1)||unique(mask.flat()).length!==3)continue;
    const ink=mask[4][0];
    if(mask.flat().filter(c=>c===ink).length!==1)continue;
    const neighbours=range(9).filter(i=>i!==4).map(i=>{
     const u=i%3-1,v=Math.floor(i/3)-1;
     return {u,v,t:by.get(key(x+s*u,y+s*v))};
    });
    if(neighbours.every(a=>a.t))panels.push({ink,w,s,x,y,mask:mask.flat(),neighbours});
   }
  }
 }
 if(!panels.length||unique(panels.map(p=>p.s)).length!==1)return;
 const mixed=panels.filter(p=>unique(p.neighbours.map(a=>a.t.ink)).length>1);
 const blank=panels.filter(p=>!mixed.includes(p));
 if(!blank.length)return;
 const rules=[];
 for(const orientation of range(transforms.length)){
  const readings=panels.map(p=>p.neighbours.map(({t,u,v})=>{
   const [i,j]=transforms[orientation](u,v);
   return {t,ink:p.ink,symbol:p.mask[(j+1)*3+i+1]};
  }));
  const votes=readings.flat().filter(a=>mixed.some(p=>p.neighbours.some(n=>n.t===a.t)));
  const positives=unique(votes.filter(a=>a.t.ink===a.ink).map(a=>a.symbol));
  if(votes.some(a=>positives.includes(a.symbol)!==(a.t.ink===a.ink)))continue;
  if(mixed.length&&positives.length!==1)continue;
  if(!mixed.length&&(!prior||orientation!==prior.orientation))continue;
  const positive=mixed.length?positives[0]:prior.positive;
  if(!readings.every(r=>r.some(a=>a.symbol===positive)))continue;
  const constraints=new Map();
  for(const a of readings.flat()){
   const k=key(a.t.x,a.t.y);
   if(!constraints.has(k))constraints.set(k,{t:a.t,equal:new Set(),avoid:new Set()});
   const v=constraints.get(k);
   (a.symbol===positive?v.equal:v.avoid).add(a.ink);
  }
  const edits=[];
  let conflict=false;
  for(const {t,equal,avoid} of constraints.values()){
   const to=[...equal][0];
   if(equal.size>1||avoid.has(to)){conflict=true;break}
   if((equal.size&&t.ink!==to)||(!equal.size&&avoid.has(t.ink))){
    const offset=Math.floor(t.w/2);
    edits.push({point:[t.x+offset,t.y+offset],to,avoid:[...avoid]});
   }
  }
  if(!conflict&&edits.length)rules.push({orientation,positive,edits});
 }
 if(rules.length!==1)return;
 const {w,s,mask,ink}=panels[0],negative=mask.find(a=>a!==ink&&a!==rules[0].positive);
 return {...rules[0],w,s,negative,examples:mixed.length,prior:!mixed.length,kind:'template',index:0,tries:0};
}

// Identify the lattice from the difference between a solid surround
// enclosing floor (possible destination) and one enclosing another ink.
// A second explanation treats the latter as fixed obstacles.
const pixels=(r,x,y)=>[...r[y].slice(x,x+3),...r[y+1].slice(x,x+3),...r[y+2].slice(x,x+3)];
const allSame=(a,indices,v)=>indices.every(i=>a[i]===v);
const rim=[0,1,2,3,5,6,7,8],corners=[0,2,6,8],arms=[1,3,5,7];
export function lattices(rows){
 const w=rows[0].length,h=rows.length,models=[];
 for(let ox=0;ox<3;ox++)for(let oy=0;oy<3;oy++){
  const cells=new Map(),plain=new Map(),rings=[],stars=[];
  for(let y=oy;y+3<=h;y+=3)for(let x=ox;x+3<=w;x+=3){
   const a=pixels(rows,x,y),pos=y*w+x;
   cells.set(pos,a);
   if(allSame(a,rim,a[0])){
    if(a[4]===a[0])plain.set(a[0],1+(plain.get(a[0])??0));
    else rings.push(pos);
   }else if(allSame(a,corners,a[0])&&a[0]!==a[4]&&arms.filter(i=>a[i]===a[4]).length>=3)stars.push(pos);
  }
  if(!stars.length||rings.length<2)continue;
  const actors=stars.filter(p=>arms.some(i=>cells.get(p)[i]!==cells.get(p)[4]));
  if(actors.length!==1)continue;
  const from=actors[0],floor=cells.get(from)[0];
  const exits=rings.filter(p=>cells.get(p)[4]===floor);
  if(exits.length!==1||!(plain.get(floor)>3))continue;
  const goal=exits[0],gates=rings.filter(p=>p!==goal&&stars.some(i=>i!==from&&cells.get(i)[4]===cells.get(p)[0]));
  const pads=stars.filter(p=>p!==from&&gates.some(i=>cells.get(i)[0]===cells.get(p)[4]));
  const boxes=rings.filter(p=>p!==goal&&!gates.includes(p));
  if(!boxes.length||boxes.length>12||boxes.length<pads.length||stars.length!==pads.length+1)continue;
  const walk=new Set([from,goal,...rings,...stars]),fluid=new Set();
  for(const [p,a] of cells){
   if(!allSame(a,[...rim,4],a[0]))continue;
   if(a[0]===floor)walk.add(p);
   else if(a[0]!==rows[0][0]&&plain.get(a[0])>=3)fluid.add(p);
  }
  models.push({kind:'transport',w,from,goal,boxes,gates,pads,walk,fluid,floor,actor:cells.get(from)[4],
   xy:p=>[p%w,Math.floor(p/w)],delta:actions.map(d=>3*(dirs[d][0]+dirs[d][1]*w))});
 }
 return models;
}

// Search position, displaced material and newly traversable cells together.
// A whole line may shift, but a piece lost to a gap cannot also cover a pad.
// Weighted best-first search for layouts where every cargo has a
// corresponding receptacle. The order is heuristic, not a proof of optimality.
function estimate(m,p,b){
 if(!m.pads.length||b.length!==m.pads.length||b.length>5)return 0;
 const dist=(u,v)=>distance(m.xy(u),m.xy(v))/3;
 const remaining=b.filter(x=>!m.pads.includes(x));
 if(!remaining.length)return dist(p,m.goal);
 const goals=m.pads.filter(x=>!b.includes(x));
 function assign(boxes,i){
  if(i===goals.length)return 0;
  return Math.min(...boxes.map(x=>dist(x,goals[i])+assign(boxes.filter(y=>y!==x),i+1)));
 }
 let near=Infinity;
 for(const x of remaining)for(const d of m.delta){
  if(m.walk.has(x-d)&&m.walk.has(x+d))near=Math.min(near,dist(p,x-d));
 }
 return 3*assign(remaining,0)+Math.min(near,12);
}
export function transport(m,budget,fixed=false,limit=85000){
 const {walk,fluid,gates,pads,goal,delta}=m;
 const buckets=new Map(),seen=new Map();
 let low=0,count=0;
 function offer(p,b,bridges,path){
  const weight=path.length+estimate(m,p,b);
  if(!buckets.has(weight))buckets.set(weight,[]);
  buckets.get(weight).push({p,b,bridges,path});
  low=Math.min(low,weight);count++;
 }
 offer(m.from,m.boxes,[],'');
 while(count){
  while(!buckets.get(low)?.length)low++;
  const {p,b,bridges,path}=buckets.get(low).pop();count--;
  const sig=p+'/'+b.join(',')+'/'+bridges.join(',');
  if(seen.get(sig)<=path.length)continue;
  seen.set(sig,path.length);
  if(seen.size>limit||count>limit*3)break;
  if(p===goal)return [...path].map(Number);
  if(path.length>=budget)continue;
  const shut=gates.length&&!pads.every(t=>b.includes(t));
  const open=t=>(walk.has(t)||bridges.includes(t))&&!(shut&&gates.includes(t));
  for(const d of actions){
   const step=delta[d-1],next=p+step;
   if(!open(next))continue;
   let cargo=b,crossings=bridges;
   if(b.includes(next)){
    if(fixed)continue;
    let dest=next+step;
    while(b.includes(dest))dest+=step;
    cargo=b.filter(t=>t!==next);
    if(open(dest))cargo.push(dest);
    else if(fluid.has(dest)&&cargo.length>=pads.length)crossings=[...bridges,dest].sort((a,b)=>a-b);
    else continue;
    cargo.sort((a,b)=>a-b);
   }
   offer(next,cargo,crossings,path+d);
  }
 }
}

// A split outline and an isolated moving mark offer two possible controls.
// A distinctive member of a repeated boundary family is a third role.
export function rendezvous(rows,shapes){
 const cups=shapes.filter(t=>Math.abs(t.w-t.h)===1&&Math.max(t.w,t.h)>=4&&t.size===2*Math.min(t.w,t.h)+Math.max(t.w,t.h)-2);
 const targets=cups.filter(t=>cups.filter(q=>q.ink===t.ink).length===1);
 if(cups.length<4||targets.length!==1)return;
 const t=targets[0],s=Math.max(t.w,t.h),horizontal=t.w<t.h;
 const proposals=[];
 for(const mark of shapes.filter(c=>c.w===s-1&&c.h===s-1&&c.size===2*c.w-1)){
  const goal=[t.x,t.y],start=[mark.x,mark.y];
  if(horizontal?start[1]!==goal[1]:start[0]!==goal[0])continue;
  const axis=horizontal?0:1;
  const travel=Math.sign(goal[axis]-start[axis]);
  if(!travel||Math.abs(start[axis]-goal[axis])<3*s)continue;
  if(travel>0)goal[axis]-=1;
  if(distance(goal,start)%s!==0)continue;
  const ticks=distance(goal,start)/s;
  const forward=horizontal?(travel>0?4:3):(travel>0?2:1);
  const meet=motion(goal,forward,-s);
  for(let y=goal[1]%s;y+s<=rows.length;y+=s)for(let x=goal[0]%s;x+s<=rows[0].length;x+=s){
   const a=cell(rows,x,y,s),ink=a[0];
   if(ink===mark.ink||a.filter(v=>v===ink).length!==4||![s-1,s*s-s,s*s-1].every(i=>a[i]===ink))continue;
   const from=[x,y],steps=distance(from,meet)/s;
   if(steps>ticks-1||(ticks-1-steps)%2||from[1-axis]===goal[1-axis])continue;
   const route=[];
   let p=from;
   while(route.length+steps<ticks-1)route.push(forward,forward===4?3:forward===3?4:forward===1?2:1);
   while(distance(p,meet)){
    const d=actions.find(i=>dirs[i][axis]&&distance(motion(p,i,s),meet)<distance(p,meet))??
     actions.find(i=>distance(motion(p,i,s),meet)<distance(p,meet));
    route.push(d);p=motion(p,d,s);
   }
   proposals.push({kind:'intercept',from,goal,route:[...route,forward],s,ink,mark:mark.ink,start,forward});
  }
 }
 if(proposals.length===1)return proposals[0];
}
const fits=(rows,e)=>{
 const [x,y]=e.point,ink=rows[y][x];
 return e.to==null?!e.avoid.includes(ink):ink===e.to;
};
const footprint=(r,[x,y],s,ink)=>[r[y][x],r[y][x+s-1],r[y+s-1][x],r[y+s-1][x+s-1]].every(v=>v===ink);
export class Competition{
 boundary(){this.model=undefined;this.stopped=false;this.lastRef=undefined;this.pending=undefined}
 credit(){
  // Commit the demonstrated convention only when the environment advances.
  if(this.pending&&!this.fresh)this.prior=this.pending;
  this.pending=undefined;
 }
 start(b){
  const rows=b.rows,available=d=>b.o.available_action_refs.includes('ACTION'+d);
  const shapes=parts(rows);
  const candidates=[];
  if(available(6)){
   const n=neighbourhood(rows,shapes,this.prior);
   if(n)candidates.push(n);
  }
  if(actions.every(available)){
   const intercept=rendezvous(rows,shapes);
   if(intercept){
    // A stationary goal or a rendezvous? The other control assignment
    // predicts the marked body should respond immediately to steering.
    const direct=range(distance(intercept.start,intercept.goal)/intercept.s).map(()=>intercept.forward);
    intercept.direct=direct;
    if(this.fixed)intercept.route=direct;
    candidates.push(intercept);
   }
   const layouts=lattices(rows);
   if(layouts.length===1){
    const m=layouts[0];
    const baseline=transport(m,b.left,true);
    const route=baseline??(this.fixed?undefined:transport(m,b.left,false,m.boxes.length<=3&&m.pads.length===1?340000:85000));
    if(route)candidates.push({...m,route,baseline});
   }
  }
  if(candidates.length===1)return {...candidates[0],index:0,observations:[]};
 }
 propose(b){
  if(this.stopped)return;
  if(this.lastRef&&this.lastRef!==b.o.observation_ref){this.stopped=true;return}
  const m=this.model??=this.start(b);
  if(!m){this.stopped=true;return}
  const i=m.index;
  const record={kind:m.kind,prior:!!m.prior,evidence:m.observations.slice(-4)};
  const predict=(command,cost,check)=>{
   if(cost<1||cost>b.left){this.stopped=true;return}
   return {command,cost,support:18,rule:'compete-'+m.kind,operations:['C01','S03','R03'],
    induction:{competition:record},test:next=>{
     this.pending=undefined;
     this.lastRef=next.o.observation_ref;
     const success=check(next.rows);
     if(success===false)this.stopped=true;
     return success;
    }};
  };
  if(m.kind==='template'){
   while(m.index<m.edits.length&&fits(b.rows,m.edits[m.index])){m.index++;m.tries=0}
   const e=m.edits[m.index];
   if(!e||m.tries>=4){this.stopped=true;return}
   const [x,y]=e.point,old=b.rows[y][x];
   const {orientation,positive,negative,w,s}=m;
   const left=m.edits.slice(m.index).filter(t=>!fits(b.rows,t));
   const n=m.examples;
   Object.assign(record,{roles:['local instruction','passive display'],intent:'satisfy neighbourhood',
    rivals:['edit surrounds','select centre'],examples:n,target:e.point,forecast:left.map(t=>t.point),
    expected:e.to,excluded:e.avoid,marked:!!e.marked});
   if(n)this.pending={orientation,positive,negative,w,s};
   return predict(click(e.point),e.marked?1:left.length,rows=>{
    if(rows[y][x]===old)return false;
    const affected=m.edits.filter(t=>rows[t.point[1]][t.point[0]]!==b.rows[t.point[1]][t.point[0]]).length;
    m.observations.push(affected>1?'coupled edit':'local edit');
    m.tries++;
    return true;
   });
  }
  const route=m.route.slice(i),d=route[0];
  if(!d){this.stopped=true;return}
  const end=route.length===1;
  if(m.kind==='transport'){
   const next=m.from+m.delta[d-1],pushing=m.boxes.includes(next);
   let dest=next;
   while(m.boxes.includes(dest))dest+=m.delta[d-1];
   const crosses=pushing&&m.fluid.has(dest);
   Object.assign(record,{roles:['movable cargo','fixed obstruction'],intent:m.pads.length?'cover switches then exit':'clear passage',
    rivals:['avoid obstacles','displace material'],fixedCost:m.baseline?.length??null,target:m.xy(m.goal),forecast:route,
    expected:m.xy(next),probe:pushing,via:pushing?m.xy(dest):undefined,bridge:crosses});
   return predict(cmd(d),route.length,rows=>{
    const [x,y]=m.xy(next),a=pixels(rows,x,y);
    if(end||a[4]!==m.actor||arms.filter(k=>a[k]===m.actor).length<3)return false;
    if(pushing){
     const [u,v]=m.xy(dest);
     if(!pixels(rows,u,v).some((c,j)=>c!==pixels(b.rows,u,v)[j]))return false;
     m.boxes=m.boxes.filter(t=>t!==next);
     if(crosses)m.fluid.delete(dest);else m.boxes.push(dest);
     m.observations.push(crosses?'surface changed':'cargo displaced');
    }
    m.index++;m.from=next;
    return true;
   });
  }
  const next=motion(m.from,d,m.s);
  const drift=motion(m.start,m.forward,(i+1)*m.s);
  const other=motion(m.start,m.forward,i*m.s);
  const alternate=motion(other,d,m.s);
  Object.assign(record,{roles:['outline controlled','mark controlled'],intent:'meet before exit',
   rivals:['approach boundary','intercept moving mark'],target:m.goal,forecast:route,expected:next,
   direct:m.direct.slice(i),fixed:!!this.fixed,drift,alternate,probe:distance(drift,alternate)>0});
  return predict(cmd(d),route.length,rows=>{
   const visible=parts(rows).filter(a=>a.ink===m.mark&&a.w===m.s-1&&a.h===m.s-1);
   const located=visible.some(a=>a.x===drift[0]&&a.y===drift[1]);
   if(this.fixed){m.index++;return !end&&located}
   if(end||(!footprint(rows,next,m.s,m.ink)&&!(located&&distance(next,drift)===0)))return false;
   if(visible.length&&!located)return false;
   m.observations.push(!located?'hidden':distance(drift,alternate)?'independent motion':'ambiguous motion');
   m.index++;m.from=next;
   return true;
  });
 }
}
