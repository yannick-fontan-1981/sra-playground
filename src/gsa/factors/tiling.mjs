// Recover a grid from an observed stride without fixing its origin.
// Prefer cuts that leave bounded silhouettes intact. A cut may still
// be ambiguous; preserve the margin against the next best phase.
import {by,key,contains,midpoint} from './scene.mjs';
import {phaseSignals,separate} from './phase.mjs';
export function cutCosts(s,d,stride){
  const fit=Array(stride).fill(0);
  for(const t of s.objects){
    if(t.scale>stride)continue;
    const begin=t.bbox[d],end=t.bbox[d+2];
    for(let i=begin+1;i<=end;i++)fit[i%stride]+=t.area;
  }
  return fit;
}
export function axis(s,d,stride){
  const fit=cutCosts(s,d,stride);
  const candidates=fit.map((penalty,offset)=>({penalty,offset})).sort((a,b)=>a.penalty-b.penalty);
  const regular={...candidates[0],margin:candidates[1].penalty-candidates[0].penalty};
  if(!s.phaseModel||regular.margin)return regular;
  const offsets=candidates.filter(t=>t.penalty===regular.penalty).map(t=>t.offset);
  const masks=phaseSignals(s,d,stride);
  const proof=separate(offsets,masks,s.phaseModel);
  if(proof.selected==null)return regular;
  return {...regular,offset:proof.selected,registration:proof};
}
const pattern=lines=>lines.map(a=>a.join('.')).join('/');
export function extract(rows,x,y,stride){
  const lines=[];
  for(let i=0;i<stride;i++)lines.push(rows[y+i].slice(x,x+stride));
  return {lines,code:pattern(lines)};
}
export function tiles(s,stride,phase){
  if(!Number.isInteger(stride)||stride<2||stride*3>Math.min(s.h,s.w))return;
  const estimates=phase?undefined:[axis(s,0,stride),axis(s,1,stride)];
  const inferred=phase??estimates.map(x=>x.offset);
  const audit=s.gridAudit?.origins;
  // Intervene only on automatic alignment. Other readers can still pass
  // independent origins. Keep the fit margins for the confidence control.
  if(!phase&&audit){
    audit.fitted++;
    if(inferred.some(Boolean))audit.nonzero++;
  }
  const [a,b]=!phase&&audit?.staticOff?[0,0]:inferred;
  const cells=[],locations=new Map(),at=p=>locations.get(key(p));
  const hit=([x,y])=>at([Math.floor((x-a)/stride),Math.floor((y-b)/stride)]);
  for(let y=b;y+stride<=s.h;y+=stride)for(let x=a;x+stride<=s.w;x+=stride){
    const p=[(x-a)/stride,(y-b)/stride],bbox=[x,y,x+stride-1,y+stride-1];
    const cell={p,x,y,bbox,source:midpoint(bbox),...extract(s.rows,x,y,stride)};
    cells.push(cell);locations.set(key(p),cell);
  }
  const classes=by(cells,t=>t.code);
  for(const x of cells)x.copies=classes.get(x.code).length;
  return {cells,classes,at,hit,stride,phase:[a,b],estimates};
}
export function inner(lines){
  if(lines.length<=2)return;
  const core=lines.slice(1,-1).map(line=>line.slice(1,-1));
  const n=lines.length-1,perimeter=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
    if(!i||!j||i===n||j===n)perimeter.push({tone:lines[j][i],x:i,y:j});
  }
  const groups=by(perimeter,t=>t.tone);
  const [hue,group]=[...groups].sort((a,b)=>b[1].length-a[1].length)[0];
  const spots=perimeter.filter(t=>t.tone!==hue);
  let vector;
  if(spots.length){
    const u=spots.reduce((s,p)=>s+p.x*2-n,0),v=spots.reduce((s,p)=>s+p.y*2-n,0);
    if(Math.abs(u)!==Math.abs(v))vector=Math.abs(u)>Math.abs(v)?[Math.sign(u),0]:[0,Math.sign(v)];
  }
  return {form:pattern(core),colors:[...new Set(core.flat())],hue,spots,vector,
    coverage:group.length/perimeter.length};
}
export function domain(map,anchor){
  const support=map.hit(anchor);
  if(!support||support.copies<4)return;
  const floor=map.classes.get(support.code);
  const bounds=[0,1].map(i=>Math.min(...floor.map(t=>t.p[i]))).concat(
    [0,1].map(i=>Math.max(...floor.map(t=>t.p[i]))));
  if(bounds[0]===bounds[2]||bounds[1]===bounds[3])return;
  const cells=map.cells.filter(t=>contains(bounds,t.p));
  const material=by(cells,t=>t.code);
  return {bounds,floor,material,cells,plain:support.code};
}
// A displacement reveals a possible ordinary support at the old position.
// Compare all phase offsets. Symmetry is resolved by the replication of
// that public sample, then by compactness and preservation of boundaries.
export function frameByDeparture(scene,stride,from,to){
  if(!Number.isInteger(stride)||stride<2||stride*3>Math.min(scene.h,scene.w))return;
  const raw=tiles(scene,stride),audit=scene.gridAudit?.origins;
  if(audit)audit.attempts++;
  let best;
  for(let i=0;i<stride;i++)for(let j=0;j<stride;j++){
    // In the control, test the very same exposed support and domain
    // conditions, but only at the previously proposed static origin.
    if(audit?.motionOff&&(i!==raw.phase[0]||j!==raw.phase[1]))continue;
    const g=tiles(scene,stride,[i,j]),old=g.hit(from),now=g.hit(to);
    if(!old||!now||now.code===old.code||old.copies<4)continue;
    const board=domain(g,from);
    if(!board)continue;
    const faithful=+(i===raw.phase[0]) + +(j===raw.phase[1]);
    if(!best||old.copies>best.copies||old.copies===best.copies&&(
      g.classes.size<best.map.classes.size||g.classes.size===best.map.classes.size&&faithful>best.faithful))
      best={map:g,board,copies:old.copies,faithful};
  }
  if(best&&audit){
    audit.possible++;
    if(best.faithful<2)audit.refined++;
  }
  return best;
}
// External renditions have their own phase and spacing. Match their
// internal pattern, not the frame colour (which can encode progress).
export function renditions(scene,map,board,known){
  const [x,y,u,v]=board.bounds,[a,b]=map.phase,n=map.stride;
  const left=a+x*n,top=b+y*n,right=a+(u+1)*n,bottom=b+(v+1)*n;
  const matches=[];
  for(let j=0;j<=scene.h-n;j++)for(let i=0;i<=scene.w-n;i++){
    if(i+n>left&&i<right&&j+n>top&&j<bottom)continue;
    const tone=scene.rows[j][i];
    if(scene.rows[j][i+n-1]!==tone||scene.rows[j+n-1][i]!==tone||scene.rows[j+n-1][i+n-1]!==tone)continue;
    let consistent=true;
    for(let d=1;d<n-1;d++)if([scene.rows[j][i+d],scene.rows[j+n-1][i+d],
      scene.rows[j+d][i],scene.rows[j+d][i+n-1]].some(t=>t!==tone)){consistent=false;break}
    if(!consistent)continue;
    const form=pattern(scene.rows.slice(j+1,j+n-1).map(r=>r.slice(i+1,i+n-1)));
    if(known.has(form))matches.push({x:i,y:j,tone,form});
  }
  return matches;
}
// Represent the sample at the location of its carrier. A close geometric
// component is only used to describe a tile; identity belongs to the site.
export function materialize(scene,map,board,actor){
  const occupants=new Map();
  for(const t of scene.objects){
    if(t.scale>map.stride)continue;
    const sample=map.hit(t.p);
    if(!sample)continue;
    if((occupants.get(sample)?.area??0)<t.area)occupants.set(sample,t);
  }
  const territory=board.cells;
  const zones=[];
  for(const [i,sample] of territory.entries()){
    const v=inner(sample.lines);
    if(!v)return;
    const occupied=contains(sample.bbox,actor.p);
    const normal=sample.code===board.plain;
    const t=occupied?actor:occupants.get(sample)??scene.label(sample.source);
    if(!t)continue;
    const item={...sample,id:i,t,base:v.hue,plain:normal,occupied,core:v,
      label:v.form,code:sample.code,inks:v.colors,pattern:normal?'':sample.code,parts:[]};
    // A difference in the border may communicate direction. Keep the
    // content while treating the border as a separate possible cue.
    if(!normal&&v.coverage>.5&&v.spots.length)item.pattern='inner/'+v.form;
    zones.push(item);
  }
  const lookup=new Map(zones.map(x=>[key(x.p),x]));
  const all=by(zones,x=>x.pattern);
  const ground=zones.filter(t=>t.plain);
  const byHue=by(zones,x=>x.base);
  for(const x of zones){
    x.group=byHue.get(x.base);x.peers=all.get(x.pattern);
    x.contrast=x.base!==ground[0]?.base;
    x.belief={point:.5,shift:x.t.ranks?.responded??.5,source:x.t.ranks?.translated??.5,
      destination:x.t.ranks?.reached??.5};
  }
  const location=zones.find(x=>x.occupied);
  if(!location||!ground.length)return;
  const area={cells:zones,byPattern:all,base:ground[0].base,byHue,
    hit:p=>lookup.get(key(map.hit(p)?.p??[-1,-1])),get:p=>lookup.get(key(p))};
  return {area,location};
}
export function correspondences(frame,scene,area){
  const known=by(area.cells.filter(t=>!t.plain&&!t.occupied),x=>x.label);
  const matches=by(renditions(scene,frame.map,frame.board,known),v=>v.form);
  const associations=[];
  for(const [form,items] of known){
    const signs=matches.get(form);
    if(!signs||signs.length!==items.length)continue;
    // A homogeneous expanse cannot act as a list of indicators.
    const credible=signs.filter(v=>!items[0].core.colors.includes(v.tone));
    if(credible.length===items.length)associations.push({form,items,signs});
  }
  return associations;
}
