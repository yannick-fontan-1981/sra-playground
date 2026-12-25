// Compare the net redistribution of each observed material. Parts may be
// disconnected or briefly covered while an operation is in progress.
import {midpoint,contains,taxicab} from './scene.mjs';
export function region(points){
  let x=Infinity,y=Infinity,r=-1,s=-1;
  for(const [i,j] of points){
    x=Math.min(i,x);r=Math.max(i,r);y=Math.min(j,y);s=Math.max(j,s);
  }
  const mask=points.map(([i,j])=>[i-x,j-y]);
  const bbox=[x,y,r,s],w=1+r-x,h=1+s-y;
  return {p:midpoint(bbox),bbox,w,h,mask,area:points.length};
}
export function flow(first,last){
  if(first.length!==last.length||first[0]?.length!==last[0]?.length)return [];
  const groups=new Map();
  const get=h=>{
    if(!groups.has(h))groups.set(h,{lost:[],added:[]});
    return groups.get(h);
  };
  for(let y=0;y<first.length;y++)for(let x=0;x<first[y].length;x++){
    const a=first[y][x],b=last[y][x];
    if(a===b)continue;
    get(a).lost.push([x,y]);get(b).added.push([x,y]);
  }
  const moves=[];
  for(const [tone,{lost,added}] of groups){
    if(lost.length<2||added.length!==lost.length)continue;
    const dx=added[0][0]-lost[0][0],dy=added[0][1]-lost[0][1];
    if(!lost.every(([x,y],i)=>x+dx===added[i][0]&&y+dy===added[i][1]))continue;
    const source=region(lost),target=region(added);
    moves.push({tone,source,target,lost,added,vector:[dx,dy]});
  }
  return moves;
}
export function near(r,p){
  return !!p&&(contains(r.bbox,p)||taxicab(r.p,p)<=Math.max(r.w,r.h));
}
// To attribute a transfer to two successive operations, compare the
// resulting shape with what was already visible after either alone.
export function traceFlow(first,middle,last,omitted){
  return flow(first,last).map(t=>{
    const changed=({lost,added,tone},rows)=>lost.some(([x,y])=>rows[y][x]===tone)||
      added.some(([x,y])=>rows[y][x]!==tone);
    const after=changed(t,middle);
    const before=omitted&&changed(t,omitted);
    return {...t,after,before};
  });
}
export function relation(move,a,b){
  return {taken:near(move.source,a.p),given:near(move.target,b.p),
    removed:near(move.source,b.p),offered:near(move.target,a.p)};
}
// A newly drawn closed contour can nominate a token, an instrument or
// an affected region. The address may be on its carrier a little outside.
export function contours(first,middle,p){
  if(!p||first.length!==middle.length||first[0]?.length!==middle[0]?.length)return [];
  const added=new Map();
  for(let y=0;y<first.length;y++)for(let x=0;x<first[y].length;x++){
    const v=middle[y][x];
    if(v===first[y][x])continue;
    if(!added.has(v))added.set(v,[]);
    added.get(v).push([x,y]);
  }
  const choices=[];
  for(const [tone,points] of added){
    if(points.length<8)continue;
    const r=region(points),{w,h}=r;
    if(!near(r,p)||Math.min(w,h)<3||Math.max(w,h)*2>Math.min(first[0].length,first.length))continue;
    if(points.length!==2*(w+h)-4||!r.mask.every(([x,y])=>!x||x===w-1||!y||y===h-1))continue;
    const [u,v]=r.bbox;
    const center=[];
    for(let y=v+1;y<v+h-1;y++)for(let x=u+1;x<u+w-1;x++)center.push(first[y][x]);
    choices.push({...r,tone,points,center,off:!contains(r.bbox,p)});
  }
  return choices;
}
export function released(r,last){
  if(!last)return;
  return r.points.filter(([x,y])=>last[y]?.[x]!==r.tone).length*2>=r.points.length;
}
export function jointlySupplied(t,afterA,afterB){
  return [afterA,afterB].every(board=>board&&t.added.every(([x,y])=>board[y][x]!==t.tone));
}
export function toward(t,a,b){
  if(!a||!b)return;
  const d=[b[0]-a[0],b[1]-a[1]];
  return near(t.target,b)&&Math.hypot(d[0]-t.vector[0],d[1]-t.vector[1])<Math.hypot(...d);
}
// A packet is evidence for a role. Preserve alternatives when an
// intermediate mark surrounds several materials with the same footprint.
export function transfer(first,middle,last,omitted,selection,destination){
  const moves=traceFlow(first,middle,last,omitted).filter(t=>t.after&&near(t.source,selection.p));
  return moves.map(t=>({tone:t.tone,vector:t.vector,size:t.source.area,shape:[t.source.w,t.source.h],
    aimed:toward(t,selection.p,destination),joint:omitted&&jointlySupplied(t,middle,omitted),
    included:contains(selection.bbox,t.source.p)}));
}
