// A sample carries both positive and negative observations. null in
// a template is unspecified, null in the scene is unmeasured.
import {key,contains} from './scene.mjs';

export function verifyWindow(rows,[x,y],sample){
  let positive=0,unknown=0,conflicts=0;
  for(const [j,row] of sample.entries())for(const [i,v] of row.entries()){
    if(v==null)continue;
    const reading=rows[y+j]?.[x+i];
    if(reading==null)unknown++;
    else if(reading!==v)conflicts++;
    else positive++;
  }
  return {positive,unknown,conflicts,agrees:conflicts?false:unknown||!positive?undefined:true};
}
export function windowHits(rows,box,sample,limit=8192){
  const [x,y,r,b]=box,h=sample.length,w=sample[0].length;
  let tested=0;
  const hits=[],uncertain=[];
  for(let j=y;j<=b+1-h;j++)for(let i=x;i<=r+1-w;i++){
    if(++tested>limit)return {cut:true,hits:[],uncertain:[]};
    const {agrees}=verifyWindow(rows,[i,j],sample);
    const p=[i,j,i+w-1,j+h-1];
    if(agrees)hits.push(p);
    else if(agrees==null)uncertain.push(p);
  }
  return {hits,uncertain};
}

// For two identical interiors look beyond a separating margin.
// Keep an uncertain competitor whenever its excluded side is hidden.
// A uniform surround contains no independent detail.
function surround(rows,box,axis,side,depth,bounds){
  const line=[],point=[0,0];
  point[axis]=box[axis+(side>0?2:0)]+side*depth;
  for(let i=box[1-axis];i<=box[3-axis];i++){
    point[1-axis]=i;
    if(bounds&&!contains(bounds,point))return;
    const x=rows[point[1]]?.[point[0]];
    if(x==null)return;
    line.push(x);
  }
  return line;
}
export function compareMargins(rows,source,hits,bounds,depth=4){
  if(hits.length<2||hits.length>64)return;
  const reasons=[],survivors=new Set(hits.keys());
  for(let k=1;k<=depth;k++)for(const axis of [0,1])for(const side of [-1,1]){
    const target=surround(rows,source,axis,side,k);
    if(!target||new Set(target).size<2)continue;
    const candidates=hits.map(b=>surround(rows,b,axis,side,k,bounds));
    const same=candidates.map(t=>!t?undefined:String(t)===String(target));
    if(!same.some(x=>x===true)||!same.some(x=>x===false))continue;
    reasons.push({axis,side,depth:k,same});
    for(const i of survivors)if(same[i]===false)survivors.delete(i);
  }
  const [i]=survivors;
  const certain=survivors.size===1&&reasons.length&&reasons.every(r=>r.same[i]===true);
  return {reasons,alternatives:survivors.size,...certain&&{selected:hits[i]}};
}

// A direct selector is addressed by its ordinal in the current directory.
// Reuse the operation over a new layout, never the former pixel or view.
export function viewpoint(row,box,slot,offset=[0,0]){
  if(!row.marks[slot])return;
  const [x,y,r,b]=box,mark=row.marks[slot],item=row.slots?.get(key(mark));
  return {slot,mark,view:item?.i,box,offset,
    window:[x+offset[0],y+offset[1],r+offset[0],b+offset[1]]};
}
export function changeView(pose,row,{select,delta,pan,cycle=false}){
  const mark=row.marks.findIndex(p=>key(p)===key(pose.mark));
  if(select==null&&mark<0||select!=null&&delta!=null||!row.marks.length)return;
  let slot=select??mark+(delta??0);
  if(cycle)slot=((slot%row.marks.length)+row.marks.length)%row.marks.length;
  if(!Number.isSafeInteger(slot)||!row.marks[slot])return;
  const offset=pose.offset.map((v,i)=>v+(pan?.[i]??0));
  const next=viewpoint(row,pose.box,slot,offset);
  return {next,distance:mark<0?undefined:Math.abs(mark-slot),command:select==null?undefined:{d:6,p:next.mark}};
}
export function verifyRecall(rows,row,pose,read){
  const observed=read(rows,row.marks);
  if(!observed||!pose)return;
  if(key(observed)!==key(pose.mark))return false;
  const item=row.slots?.get(key(observed));
  if(!item||item.i!==pose.view)return;
  return verifyWindow(rows,pose.window,item.display).agrees;
}
