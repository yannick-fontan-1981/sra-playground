// HID only. Form a conditional terrain model without colour constants, an
// action trace, or a lookup of game-specific roles.
import { simulateRoute } from './landing-simulation.mjs';
import { readPanel } from './collection-condition.mjs';

const same=(a,b)=>String(a)===String(b);
const tile=(rows,[x,y],width)=>{
  const l=x-Math.floor(width/2), t=y-Math.floor(width/2);
  return rows.slice(t,t+width).map(r=>r.slice(l,l+width));
};
function border(box) {
  const ink=box[0][0];
  if (box.every((row,y)=>row.every((v,x)=>v===ink || (x && y && x<row.length-1 && y<box.length-1)))) return ink;
}

// A foreground can touch an edge. Read the substrate from the remaining
// uniform edges, independent of the orientation of the observation.
export function edgeInk(box) {
  const sides=[box[0],box.at(-1),box.map(r=>r[0]),box.map(r=>r.at(-1))];
  const inks=new Set(sides.filter(s=>s.every(v=>v===s[0])).map(s=>s[0]));
  if (inks.size===1) return [...inks][0];
}

// Parallel rails can be positive strokes or gaps in a solid surface.
// Look at the substrate *between* the strokes, independently of their hue.
function rails(box,floor) {
  const rim=border(box), n=box.length, middle=Math.floor(n/2);
  if (rim==null || n<6) return;
  for (const rows of [box,box[0].map((_,i)=>box.map(row=>row[i]))]) {
    const stripe=rows[1][1];
    if (stripe===rim || !rows.slice(1,-1).every(row=>row[1]===stripe && row[n-2]===stripe)) continue;
    if (!rows.slice(1,-1).every(row=>row[middle]===row[middle-1]) ||
        rows[middle][middle]!==rim) continue;
    const open=rim===floor;
    return {ink:open?stripe:rim,open};
  }
}

export function gateScene(frame,{anchor,invitations,offset},width) {
  if (!anchor || !invitations?.length || !width || offset[0]<width ||
      offset[1]%offset[0]!==0) return;
  const pitch=offset[0], light=edgeInk(tile(frame,invitations[0],width));
  const floor=edgeInk(tile(frame,anchor,width));
  if (floor==null || light==null || floor===light ||
      !invitations.every(p=>edgeInk(tile(frame,p,width))===light)) return;
  const cells=[], margin=Math.floor(width/2);
  for(let y=margin+(anchor[1]-margin)%pitch;y+width-margin<=frame.length;y+=pitch)
    for(let x=margin+(anchor[0]-margin)%pitch;x+width-margin<=frame[0].length;x+=pitch) {
      const point=[x,y], box=tile(frame,point,width);
      const gate=rails(box.map(row=>row.map(v=>v===light?floor:v)),floor);
      if (same(anchor,point) || border(box)===floor || invitations.some(p=>same(p,point)) || gate)
        cells.push({point,gate,inks:new Set(box.flat())});
    }
  const gates=cells.filter(c=>c.gate);
  const families=[...Map.groupBy(gates,c=>c.gate.ink).values()];
  if (families.length!==2 || families.some(g=>g.length<2 ||
      g.some(c=>c.gate.open!==g[0].gate.open)) || families[0][0].gate.open===families[1][0].gate.open) return;
  const switches=cells.filter(c=>!c.gate && families.every(g=>c.inks.has(g[0].gate.ink))).map(c=>c.point);
  if (!switches.length) return;
  const scene={floor,light,width,offset,anchor,sites:cells.map(c=>c.point),switches,
    gates:gates.map(c=>({point:c.point,...c.gate}))};
  const probes=invitations.map(point=>({point,targets:scene.gates.filter(g=>adjacent(scene,point,g.point))}))
    .filter(p=>new Set(p.targets.map(g=>g.open)).size===2);
  return {...scene,probes,status:'hypothesis'};
}

export function readGate(frame,point,{width,light,floor}) {
  return rails(tile(frame,point,width).map(row=>row.map(v=>v===light?floor:v)),floor);
}

function adjacent({offset},p,q) {
  return same(p.map((n,i)=>Math.abs(n-q[i])).sort((a,b)=>a-b),offset);
}

// A lit substrate may surround a stable symbol. A changed symbol, a partial
// repaint or an entirely covered substrate cannot settle this comparison.
export function compareLayers(prev,now,floor,light) {
  if (floor===light || !prev.length || prev.length!==now.length) return {offered:null};
  const background=[],motif=[];
  prev.forEach((ink,i)=>(ink===floor?background:motif).push(i));
  const stable=motif.every(i=>prev[i]===now[i]);
  const lit=background.every(i=>now[i]===light);
  const unchanged=same(prev,now);
  const offered=!stable?null:unchanged?false:background.length && lit?true:null;
  return {offered,background,motif,stable};
}

export function checkProbe(scene,before,after,click) {
  const probe=scene.probes.find(p=>same(p.point,click));
  if (!probe) return;
  const box=(rows,p)=>tile(rows,p,scene.width).flat();
  const signature=box(before,scene.anchor);
  if (!same(signature,box(after,click)) || same(signature,box(after,scene.anchor))) return;
  const sites=scene.sites.filter(p=>border(tile(after,p,scene.width))===scene.light);
  const checks=probe.targets.map(({point,open})=>{
    const prev=box(before,point), now=box(after,point);
    const layers=compareLayers(prev,now,scene.floor,scene.light);
    const {offered}=layers;
    return {point,expected:open,layers,offered,verdict:offered==null?'unknown':offered===open?'supported':'revise'};
  });
  return {sites,checks,entryTested:false,switchTested:false};
}

// A sprite can obscure part of a gate. Track its foreground from the opening,
// then read other gates independently. An intermediate animation is not a landing.
export function reviewGateLanding(scene,opening,before,after,origin,target) {
  const {floor,light,width}=scene;
  const box=(frame,p)=>tile(frame,p,width).flat().map(v=>v===light?floor:v);
  const actor=box(opening,scene.anchor);
  const mask=actor.flatMap((v,i)=>v!==floor?[i]:[]);
  const matches=(frame,p)=>{
    const pixels=box(frame,p);
    return mask.every(i=>actor[i]===pixels[i]);
  };
  if (!mask.length || same(origin,target) || !matches(before,origin) || matches(before,target) ||
      matches(after,origin) || !matches(after,target)) return {arrival:'unresolved'};
  const remote=scene.gates.filter(g=>!same(g.point,target) && !same(g.point,origin));
  const read=(frame,p)=>rails(tile(frame,p,width).map(row=>row.map(v=>v===light?floor:v)),floor);
  const gates=remote.map(({point,ink})=>{
    const a=read(before,point), b=read(after,point);
    return {point,ink,wasOpen:a?.ink===ink?a.open:null,open:b?.ink===ink?b.open:null};
  });
  const changes=gates.map(g=>g.wasOpen==null || g.open==null ? null : g.wasOpen!==g.open);
  const switchContact=scene.switches.some(p=>same(p,target));
  const complete=new Set(remote.map(g=>g.ink)).size===2 && !changes.includes(null);
  const flipped=complete && changes.every(v=>v===changes[0]) ? changes[0] : null;
  return {arrival:'supported',switchContact,flipped,gates,
    verdict:flipped===null?'unknown':flipped===switchContact?'supported':'revise'};
}

// Compare the same sites, not just totals. A missing or ambiguous reading
// cannot rule out a rival. Failure of a shared prediction challenges both.
export function contrastForecasts(first,second,observations) {
  const a=new Set(first.map(String)), b=new Set(second.map(String));
  const points=new Map([...first,...second,...observations.map(o=>o.point)].map(p=>[String(p),p]));
  const readings=Map.groupBy(observations,o=>String(o.point));
  const shared=[],different=[];
  for (const [id,point] of points) {
    const rows=readings.get(id);
    const observed=rows?.length===1 && typeof rows[0].offered==='boolean'?rows[0].offered:null;
    const row={point,first:a.has(id),second:b.has(id),observed};
    (row.first===row.second?shared:different).push(row);
  }
  const rows=[...shared,...different];
  const fits=key=>rows.every(r=>r[key]===r.observed);
  const verdict=rows.some(r=>r.observed===null)?'unknown':
    !fits('first') && !fits('second')?'neither':!different.length?'indistinguishable':
      fits('first')?'first':'second';
  return {shared,different,verdict};
}

// A geometric neighbour may be unmarked, and a marked site need not have
// been entered yet. Effects are reviewed only for the attempted landing.
function readInvitation({width,light,floor},opening,frame,point) {
  const box=tile(frame,point,width);
  if (border(box)===light) return true;
  if (!box.some(row=>row.includes(light))) return false;
  // A large symbol can touch the rim. Require every exposed pixel of
  // the original floor to change, with the entire symbol left intact.
  const base=tile(opening,point,width).flat().map(v=>v===light?floor:v);
  return compareLayers(base,box.flat(),floor,light).offered;
}

export function accessReview(scene,collection,opening,before,after,origin,target,priorForecasts,priorVisit) {
  const landing=reviewGateLanding(scene,opening,before,after,origin,target);
  const attempted={point:target,inRange:adjacent(scene,origin,target),
    offered:readInvitation(scene,opening,before,target),landing};
  if (landing.arrival!=='supported') return {attempted};
  const review=inspectAccess(scene,collection,opening,after,target);
  if (priorVisit) {
    const earlier=inspectAccess(scene,collection,opening,priorVisit.frame,target);
    review.revisit={step:priorVisit.step,...compareViewpoints(earlier,review)};
  }
  if (landing.switchContact && attempted.offered) {
    const candidates=priorForecasts??inspectAccess(scene,collection,opening,before,origin).forecasts;
    const forecast=candidates?.find(f=>same(f.point,target));
    if (forecast) {
      const comparison=contrastForecasts(forecast.ifSwitched,forecast.ifUnchanged,review.sites);
      const expected={first:true,second:false}[comparison.verdict];
      const agreement=expected==null || landing.flipped==null?'unresolved':
        expected===landing.flipped?'consistent':'conflict';
      review.comparison={...comparison,first:'switch',second:'no-switch',agreement,
        source:priorForecasts?'recorded':'reconstructed-from-before'};
    }
  }
  return {attempted,...review};
}

// Pair the same position across time. Absent readings stay unknown. Extra
// changes in the panel or terrain prevent attributing the difference to one cause.
export function compareViewpoints(earlier,current) {
  const byPoint=v=>new Map(v.sites.map(s=>[String(s.point),s.offered]));
  const a=byPoint(earlier), b=byPoint(current);
  const result={gained:[],lost:[],retained:[],unknown:[],
    modes:[earlier.flipped,current.flipped],panels:[earlier.panel,current.panel]};
  for (const id of new Set([...a.keys(),...b.keys()])) {
    const was=a.get(id), now=b.get(id);
    const point=id.split(',').map(Number);
    if (was==null || now==null) result.unknown.push(point);
    else if (was!==now) result[now?'gained':'lost'].push(point);
    else if (now) result.retained.push(point);
  }
  return result;
}

// A small contrasting mark may point to the adjacent family. Mask covered
// controls and require agreement of independent locations before pooling.
export function distributedIndicators(scene,frame,occupied) {
  const families=new Set(scene.gates.map(g=>g.ink));
  const readings=[];
  for (const point of scene.switches) {
    if (same(point,occupied)) continue;
    const box=tile(frame,point,scene.width);
    const pixels=box.flat();
    const candidates=[];
    for (const [i,v] of pixels.entries()) {
      if (families.has(v) || v===scene.floor || v===scene.light || pixels.indexOf(v)!==pixels.lastIndexOf(v)) continue;
      const y=Math.floor(i/scene.width), x=i%scene.width;
      const near=[box[y-1]?.[x],box[y+1]?.[x],box[y][x-1],box[y][x+1]].filter(c=>families.has(c));
      if (near.length>=2 && new Set(near).size===1) candidates.push({offset:[x,y],family:near[0],ink:v});
    }
    readings.push({point,marker:candidates.length===1?candidates[0]:null});
  }
  const first=readings[0]?.marker;
  const consensus=readings.length>=2 && first && readings.every(r=>
    r.marker?.family===first.family && r.marker.ink===first.ink);
  return {readings,consensus:consensus?first.family:null};
}

function inspectAccess(scene,collection,opening,after,target) {
  const {width,light,floor}=scene;
  const panel=readPanel(opening,after,collection);
  const {marks,goal}=collection;
  const known=new Map([...scene.sites,...marks,goal].map(p=>[String(p),p]));
  const sites=[...known.values()].map(point=>({
    point,inRange:adjacent(scene,target,point),offered:readInvitation(scene,opening,after,point),
    role:same(point,goal)?'goal':scene.switches.some(p=>same(p,point))?'switch':
      scene.gates.some(g=>same(g.point,point))?'gate':marks.some(p=>same(p,point))?'mark':'site'
  })).filter(s=>s.inRange || s.offered!==false);
  // Read the mode from the current visible rails, independently of the
  // attempted action. Do not use an obscured gate to infer its own state.
  const remote=scene.gates.filter(g=>!same(g.point,target));
  const states=remote.map(g=>{
    const box=tile(after,g.point,width).map(row=>row.map(v=>v===light?floor:v));
    const current=rails(box,floor);
    return current?.ink===g.ink ? current.open!==g.open : null;
  });
  const flipped=new Set(remote.map(g=>g.ink)).size===2 && states.every(v=>v===states[0])?states[0]:null;
  const review={panel,sites,flipped,indicators:distributedIndicators(scene,after,target)};
  if (flipped==null || panel.slots.includes('unknown') || marks.length!==1) return review;
  const remaining=panel.slots.includes('empty')?marks.map(String):[];
  const actions=modeActions(scene,marks,goal);
  review.forecasts=sites.filter(s=>s.inRange && s.offered && s.role==='switch').map(({point})=>{
    const next=actions({at:point,remaining,flipped:!flipped});
    const unchanged=actions({at:point,remaining,flipped});
    return {point,ifSwitched:next,ifUnchanged:unchanged};
  });
  return review;
}

function modeActions(scene,marks,goal,blocked) {
  const sites=[...new Map([...scene.sites,...marks,goal].map(p=>[String(p),p])).values()];
  const graph=new Map(sites.map(p=>[String(p),sites.filter(q=>adjacent(scene,p,q))]));
  const gates=new Map(scene.gates.map(g=>[String(g.point),g]));
  return s=>(graph.get(String(s.at))??[]).filter(p=>{
    if (s.remaining.length && same(p,goal)) return false;
    const gate=gates.get(String(p));
    return !gate || (gate.ink!==blocked && gate.open!==s.flipped);
  });
}

// Only landing on a putative switch flips the mode. Collection persists
// independently of this parity. Blocked-family trials test route dependence.
export function modeRoute(scene,start,marks,goal,{blocked,allowFlip=true,flipped=false}={}) {
  const switches=new Set(scene.switches.map(String));
  return simulateRoute({
    start:{at:start,flipped,remaining:marks.map(String)},
    key:s=>JSON.stringify(s),goal:s=>!s.remaining.length && same(s.at,goal),
    actions:modeActions(scene,marks,goal,blocked),
    step:(s,p)=>({at:p,flipped:allowFlip && switches.has(String(p))?!s.flipped:s.flipped,
      remaining:s.remaining.filter(k=>k!==String(p))}),
  });
}

// Compare from the same state. Losing every route in a bounded model is
// meaningful only when the baseline succeeds and the search finishes.
export function familyDependence(scene,start,marks,goal) {
  const baseline=modeRoute(scene,start,marks,goal);
  const exclusions=[...new Set(scene.gates.map(g=>g.ink))].map(blocked=>{
    const route=modeRoute(scene,start,marks,goal,{blocked});
    const status=baseline.status!=='projected' || route.status==='limit' ||
      scene.gates.some(g=>g.ink===blocked && same(g.point,start)) ? 'unknown' :
      route.status==='projected'?'alternative-found':'required-in-model';
    return {blocked,route,status};
  });
  return {baseline,exclusions};
}
