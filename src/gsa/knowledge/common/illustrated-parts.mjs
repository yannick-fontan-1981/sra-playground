// Read a set of nested objects as examples on one support and as
// questions on another. Spatial scale, colours and orientation are local.
// No boxes are supplied by a teacher.
import {possibleLabels} from './labelled-collections.mjs';

const rect=t=>[t.x,t.y,t.r,t.s];
const inset=(a,b)=>a.x>b.x&&a.y>b.y&&a.r<b.r&&a.s<b.s;
const byId=(t,u)=>t.i-u.i;
const unique=a=>new Set(a).size===1;
const point=t=>t.point??[t.x+t.mask[0][0],t.y+t.mask[0][1]];
function parts(scene,cut,g){
  const pieces=[],seen=new Set([cut.i]);
  for(const o of scene.all){
    if(seen.has(o.i))continue;
    const group=[o];
    seen.add(o.i);
    let area=0,x=scene.w,y=scene.h,r=-1,s=-1;
    for(const t of group){
      if(!g.spend('inspected',t.neighbors.size+5))return [];
      area+=t.area;
      x=Math.min(x,t.x);y=Math.min(y,t.y);r=Math.max(r,t.r);s=Math.max(s,t.s);
      for(const i of t.neighbors)if(!seen.has(i)){
        group.push(scene.all[i]);seen.add(i);
      }
    }
    if(group.length>1&&area===(r-x+1)*(s-y+1))pieces.push({x,y,r,s,group});
  }
  return pieces;
}
function layer(part,g){
  if(!g.spend('comparisons',part.group.length*6))return;
  const ranked=part.group.map(t=>({t,contact:['x','y','r','s'].filter(k=>t[k]===part[k]).length}))
    .sort((a,b)=>b.contact-a.contact||b.t.area-a.t.area);
  if(ranked[0].contact<=ranked[1].contact)return;
  const root=ranked[0].t;
  const hosts=[],items=part.group.filter(t=>t!==root);
  const main=new Set(items.filter(t=>t.neighbors.has(root.i)).map(t=>t.i));
  const interior=new Set();
  for(const t of items){
    if(!main.has(t.i))continue;
    const members=[];
    if(!g.spend('links',t.neighbors.size))return;
    for(const z of items){
      if(!g.spend('comparisons'))return;
      if(!t.neighbors.has(z.i)||main.has(z.i))continue;
      if(!inset(z,t)||z.neighbors.size!==1||interior.has(z.i))return;
      interior.add(z.i);members.push(z);
    }
    hosts.push({t,members:members.sort(byId)});
  }
  if(main.size+interior.size!==items.length||hosts.length<2)return;
  const rank=hosts.reduce((v,h)=>v+h.t.area,0)/hosts.length;
  return {root,hosts,rank,bounds:rect(part),items:[root,...items.sort(byId)]};
}
function features({t,members},options){
  return {width:t.a,height:t.b,area:t.area,aspect:Math.sign(t.a-t.b),
    ...!options.noInclusion&&{contents:members.map(z=>z.color)}};
}
function record(t,options){
  return {fields:features(t,options),label:t.t.color,inside:t.members.map(z=>z.color)};
}

// A frame whose pigment is the surrounding surface can be invisible.
// Hypothesize it only for a chain matching a repeated interior motif
// with the same inset on both opposite edges. Require an unambiguous
// completion. Never conjure a colour absent from the available controls.
function complete(layer,labels,g){
  const {hosts,root}=layer;
  if(!labels.has(root.color))return;
  const possible=[];
  for(const axis of [0,1]){
    const p=axis?'y':'x',q=axis?'x':'y',r=axis?'s':'r',s=axis?'r':'s';
    for(const {t,members}of hosts){
      if(members.length<2||!g.spend('links',members.length+hosts.length))continue;
      const list=members.toSorted((a,b)=>a[p]-b[p]),a=list[0],b=list.at(-1);
      const pitch=list[1][p]-a[p],border=a[p]-t[p];
      if(pitch<=0||border<1||border!==t[r]-b[r]||
         !list.every((z,i)=>z.shape===a.shape&&z[p]===a[p]+i*pitch&&z[q]===a[q]))continue;
      const free=hosts.filter(h=>!h.members.length&&h.t[q]===a[q]&&h.t.shape===a.shape)
        .map(h=>h.t).sort((u,v)=>u[p]-v[p]);
      if(free.length<2||!unique(free.map(z=>z.color))||
         !free.every((z,i)=>z[p]===free[0][p]+i*pitch))continue;
      const x={[q]:t[q],[s]:t[s],[p]:free[0][p]-border,[r]:free.at(-1)[r]+border};
      if(!inset(x,root)||hosts.some(h=>!free.includes(h.t)&&h.t[p]<=x[r]&&
        h.t[r]>=x[p]&&h.t[q]<=x[s]&&h.t[s]>=x[q]))continue;
      if(!g.spend('comparisons',hosts.length+free.length,1))return;
      if(!possible.some(v=>String(rect(v.t))===String(rect(x)))){
        const w=x.r-x.x+1,h=x.s-x.y+1;
        possible.push({t:{...x,a:w,b:h,color:root.color,
          area:w*h-free.reduce((v,z)=>v+z.area,0)},members:free,implicit:true});
      }
    }
  }
  if(possible.length===1)return possible[0];
}

export function markedControl(scene,palette,g){
  if(!g.spend('inspected',palette.list.length*4))return;
  const marks=[];
  for(const e of palette.list){
    const t=scene.label(e.t.p);
    if(t?.color!==e.t.color||t.neighbors.size!==1)return;
    marks.push(scene.all[t.neighbors.values().next().value].color);
  }
  const classes=Map.groupBy(marks,x=>x);
  const odd=marks.flatMap((m,i)=>classes.get(m).length===1?[i]:[]);
  return classes.size===2&&odd.length===1?palette.list[odd[0]].t.color:null;
}
function bind(small,large,palette,scene,options,g){
  if(!(small.rank<large.rank))return;
  const labels=new Set(palette.labels);
  if(!small.hosts.every(u=>labels.has(u.t.color)))return;
  const latent=options.explicitOnly?null:complete(small,labels,g);
  const examples=latent?
    [...small.hosts.filter(h=>!latent.members.includes(h.t)),latent]:small.hosts;
  if(examples.length<2||unique(examples.map(u=>u.t.color)))return;
  const reading=markedControl(scene,palette,g);
  if(reading===undefined||reading===null||g.stats.cuts.length)return;
  const {items}=large,ix=new Map(items.map((t,i)=>[t.i,i]));
  if(!g.spend('links',items.length*4+examples.length+large.hosts.length,1))return;
  const records=examples.map(e=>record(e,options));
  const queries=large.hosts.map(e=>({i:ix.get(e.t.i),fields:features(e,options),
    members:e.members.map(z=>ix.get(z.i))}));
  const points=items.map(point),values=items.map(t=>t.color);
  // Component identity and adjacency persist through changes. A later
  // observed union may affect several original witnesses together.
  const neighbors=items.map(t=>[...t.neighbors].filter(i=>ix.has(i)).map(i=>ix.get(i)));
  const context={color:small.root.color,implicit:latent?rect(latent.t):null,
    reference:small.bounds,field:large.bounds};
  return {context,records,queries,points,neighbors,values,reading,palette,
    mode:'surfaces',features:['labelled-groups','descriptive-attributes','comparable-query',
      'enclosure-pattern','selected-control'],
    report:{relation:'registration',readings:[0],requirements:[1],witnesses:points,maintain:false}};
}
export function perceive(scene,menu,g,options={},palettes=possibleLabels(scene,menu,g)){
  if(!palettes.length)return;
  const found=[];
  if(!g.spend('inspected',scene.all.length))return;
  for(const cut of scene.all){
    if(cut.a!==scene.w&&cut.b!==scene.h||cut.rectangular)continue;
    const areas=parts(scene,cut,g);
    if(areas.length<3)continue;
    for(const palette of palettes){
      if(!g.spend('comparisons',areas.length*palette.list.length))return;
      const separate=areas.filter(a=>palette.list.every(e=>!inset(e.t,a)));
      if(separate.length<2)continue;
      const layers=separate.map(p=>layer(p,g)).filter(Boolean);
      for(const a of layers)for(const b of layers){
        if(!g.spend('inspected'))return;
        const link=bind(a,b,palette,scene,options,g);
        if(link)found.push(link);
        if(found.length>1)return;
      }
    }
  }
  if(found.length===1&&!g.stats.cuts.length)return found[0];
}
