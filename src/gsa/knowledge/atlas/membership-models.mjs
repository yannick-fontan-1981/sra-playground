// Physical countermodels only. The caller supplies a proposed change
// of membership. These operators never select a role, command or plan.
import { RoleDynamics, codeOf, registration } from '../../factors/role-dynamics.mjs';
import { copy, indexWorld } from '../../factors/processes.mjs';

function rivalWorld(m, role, cells) {
  // Separately indexed gates and conditions. indexWorld/configure must
  // never overwrite a relation of the incumbent hypothesis before review.
  const g=m.g;
  const gates=g.gates.map(({condition,...t})=>({...t}));
  const bySite=new Map(gates.map(t=>[t.i,t]));
  const conditions=g.conditions.flatMap((c,i)=>i===role.condition?[]:
    [{...c,plates:c.plates.slice(),linked:c.linked.map(t=>bySite.get(t.i))}]);
  const base=copy(m.state);
  base.agents.push(role.site);
  const tone=cells[role.site].center;
  const world=indexWorld({...g,base,gates,conditions,
    tones:g.tones.concat(tone),signal:g.signal===tone?undefined:g.signal,
    ...(g.areas&&{areas:new Map(g.areas)}),...(g.outlines&&{outlines:new Map(g.outlines)})});
  const rival=new RoleDynamics(world,{separate:true,calibrate:true});
  rival.surface=m.surface;
  // The demonstration of a hand-off is not evidence for discarding
  // previously isolated movement laws for the other participants.
  for (const [i,row] of m.live.entries()) {
    const keep=new Set(row.map(codeOf));
    const kept=rival.candidates[i].filter(t=>keep.has(codeOf(t)));
    if(kept.length)rival.live[i]=kept;
  }
  return rival;
}

// Re-evaluate a relation suppressed by the former role assignment.
// This is a conjecture about access, not a measured remote effect.
// Use the same sensor once on the current image. Do not reindex an
// actor, a landmark, or a moving object in order to obtain a link.
function reassess(m, released, image, menu, cells) {
  if (!menu || released.length!==1 || !cells) return;
  const {g, state:s}=m, site=released[0], signal=cells[site]?.center;
  if (signal==null || g.tones.includes(signal)) return;
  const k=registration(image,menu,undefined,{tones:g.tones,signal,goal:g.goal,cargo:g.ink});
  if (!k || k.w!==g.w || k.h!==g.h || k.floor!==g.floor ||
      k.cells.some((cell,i)=>cell.source?.[0]!==g.cells[i]?.source?.[0] ||
        cell.source?.[1]!==g.cells[i]?.source?.[1])) return;
  const link=k.conditions.find(c=>c.plates.includes(site)&&c.linked.length);
  if (!link || k.tones.length!==g.tones.length || new Set(g.tones).size!==k.tones.length ||
      g.tones.some((tone,j)=>k.base.agents[k.tones.indexOf(tone)]!==s.agents[j]) ||
      k.tones[k.base.turn]!==g.tones[s.turn]) return;
  const same=(a=[],b=[])=>a.length===b.length&&a.every(x=>b.includes(x));
  if (!same(g.sites,k.sites) || ['crates','bridges','threats','mirrors','covered'].some(key=>!same(s[key],k.base[key]))) return;
  if (g.conditions.some(c=>c.linked.length&&!k.conditions.some(d=>
      same(c.plates,d.plates)&&same(c.linked.map(t=>t.i),d.linked.map(t=>t.i))))) return;
  k.tones=g.tones.slice();
  k.base=copy(s);
  if(g.areas)k.areas=new Map(g.areas);
  if(g.outlines)k.outlines=new Map(g.outlines);
  const revised=new RoleDynamics(k,{separate:true,calibrate:true});
  revised.surface=m.surface;
  for (const [j,row] of revised.candidates.entries()) {
    const prior=new Set(m.live[j].map(codeOf)), keep=row.filter(x=>prior.has(codeOf(x)));
    if(!keep.length)return;
    revised.live[j]=keep;
  }
  revised.rebound={site,signal,targets:link.linked.map(t=>t.i),status:'conjectured'};
  return {model:revised,evidence:revised.rebound};
}

function demote(m,site) {
  const i=m.state.agents.indexOf(site);
  if (i<0 || m.state.turn===i || m.state.agents.length<=1) return;
  const g=m.g, hue=g.tones[i];
  const base=copy(m.state);
  base.agents.splice(i,1);
  if (base.turn>i) base.turn--;
  const tones=g.tones.filter((_,j)=>j!==i);
  const gates=g.gates.map(({condition,...t})=>({...t}));
  const bySite=new Map(gates.map(t=>[t.i,t]));
  const conditions=g.conditions.map(c=>({...c,plates:c.plates.slice(),linked:c.linked.map(t=>bySite.get(t.i))}));
  // A sign whose control failed is an unassigned cue. Its influence
  // must still be discovered from a change, not granted by exclusion.
  conditions.push({hue,plates:[site],linked:[],op:'all'});
  const world=indexWorld({...g,base,tones,gates,conditions,signal:g.signal??hue});
  const n=new RoleDynamics(world,{separate:true,calibrate:true});
  n.surface=m.surface;
  for (const [j,row] of n.candidates.entries()) {
    const previous=m.live[g.tones.indexOf(tones[j])],keep=new Set(previous.map(codeOf));
    const retained=row.filter(t=>keep.has(codeOf(t)));
    if (retained.length) n.live[j]=retained;
  }
  return n;
}

export {rivalWorld,demote,reassess};