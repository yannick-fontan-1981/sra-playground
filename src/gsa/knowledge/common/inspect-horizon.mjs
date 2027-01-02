// Known support and incomplete percepts are different. Keep the shared
// lattice. Admit a new part only after seeing its whole extent outside
// the moving mask. A passage can then expose a service absent at opening.
import {at,key,vector,move,taxicab} from '../../factors/scene.mjs';
import {outline,grid} from './aperture.mjs';
import {texture} from './transfer-successors.mjs';
import {possibleSupply} from './discrete-stock.mjs';

export function movingWindow(x,scene,first,h,menu,g,options){
  if(!x.bar?.segmented||options.staticWindow||!first)return;
  const a=outline(scene,x.pose,g),b=outline(first,x.pose,g);
  if(!a||!b||a.color!==b.color||a.color===h.floor||x.example.empty!==a.color)return;
  const cells=grid(scene,h,menu,g);
  if(!cells||!g.spend('comparisons',cells.size*3))return;
  let exposed=0,obscured=0,same=0,distinct=0;
  for(const {p}of cells.values()){
    const v=scene.label(p),u=first.label(p);
    if(v===a){if(u!==b)obscured++}
    else if(u===b)exposed++;
    else if(v.color===u.color)same++;
    else distinct++;
  }
  if(!exposed||!obscured||same<=distinct)return;
  x.window={cells,air:a.color,floor:h.floor,visible:new Set(),field:new Map(),
    steps:0,goal:key(x.location),menu:menu.filter(move)};
  x.sites=new Map();
  const prior=reveal(x,first,g,options,true);
  const now=reveal(x,scene,g,options);
  if(!prior||!now||!x.sites.has(key(x.pose)))return;
  return {exposed,obscured,same,distinct,prior,now};
}

function read(scene,t,w,mask,g){
  const [l,y,r,b]=t.box,values=[],width=r-l+1;
  if(!g.spend('inspected',1))return;
  if(scene.label(t.p)===mask)return;
  if(!g.spend('inspected',width*(b-y+1)))return;
  for(let j=y;j<=b;j++)for(let i=l;i<=r;i++){
    const v=scene.rows[j][i];
    if(v===mask.color&&scene.label([i,j])===mask)return;
    values.push(v);
  }
  const ink=values.filter(v=>v!==w.floor);
  if(!ink.length)return {open:true};
  if(!g.spend('inspected',ink.length+values.length))return;
  // Clip neither a wall nor the still visible body to manufacture
  // an apparent mark. A known receiver has its own role.
  if(new Set(values).size<2)return {open:false};
  const confined=values.every((v,i)=>{
    if(v===w.floor)return true;
    const item=scene.label([l+i%width,y+Math.floor(i/width)]);
    return item?.bounded&&item.x>=l&&item.y>=y&&item.r<=r&&item.s<=b;
  });
  if(!confined)return;
  const inset=values.every((v,i)=>v===w.floor||
    i%width>0&&i%width<width-1&&i>=width&&i<width*(b-y));
  return {open:true,token:values.join(','),distinct:true,inset,filled:ink.length===values.length};
}

export function reveal(x,scene,g,options,prior=false){
  const w=x.window;
  if(!w)return;
  const mask=outline(scene,x.pose,g);
  if(!mask||mask.color!==w.air||!g.spend('links',w.cells.size))return;
  const current=key(x.pose),present=[],added=[],newMarks=[];
  for(const [id,t]of w.cells){
    if(id===w.goal||x.deferred?.has(id)||id===current){
      if(!x.sites.has(id))x.sites.set(id,Object.assign(t,{open:true}));
      if(!prior)w.visible.add(id);
      continue;
    }
    if(w.visible.has(id)&&w.ready)continue;
    const info=read(scene,t,w,mask,g);
    if(!info||prior&&info.distinct)continue;
    w.visible.add(id);
    if(!prior){
      const offset=vector(x.pose,t.p);
      w.field.set(key(offset),offset);
    }
    if(!info.open)continue;
    Object.assign(t,info);
    x.sites.set(id,t);
    added.push(id);
    if(info.distinct){
      present.push(t);
      newMarks.push(id);
    }
  }
  if(!prior)w.ready=true;
  const m=x.interventions;
  if(m&&present.length){
    const supplies=new Set(options.noSpacedSupply?[]:possibleSupply(present,x.bar,w.floor,g));
    for(const t of present){
      if(supplies.has(t.index)){x.possible.add(t.index);continue}
      const signature=texture(t,w.floor,g);
      if(!signature)continue;
      m.stations.set(t.index,{signature,role:[],seen:new Map(),visits:0,prior:m.types?.get(signature)});
    }
    delete m.paths;
  }
  return {visible:w.visible.size,open:x.sites.size,added:added.length,newMarks};
}

// The next step has an epistemic consequence even without touching
// anything. Estimate it from measured offsets and mark it as a forecast.
function estimate(w,u,g){
  if(!g.spend('comparisons',w.field.size+1))return 0;
  let gain=0;
  for(const delta of w.field.values()){
    const p=key(at(u.p,delta));
    if(w.cells.has(p)&&!w.visible.has(p))gain++;
  }
  return gain;
}
export function explore(x,ctx,g,why,options){
  const w=x.window;
  const origin=key(x.pose),t=x.sites.get(origin),offers=[];
  if(!t||!ctx.remaining||x.bar?.last===0)return;
  for(const {d,to}of t.neighbors){
    const v=x.sites.get(to);
    if(!ctx.menu.includes(d)||!v||to===w.goal||x.interventions.stations.has(to)||
      x.blocked.has(origin+'/'+d))continue;
    if(!g.spend('comparisons',v.neighbors.length+6,1))return;
    const gain=estimate(w,v,g);
    let onward=0;
    if(!options.nearView)for(const edge of v.neighbors){
      const u=x.sites.get(edge.to);
      if(!u||edge.to===origin||edge.to===w.goal||x.interventions.stations.has(edge.to))continue;
      onward=Math.max(onward,estimate(w,u,g));
    }
    const renewed=x.possible.has(to)&&!x.spent.has(to);
    const score=gain+onward-v.visits*w.field.size+Number(w.d===d)+Number(renewed);
    offers.push({to,d,gain,onward,score,renewed});
  }
  const winner=offers.sort((a,b)=>b.score-a.score)[0];
  why.explore={offers,previous:w.d,known:w.visible.size};
  if(!winner||winner.score<=0&&!winner.renewed)return;
  const {to:id,d,renewed}=winner;
  return {id,kind:renewed?'supply':'inspect',path:[{d,site:id}]};
}


// A projected inscription can be on a transparent support. A mixed cell
// can remain empty if the old negative space is still visible or was
// already observed in the process of being covered, and every
// other sample belongs to a substrate extending outside the inscription.
// This rule cannot supply a changed mark or excuse a lost positive.
export function background(x,s,g){
  const {step,width,height,empty,box:[l,t,r,b]}=x.reading;
  if(!g.spend('comparisons',step*step*width*height*2))return;
  const prior=x.report.readings,affected=[],checked=new Set(),cover=new Set();
  for(const [i,ink]of prior.entries()){
    const u=l+i%width*step,v=t+Math.floor(i/width)*step;
    let present=0;
    const layers=new Set(),internal=new Set();
    for(let y=v;y<v+step;y++)for(let z=u;z<u+step;z++){
      const c=s.rows[y][z];
      if(ink>=0){if(c!==ink)return;continue}
      if(c===empty){present++;continue}
      const layer=s.label([z,y]);
      if(!layer)return;
      if(layer.x>=l&&layer.r<=r&&layer.y>=t&&layer.s<=b)internal.add(layer);
      layers.add(layer);cover.add(layer);
    }
    if(ink<0&&present!==step*step){
      const last=x.window.negative?.find(q=>q.i===i);
      // A receding layer can split into pieces separated by the very
      // strokes of the foreground. Require a measured loss of its area.
      for(const zone of internal)if(!last?.tones.includes(zone.color)||present<=last.present)return;
      for(const zone of layers)if(present||last?.tones?.includes(zone.color))checked.add(zone);
      affected.push({i,present,tones:[...layers].map(v=>v.color)});
    }
  }
  if(affected.length&&cover.size===checked.size)return {affected,prior:prior.slice()};
}


// A graph frozen before the last discovery can miss a newly exposed
// connexion. A single actionable, strictly decreasing step needs no
// claim of a complete route. Recheck access after each observation.
export function closeIn(x,ctx,g,why,options){
  const w=x.window;
  if(!w||options.onlyFullRoute)return;
  const start=key(x.pose),u=x.sites.get(start);
  if(!u||!g.spend('comparisons',2+u.neighbors.length*7))return;
  const k=taxicab(x.pose,x.location)/x.pitch;
  if(k>ctx.remaining||!k||x.bar?.last===0)return;
  const closer=[];
  for(const {d,to}of u.neighbors){
    const v=x.sites.get(to);
    if(!ctx.menu.includes(d)||!v||x.blocked.has(start+'/'+d)||x.interventions.stations.has(to)||
      taxicab(v.p,x.location)/x.pitch>=k)continue;
    if(!g.spend('formed',1,1))return;
    const supply=x.possible.has(to)&&!x.spent.has(to);
    const suffix=x.interventions.paths?.links.get(w.goal)?.get(to)?.length??null;
    const kind=to===w.goal?'complete':supply?'supply':'approach';
    closer.push({d,to,kind,suffix});
  }
  why.progress={lowerBound:k,closer};
  // A suffix with no intermediate service checks the local gradient.
  const next=closer.find(v=>v.suffix===k-1)??closer[0];
  if(!next)return;
  const {d,to:id,kind}=next;
  return {id,kind,path:[{d,site:id}]};
}

export function update(x,scene,arrived,t,g,options){
  const w=x.window;
  if(!w)return;
  const u=x.sites.get(key(x.pose));
  if(u)u.visits++;
  if(arrived)w.d=t.command.d;
  const v=reveal(x,scene,g,options);
  if(!v)return {unknown:true};
  return v;
}
