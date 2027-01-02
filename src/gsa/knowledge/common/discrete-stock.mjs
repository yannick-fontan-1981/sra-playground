// A finite stock may be rendered by separated copies rather than by
// the length of a stroke. Require recession from the same end. A shared
// appearance can suggest the location of a replenisher but cannot prove it.
const point=(t,axis)=>t.bbox[axis];
function sample(scene,m,g){
  if(!g.spend('inspected',m.boxes.length*m.area))return;
  let live=0,blank=false;
  for(const [x,y,r,s]of m.boxes){
    const v=scene.rows[y][x];
    if(v!==m.color&&v!==m.empty)return;
    for(let j=y;j<=s;j++)for(let i=x;i<=r;i++)if(scene.rows[j][i]!==v)return;
    if(v===m.color){if(blank)return;live++}
    else blank=true;
  }
  return live;
}
export function readSeries(scene,bar,g){return sample(scene,bar,g)}

export function detectSeries(first,now,g){
  if(!first||first===now||first.w!==now.w||first.h!==now.h||
    !g.spend('inspected',first.all.length*2))return;
  const axes=new Map();
  for(const t of first.all){
    if(!t.rectangular)continue;
    for(const axis of [0,1]){
      const group=[axis,t.color,t.a,t.b,point(t,1-axis)].join('/');
      if(!axes.has(group))axes.set(group,{axis,items:[]});
      axes.get(group).items.push(t);
    }
  }
  const found=[];
  for(const {axis,items}of axes.values()){
    if(items.length<3)continue;
    if(!g.spend('comparisons',items.length*(3+Math.ceil(Math.log2(items.length)))))return;
    items.sort((u,v)=>point(u,axis)-point(v,axis));
    const step=point(items[1],axis)-point(items[0],axis);
    if(items.some((t,i)=>point(t,axis)!==point(items[0],axis)+step*i))continue;
    const {color,bbox}=items[0];
    const area=(bbox[2]-bbox[0]+1)*(bbox[3]-bbox[1]+1);
    const boxes=items.map(t=>t.bbox);
    for(const order of [boxes,boxes.slice().reverse()]){
      const [x,y]=order.at(-1),empty=now.rows[y][x];
      if(empty===color)continue;
      const q={color,empty,axis,step,boxes:order,area,hits:1,capacity:order.length,segmented:true};
      const n=sample(now,q,g);
      if(n>=2&&n<order.length)found.push({...q,last:n});
    }
  }
  if(found.length===1)return found[0];
}

export function possibleSupply(sites,bar,floor,g){
  const results=[];
  for(const s of sites.values()){
    if(!s.inset||!s.distinct)continue;
    const values=s.token.split(',').map(Number);
    if(!g.spend('comparisons',values.length))return;
    if(values.some(t=>t===bar.color)&&values.every(t=>t===bar.color||t===floor))
      results.push(s.index);
  }
  return results;
}
