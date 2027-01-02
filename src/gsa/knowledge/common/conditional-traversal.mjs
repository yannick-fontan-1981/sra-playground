// Search a product of local possibilities. Two visits at the same place
// need not be the same state. A renewable is not spent twice without proof.
import {key,unit,at,vector,move,midpoint,contains} from '../../factors/scene.mjs';
import {translate,coincide} from './effect-observation.mjs';

export function lattice(scene,h,target,menu,g,frame,others=[],opaque=false){
  const center=midpoint(h.box),stride=h.pitch;
  const min=center.map((v,i)=>v-stride*Math.floor(h.box[i]/stride));
  const max=[scene.w,scene.h].map((v,i)=>v-1-(h.box[i+2]-center[i]));
  const sites=new Map();
  for(let y=min[1];y<=max[1];y+=stride)for(let x=min[0];x<=max[0];x+=stride){
    const p=[x,y],index=key(p);
    const [l,t,r,b]=translate(h.box,vector(center,p)),values=[];
    if(!g.spend('inspected',(r-l+1)*(b-t+1)))return;
    let intrusion=false;
    for(let j=t;j<=b;j++)for(let i=l;i<=r;i++){
      const v=scene.rows[j][i];
      if(v!==h.floor&&(!frame||!contains(frame,[i,j]))&&
        !others.some(t=>contains(t.example.field,[i,j])))intrusion=true;
      values.push(v);
    }
    const floor=values.filter(v=>v===h.floor).length;
    const start=coincide(p,center),end=coincide(p,target)||others.some(t=>coincide(t.location,p));
    let filled=false;
    if(!start&&!end&&!floor){
      // A fully painted item can be a control too. Require a complete
      // ensemble of strokes confined to a single address. Wall fragments,
      // panel boundaries and oversized references fail that condition.
      if(!opaque||!intrusion)continue;
      if(!g.spend('inspected',values.length*2))return;
      if(new Set(values).size<2)continue;
      filled=values.every((_,i)=>{
        const item=scene.label([l+i%(r-l+1),t+Math.floor(i/(r-l+1))]);
        return item?.bounded&&item.x>=l&&item.y>=t&&item.r<=r&&item.s<=b;
      });
      if(!filled)continue;
    }
    // An observed reference can overhang its site. Its own outline
    // in the approach square is not a second intervention.
    const distinct=!start&&!end&&intrusion;
    const inset=distinct&&values.every((v,i)=>{
      const w=r-l+1,u=i%w,z=Math.floor(i/w);
      return v===h.floor||u>0&&u<r-l&&z>0&&z<b-t;
    });
    sites.set(index,{index,p,token:distinct?values.join(','):null,distinct,
      box:[l,t,r,b],inset,filled,open:start||end||inset||scene.rows[y][x]===h.floor,neighbors:[]});
  }
  const valid=menu.filter(move);
  for(const u of sites.values()){
    if(!g.spend('links',valid.length))return;
    for(const d of valid){
      const v=sites.get(key(at(u.p,unit[d],stride)));
      if(v)u.neighbors.push({d,to:v.index});
    }
  }
  if(sites.has(key(target))&&sites.has(key(center)))return sites;
}
function steps(node){
  const result=[];
  while(node.parent){
    const {d,site,values,energy,changed,refill}=node;
    result.push({d,site,values,energy,changed,refill});
    node=node.parent;
  }
  return result.reverse();
}
export function stockLeft(x,options){
  return x.bar?.hits>=2&&!options.ignoreStock?x.bar.last:null;
}
function insert(frontier,closed,node){
  const name=JSON.stringify([node.site,node.values,node.used,node.laws]);
  if(closed.has(name)&&closed.get(name)>=node.energy)return false;
  closed.set(name,node.energy);frontier.push(node);return true;
}
export function traverse(x,ctx,options,apply,complete,g){
  const {cost,remaining,menu}=ctx;
  const b=cost.budget,initial=stockLeft(x,options);
  const stats={nodes:0,edges:0,peak:0,rejected:0,exhausted:0};
  const stop=reason=>({stats,stop:reason});
  if(!b.walks||!b.search||cost.available<2||!g.spend('formed',1,1))return stop('search-budget');
  b.walks--;
  const frontier=[],closed=new Map();
  const start={depth:0,site:key(x.pose),energy:initial,values:x.report.readings,laws:{},used:[...x.spent].sort()};
  insert(frontier,closed,start);
  for(let i=0;i<frontier.length;i++){
    const u=frontier[i];
    if(u.depth>=remaining)continue;
    stats.peak=Math.max(stats.peak,frontier.length-i);
    if(!b.search)return stop('search-budget');
    b.search--;stats.nodes++;
    for(const {d,to} of x.sites.get(u.site).neighbors){
      if(!cost.assess(0,1+u.used.length))return stop('edge-budget');
      stats.edges++;
      if(!menu.includes(d)||x.blocked.has(u.site+'/'+d))continue;
      const site=x.sites.get(to);
      const stock=u.energy!=null&&!u.used.includes(to)&&x.stock.get(site.token);
      const refill=!!stock?.capacity;
      const used=refill?u.used.concat(to).sort():u.used;
      const energy=refill?stock.capacity:u.energy==null?null:u.energy-1;
      if(u.energy!=null&&u.energy<1&&!(refill&&stock.grace)){stats.exhausted++;continue}
      const projected=apply(site,u.values,g,u.laws[to]);
      if(projected==null){stats.rejected++;continue}
      for(const effect of projected){
        const {values,law}=effect;
        const laws=law?{...u.laws,[to]:law}:u.laws;
        if(!cost.assess(0,(1+Object.keys(laws).length)*values.length+used.length+1))return stop('edge-budget');
        const v={site:to,parent:u,d,energy,used,laws,depth:u.depth+1,values,
          changed:values!==u.values,refill};
        if(complete(site,values))return {stats,path:steps(v)};
        if(energy===0&&!x.bar?.grace){stats.exhausted++;continue}
        insert(frontier,closed,v);
      }
    }
  }
  return stop(stats.exhausted?'unfunded-trajectory':'no-joint-trajectory');
}
