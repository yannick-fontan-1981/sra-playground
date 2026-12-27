// Read parallel symbolic alphabets from repeated directed comparisons.
// Colours denote local tokens. Consistent pairing across both sides of
// the relation, not the hue itself, establishes the proposed alias.
import {by,contains} from './scene.mjs';
import {palettes} from './referents.mjs';

const equal=(xs,ys)=>xs.length===ys.length&&xs.every((t,j)=>t===ys[j]);
const permutation=(xs,ys)=>xs.length===ys.length&&xs.every(t=>ys.includes(t));
const parallel=(a,b)=>a.axis===b.axis&&a.stride===b.stride&&
  a.line.length===b.line.length&&a.line.every((t,i)=>Math.abs(t.p[a.axis]-b.line[i].p[a.axis])*2<a.stride);
const on=(axis,t,p)=>axis?[p,t]:[t,p];
// A repeated separating mark can itself supply the reading direction.
// The apex of a chevron is displaced from both of its ends.
function direction(s,a,b,c,d){
 const axis=a.axis;
 const left=Math.max(...[a,c].map(t=>t.line[0].bbox[3-axis]));
 const right=Math.min(...[b,d].map(t=>t.line[0].bbox[1-axis]));
 if(left>=right)return;
 let vote;
 const width=t=>axis?t.line[0].b:t.line[0].a;
 for(const t of width(a)>=width(b)?a.line:b.line){
   const row=t.p[axis],inks=new Map();
   for(let j=left+1;j<right;j++)for(let i=-Math.floor(a.stride/2);i<=Math.floor(a.stride/2);i++){
     const [x,y]=on(axis,row+i,j),ink=s.rows[y]?.[x];
     if(ink==null)continue;
     if(!inks.has(ink))inks.set(ink,[]);
     inks.get(ink).push([i,j]);
   }
   const signs=[];
   for(const cells of inks.values()){
     if(cells.some(([,j])=>j===left+1)&&cells.some(([,j])=>j===right-1))continue;
     const above=cells.filter(([i])=>i<0),below=cells.filter(([i])=>i>0);
     const mid=cells.filter(([i])=>i===0);
     if(!mid.length||above.length!==below.length||!above.length)continue;
     const mean=points=>points.reduce((sum,p)=>sum+p[1],0)/points.length;
     if(mean(above)!==mean(below))continue;
     const sign=Math.sign(mean(mid)-mean(above));
     if(sign)signs.push(sign);
   }
   if(!signs.length||signs.some(v=>v!==signs[0])||vote&&vote!==signs[0])return;
   vote=signs[0];
 }
 return vote;
}
export function *comparisons(s,reference){
 const groups=palettes(s);
 for(const q of groups){
   const names=q.colors;
   const repeats=groups.filter(t=>t!==q&&permutation(t.colors,names));
   for(const a of repeats)for(const b of repeats){
     const u=1-a.axis;
     if(!parallel(a,b)||a.line[0].p[u]>=b.line[0].p[u]||equal(a.colors,b.colors))continue;
     const pairs=groups.filter(t=>parallel(t,a)&&t.colors.every(k=>!names.includes(k)));
     for(const c of pairs)for(const d of pairs){
       if(c===d||!permutation(c.colors,d.colors))continue;
       const aliases=names.map(k=>c.colors[a.colors.indexOf(k)]);
       if(!b.colors.every((k,j)=>aliases[names.indexOf(k)]===d.colors[j]))continue;
       const sign=direction(s,a,b,c,d);
       if(!sign)continue;
       const rel=a.colors.map((k,j)=>[names.indexOf(k),names.indexOf(b.colors[j])]);
       if(sign<0)for(const pair of rel)pair.reverse();
       if(rel.some(([v,w])=>v===w))continue;
       yield {names,aliases,rel,controls:q.line,axis:a.axis,sign,channel:reference.score(q)};
     }
   }
 }
}

function linked(s,t,u){
 for(const axis of [0,1]){
   const l=1-axis;
   if(t.p[l]!==u.p[l]||t.bbox[l]!==u.bbox[l])continue;
   const [a,b]=t.p[axis]<u.p[axis]?[t,u]:[u,t];
   const first=a.bbox[2+axis]+2,last=b.bbox[axis]-2;
   if(first>last)continue;
   let joined=true;
   for(let k=first;k<=last;k++){
     if(![-1,0,1].some(d=>{
       const [x,y]=on(axis,k,t.p[l]+d);
       return s.rows[y][x]!==t.color;
     }))joined=false;
   }
   if(joined)return true;
 }
 return false;
}
function path(s,start,areas){
 const order=[start];
 while(order.length<areas.length){
   const rest=areas.filter(t=>!order.includes(t)&&linked(s,order.at(-1),t));
   if(rest.length!==1)return;
   order.push(rest[0]);
 }
 return order;
}
const small=(token,size)=>token.a===size[0]&&token.b===size[1];
function contents(items,t,size){
 return items.filter(u=>contains(t.bbox,u.p)&&(!size||small(u,size)));
}
function sequence(tokens,labels,depth,order,axis){
 return tokens.filter(t=>labels.includes(t.color))
   .sort((a,b)=>depth*(a.p[axis]-b.p[axis])||order*(a.p[1-axis]-b.p[1-axis]))
   .map(u=>labels.indexOf(u.color));
}
export function inventories(s,relation){
 const {names,aliases,axis}=relation;
 const ink=names.concat(aliases);
 const pieces=s.objects.filter(t=>ink.includes(t.color));
 for(const positions of s.cells.values()){
   if(positions.length<2)continue;
   const frames=positions.filter(t=>!t.rectangular&&t.encloses.length&&
     t.encloses.some(p=>aliases.includes(p.color)));
   if(frames.length<2||new Set(frames.map(t=>t.color)).size!==1)continue;
   const heads=frames.filter(t=>t.encloses.some(p=>names.includes(p.color)));
   if(heads.length!==1)continue;
   const series=path(s,heads[0],frames);
   if(!series)continue;
   const members=series.map(t=>contents(pieces,t));
   const token=members[0][0];
   const size=[token.a,token.b];
   if(members.some(q=>!q.length||q.some(t=>!small(t,size))))continue;
   // A queue starts at a meeting line and fans out on either side.
   // Seek the common reading direction from the occupied fronts.
   const u=1-axis;
   const spread=(v,f)=>members.reduce((n,ts,i)=>n+ts.reduce((m,t)=>
     m+(series[i].p[v]-t.p[v])*f(t),0),0);
   const depth=Math.sign(spread(axis,()=>1));
   const order=Math.sign(spread(u,t=>names.includes(t.color)?1:-1));
   if(!depth||!order)continue;
   const stocks=series.map(t=>contents(s.objects,t,size));
   const ordinary=stocks.flat().filter(t=>!ink.includes(t.color)&&t.color!==series[0].color);
   const slots=[...by(ordinary,t=>t.color).values()].sort((a,b)=>b.length-a.length)[0];
   if(!slots||slots.length<series.length)continue;
   const local=(t,i)=>depth*(t.p[axis]-series[i].p[axis]);
   const ends=stocks.map((ts,i)=>Math.max(...ts.filter(t=>t.color===slots[0].color||ink.includes(t.color)).map(t=>local(t,i))));
   // Extra occurrences beyond the regular slot lattice may be
   // replenishments. A uniform mark and an empty terminal reserve
   // support this hypothesis until the next activation tests it.
   const rights=stocks.map((ts,i)=>ts.filter(t=>local(t,i)>ends[i]&&t.color!==series[i].color));
   const group=rights.flat();
   if(!group.length||new Set(group.map(t=>t.color)).size!==1||rights.at(-1).length)continue;
   const read=ts=>({left:sequence(ts,names,depth,-order,axis),right:sequence(ts,aliases,depth,order,axis)});
   const stages=series.map((t,i)=>({...read(members[i]),supply:rights[i].length,box:t.bbox}));
   return {stages,depth,order,size,read:(n,i)=>read(contents(n.objects,series[i],size))};
 }
}
