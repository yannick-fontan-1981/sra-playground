// HID only. Form a conditional terrain model without colour constants, an
// action trace, or a lookup of game-specific roles.
import { simulateRoute } from './landing-simulation.mjs';

const same=(a,b)=>String(a)===String(b);
const at=(frame,[x,y])=>frame[y]?.[x];
const tile=(rows,[x,y],width)=>{
  const l=x-Math.floor(width/2), t=y-Math.floor(width/2);
  return rows.slice(t,t+width).map(r=>r.slice(l,l+width));
};
function border(box) {
  const ink=box[0][0];
  if (box.every((row,y)=>row.every((v,x)=>v===ink || (x && y && x<row.length-1 && y<box.length-1)))) return ink;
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
  const pitch=offset[0], light=at(frame,invitations[0]);
  const top=tile(frame,anchor,width)[0],floor=top[0];
  if (!top.every(v=>v===floor) || floor===light || !invitations.every(p=>at(frame,p)===light)) return;
  const cells=[], margin=Math.floor(width/2);
  for(let y=margin+(anchor[1]-margin)%pitch;y+width-margin<=frame.length;y+=pitch)
    for(let x=margin+(anchor[0]-margin)%pitch;x+width-margin<=frame[0].length;x+=pitch) {
      const point=[x,y], box=tile(frame,point,width), gate=rails(box,floor);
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

function adjacent({offset},p,q) {
  return same(p.map((n,i)=>Math.abs(n-q[i])).sort((a,b)=>a-b),offset);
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
    const changed=prev.some(v=>v===scene.floor) &&
      prev.every((v,i)=>now[i]===(v===scene.floor?scene.light:v));
    const offered=changed?true:same(prev,now)?false:null;
    return {point,expected:open,offered,verdict:offered==null?'unknown':offered===open?'supported':'revise'};
  });
  return {sites,checks,entryTested:false,switchTested:false};
}

// Only landing on a putative switch flips the mode. Collection persists
// independently of this parity. Blocked-family trials test route dependence.
export function modeRoute(scene,start,marks,goal,{blocked,allowFlip=true}={}) {
  const sites=[...new Map([...scene.sites,...marks,goal].map(p=>[String(p),p])).values()];
  const graph=new Map(sites.map(p=>[String(p),sites.filter(q=>adjacent(scene,p,q))]));
  const gates=new Map(scene.gates.map(g=>[String(g.point),g]));
  const switches=new Set(scene.switches.map(String));
  return simulateRoute({
    start:{at:start,flipped:false,remaining:marks.map(String)},
    key:s=>JSON.stringify(s),goal:s=>!s.remaining.length && same(s.at,goal),
    actions:s=>(graph.get(String(s.at))??[]).filter(p=>{
      if (s.remaining.length && same(p,goal)) return false;
      const gate=gates.get(String(p));
      return !gate || (gate.ink!==blocked && gate.open!==s.flipped);
    }),
    step:(s,p)=>({at:p,flipped:allowFlip && switches.has(String(p))?!s.flipped:s.flipped,
      remaining:s.remaining.filter(k=>k!==String(p))}),
  });
}
