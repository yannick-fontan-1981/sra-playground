// The part used to locate a body is also subject to loss of contour.
// Compare the exposure of the *already bound* parts before the step.
// Changing the point of reference must preserve the occupied envelope.
import {at,vector,unit,contains,key,move} from '../../factors/scene.mjs';
import {aperture,coincide,translate,feature} from './effect-observation.mjs';
import {materialize} from './continuity-window.mjs';
import {generation} from './generation.mjs';

function danger(piece,h,x,scene,menu,g){
  const threats=[];
  for(const d of menu){
    if(!move(d))continue;
    const to=key(at(x.pose,unit[d],h.pitch));
    if(!x.sites.has(to)||x.blocked.has(key(x.pose)+'/'+d))continue;
    const box=translate(h.box,unit[d],h.pitch);
    if(!g.spend('comparisons',piece.area*4+4))return;
    if(piece.mask.some(([a,b])=>{
      const p=at([piece.x+a,piece.y+b],unit[d],h.pitch);
      return unit.slice(1,5).some(v=>{
        const q=at(p,v);
        return !contains(box,q)&&!contains(h.box,q)&&scene.rows[q[1]]?.[q[0]]===piece.color;
      });
    }))threats.push(d);
  }
  return threats;
}
export function chooseAnchor(x,response,scene,menu,cost,options){
  const h=response?.law;
  if(!x.interventions||(!x.bar?.segmented&&!x.interventions.ready)||
    !h?.coherence?.length||h.mode!=='move'||h.layers||h.borrowed||
    options.passive||options.unlinked||!options.shiftWitness)return;
  const g=generation(cost,'anchor-through-possible-contact');
  if(!g.spend('inspected',h.parts*3))return;
  const candidates=[h.focus,...h.coherence.map(t=>({kind:t.kind,at:at(h.focus.at,t.offset)}))];
  let current,best;
  const group=[];
  for(const c of candidates){
    const q=scene.kinds.get(c.kind);
    if(q?.length!==1||!coincide(q[0].p,c.at))return;
    const t=feature(q[0]),risk=danger(q[0],h,x,scene,menu,g);
    if(!risk)return;
    group.push(t);
    if(!current){
      current={t,risk};
      if(!risk.length)return;
    }
    if(!best||best.risk.length>risk.length)best={t,risk};
  }
  if(!best||current.risk.length<=best.risk.length)return;
  const t=best.t;
  const parts=materialize([t,...group.filter(u=>u!==t)],t,scene,g);
  if(!parts||!g.spend('links',h.seen.length+h.blocked.length+group.length+4,1))return;
  const delta=vector(h.focus.at,t.at),shift=p=>at(p,delta),from=h.focus.at;
  h.mark=h.focus=t;
  h.coherence=parts;
  h.from=shift(h.from);
  h.seen=h.seen.map(shift);
  h.blocked=h.blocked.map(v=>({...v,from:shift(v.from)}));
  h.route=null;
  x.actor=t.kind;x.offset=vector(t.at,x.pose);
  const extent=[t.box[2]-t.box[0]+1,t.box[3]-t.box[1]+1];
  const reading={at:t.point,center:t.at,box:t.box,area:t.area,extent,unique:true,
    equals:t.equivalents,peers:t.copies,prominence:1};
  response.report={...response.report,sites:[reading],location:t.at,extent,
    previous:h.from,witness:{...response.report.witness,sites:h.seen}};
  return {from,to:t.at,initial:current.risk,revised:best.risk,parts:group.length,work:g.stats};
}

// A comparison may outlive the tracker that supplied its first anchor.
// Bind a template to the measured assembly while all members are visible.
// It is usable only for a translated observation with two-sided evidence.
export function retain(x,h,scene,g,options){
  if(!x.interventions||options.noFootprint||!h.coherence?.length)return;
  const parts=[];
  for(const t of [h.focus,...h.coherence.map(t=>({kind:t.kind,at:at(h.focus.at,t.offset)}))]){
    const matches=scene.kinds.get(t.kind);
    if(matches?.length!==1||!coincide(matches[0].p,t.at))return;
    const part=matches[0];
    if(!g.spend('formed',part.area*2))return;
    const points=part.mask.map(([i,j])=>vector(x.pose,[part.x+i,part.y+j]));
    parts.push({ink:part.color,points});
  }
  x.interventions.parts=parts;
}

export function recoverPosition(x,before,after,expected,g){
  const group=x.interventions?.parts;
  if(!group||!x.sites.has(key(expected)))return;
  const witnesses=[];
  for(const {ink,points}of group){
    if(!g.spend('comparisons',4*points.length))return;
    let entered=0,left=0;
    for(const point of points){
      const [x0,y0]=at(x.pose,point),[x1,y1]=at(expected,point);
      if(before.rows[y0]?.[x0]!==ink||after.rows[y1]?.[x1]!==ink)return;
      if(after.rows[y0]?.[x0]!==ink)left++;
      if(before.rows[y1]?.[x1]!==ink)entered++;
    }
    if(!entered||!left)return;
    witnesses.push({size:points.length,entered,left});
  }
  return witnesses;
}

// A boundary can be absent at the origin as well as at the destination.
// Reconstruct an adjacent part backwards from its now visible support.
export function restoreExtent(response,before,after,cost,options){
  const h=response?.law;
  if(!before||!after||!h||h.mode!=='move'||h.parts!==1||h.layers||!h.from||
    !h.focus||h.floor==null||h.observations!==1||options.unlinked||
    options.passive||options.noBackwards)return;
  const root=after.label(h.focus.point);
  if(!root||root.copies!==1||root.kind!==h.focus.kind)return;
  const g=generation(cost,'infer-prior-occlusion');
  const back=vector(h.focus.at,h.from);
  const parts=[h.focus],cases=[];
  if(!g.spend('inspected',root.neighbors.size))return;
  for(const index of root.neighbors){
    const v=after.all[index];
    if(!v?.bounded||v.copies!==1||v.color===h.floor||v.a>h.pitch||v.b>h.pitch)continue;
    if(!g.spend('comparisons',v.area*4,1))return;
    let occupied=0,entered=0,left=0;
    for(const [i,j]of v.mask){
      const x=i+v.x,y=j+v.y,[u,z]=at([x,y],back);
      if(before.rows[z]?.[u]===v.color)occupied++;
      if(before.rows[y]?.[x]!==v.color)entered++;
      if(after.rows[z]?.[u]!==v.color)left++;
    }
    if(occupied!==v.area||!entered||!left)continue;
    const origin=before.label(at(v.point,back));
    if(!origin||origin.area<=v.area)continue;
    cases.push({size:v.area,occupied,entered,left,source:origin.area});
    parts.push(feature(v));
  }
  if(parts.length===1)return;
  const box=aperture(parts);
  if(box[2]-box[0]>=h.pitch||box[3]-box[1]>=h.pitch)return;
  const coherence=materialize(parts,h.focus,after,g);
  if(!coherence)return;
  const previous=h.box;
  h.box=h.template=box;h.parts=parts.length;h.coherence=coherence;
  response.report={...response.report,witness:{...response.report.witness,frame:box,parts:parts.length}};
  return {previous,box,cases,work:g.stats};
}
