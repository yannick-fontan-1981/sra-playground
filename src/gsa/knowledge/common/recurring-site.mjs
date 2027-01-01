// Infer motion in the observed coordinate frame. Hidden markers are
// missing observations. A previous position never establishes the next
// one on its own. Time here counts actual completed transitions.
import {key,vector,at} from '../../factors/scene.mjs';
export function pattern(values,g){
  const n=values.length;
  for(let period=1;period<=n-2;period++){
    if(!g.spend('comparisons',n))return;
    const table=Array(period).fill(null);
    let ok=true,seen=0,hits=0;
    for(let i=n-1;i>=0;i--){
      const k=i%period,v=values[i];
      if(v==null)continue;
      if(table[k]==null){table[k]=v;seen++}
      else if(v!==table[k]){ok=false;break}
      else hits++;
    }
    if(ok&&seen===period&&hits>=2)return {period,table,hits};
  }
}
export function landmark(site,scene,floor,g){
  const [l,t,r,b]=site.box;
  if(!g.spend('inspected',(r-l+1)*(b-t+1)))return;
  let best;
  for(let j=t;j<=b;j++)for(let i=l;i<=r;i++){
    if(scene.rows[j][i]===floor)continue;
    const a=scene.label([i,j]);
    if(!best||best.copies>a.copies||best.copies===a.copies&&best.area<a.area)best=a;
  }
  if(best)return {kind:best.kind,offset:vector(best.p,site.p),
    token:site.token,sites:[site.index],visible:[site.index]};
}
export function locate(x,item,scene,pose,g){
  const cells=scene.kinds.get(item.kind);
  if(!cells)return null;
  let found;
  for(const t of cells){
    const index=key(at(t.p,item.offset)),site=x.sites.get(index);
    if(!site?.open||index===pose)continue;
    const [l,y,r,b]=site.box;
    if(!g.spend('inspected',(r-l+1)*(b-y+1)))return null;
    const values=[];
    for(let j=y;j<=b;j++)for(let i=l;i<=r;i++)values.push(scene.rows[j][i]);
    if(values.join(',')!==item.token)continue;
    if(found)return null;
    found=index;
  }
  return found??null;
}
export function readTrack(x,item,current,pose,g,options){
  const previous=item.rhythm;
  const predicted=previous?.table[item.visible.length%previous.period];
  item.visible.push(current);
  // Do not equate disappearance and collection. Occlusion is a
  // tentative explanation, checked whenever the position recurs.
  if(previous&&(current===predicted||!current&&predicted===pose))return {current,predicted};
  const conflict=!!previous;
  if(conflict){
    item.reasons??=[];
    item.reasons.push({at:item.visible.length-1,predicted,current});
  }
  const values=item.visible.slice();
  // A one-step occlusion between collinear measurements permits a
  // conditional interpolation only at the observed occupant's position.
  if(!options.noOcclusion)for(let i=1;i+1<values.length;i++){
    if(values[i]||!values[i-1]||!values[i+1]||!x.records[i])continue;
    if(!g.spend('comparisons',2))return {current,conflict:true};
    const a=x.sites.get(values[i-1])?.p,b=x.sites.get(values[i+1])?.p;
    const q=x.sites.get(x.records[i].pose).p;
    if(a&&b&&a.every((u,z)=>u+b[z]===q[z]*2))values[i]=x.records[i].pose;
  }
  const rhythm=pattern(values,g);
  item.rhythm=rhythm;
  return {current,predicted,conflict,period:rhythm?.period};
}
export function future(item,depth,policy){
  const p=item.rhythm;
  if(!p)return;
  if(policy==='stationary')return item.visible.at(-1);
  const shift=policy==='lag'?1:0;
  return p.table[(item.visible.length-1+depth-shift)%p.period];
}
