import { geometricComponents } from '../../src/logos-engine/v6-native-observer.ts';
import { landingGraph, landingEvidence } from '../../src/gsa/landing-hypotheses.mjs';
import { digest } from './episode.mjs';
import { projectLandings, assessRedistribution, forecastRecord, resourceScenario } from '../../src/gsa/landing-simulation.mjs';

const point = ({bbox:[l,t,r,b]}) => [Math.ceil((l+r)/2),Math.ceil((t+b)/2)];
const samePoint = (a,b) => a[0]===b[0] && a[1]===b[1];
const extent = ({bbox:[l,t,r,b]}) => [r-l+1,b-t+1].join('/');
function inset(p,parts) {
  const [l,t,r,b]=p.bbox;
  return !p.rectangular && parts.some(({bbox:[x,y,u,v]})=>
    x>l && y>t && u<r && v<b && x+u===l+r && y+v===t+b);
}
// A marked site may carry a centered symbol. Require the same outer
// dimensions, a complete rim and the same ink as other invitations.
function invitation(p,parts) {
  if (p.rectangular) return true;
  if (!inset(p,parts)) return false;
  const [l,t,r,b]=p.bbox;
  return p.mask.filter(([x,y])=>!x || !y || x===r-l || y===b-t).length===2*(r-l+b-t);
}

// Candidate grid sites are groups of solid components of like size and ink.
// Inset components of the same extent provide possible anchors. No label,
// click, game name, chosen plan, or future image enters this calculation.
export function geometry(rows,tick) {
  const parts = geometricComponents(rows);
  const results = [];
  for (const [size,peers] of Map.groupBy(parts,extent)) {
    const anchors = peers.filter(p=>!p.rectangular).map(p=>({id:p.id,point:point(p)}));
    if (!anchors.length) continue;
    const groups = [...Map.groupBy(peers.filter(p=>invitation(p,parts)),p=>p.color).values()]
      .filter(group=>group.some(p=>p.rectangular)).map(group=>group.map(p=>({id:'site/'+p.id,point:point(p)})));
    const graph = landingGraph({frame:digest(JSON.stringify(rows)),tick,anchors,groups});
    for (const h of graph.models) {
      const position = role=>graph.nodes.get(h.bindings[role]).properties.point;
      results.push({size,anchor:position('cursor'),site:position('destination'),
        offset:h.evidence[1].step, status:h.status,expects:h.expects,alternative:h.alternative});
    }
  }
  return results;
}

// Only project a board with an unambiguous anchor and an inset goal candidate.
export function projection(rows,tick) {
  const candidates=geometry(rows,tick);
  if (!candidates.length) return;
  const {anchor,offset,size}=candidates[0];
  if (candidates.some(h=>h.size!==size || !samePoint(h.anchor,anchor) || !samePoint(h.offset,offset))) return;
  const parts=geometricComponents(rows);
  const peers=parts.filter(p=>extent(p)===size);
  const actor=peers.find(p=>samePoint(point(p),anchor));
  const goals=peers.filter(p=>p!==actor && inset(p,parts));
  if (goals.length!==1) return;
  const sites=peers.filter(p=>p.rectangular && p.color===actor.color).map(point);
  return projectLandings({anchor,goal:point(goals[0]),sites,lit:candidates.map(h=>h.site),offset});
}

// Resolve only the clicked edge, after disclosure. A visually identical
// replacement remains possible, so the result describes the signature.
export function compareLanding(before,after) {
  const click = /^ACTION6:(\d+),(\d+)$/.exec(before.command);
  if (!click || before.level!==after.level) return [];
  const destination = click.slice(1).map(Number);
  const signature = p=>JSON.stringify([p.color,p.mask]);
  const parts = rows=>geometricComponents(rows).filter(p=>!p.rectangular);
  const initial = parts(before.frame), final = parts(after.frame);
  const start = Map.groupBy(initial,signature), end = Map.groupBy(final,signature);
  const unique = p=>start.get(signature(p)).length===1 && end.get(signature(p))?.length===1;
  const now = p=>point(end.get(signature(p))[0]);
  const referenceStable = initial.some(p=>unique(p) && samePoint(point(p),now(p)));
  const candidates = geometry(before.frame,Number(before.ticket.split('/')[1]));
  return candidates.filter(h=>samePoint(h.site,destination)).map(({anchor:origin})=>{
    const actor = initial.find(p=>samePoint(point(p),origin));
    const identified = actor && unique(actor);
    return {origin,destination,...landingEvidence({origin,destination,referenceStable,
      departed:identified && !samePoint(now(actor),origin),
      arrived:identified && samePoint(now(actor),destination)})};
  });
}

// Search the entire stable display. Preserve remote changes even when no bar
// explains them. Width and height are observations, never action counts.
export function indirectChanges(rows,next,local=[]) {
  if (rows.length!==next.length || rows.some((r,y)=>r.length!==next[y].length)) return;
  const parts=geometricComponents(rows), later=geometricComponents(next);
  const ignored=new Set(local.map(p=>p.join()));
  const changed=rows.map((r,y)=>r.map((ink,x)=>Number(ink!==next[y][x])));
  for (const part of [...parts,...later]) {
    if (!ignored.has(point(part).join())) continue;
    const [x,y]=part.bbox;
    for (const [dx,dy] of part.mask) changed[y+dy][x+dx]=0;
  }
  const regions=geometricComponents(changed).filter(p=>p.color===1).map(p=>p.bbox);
  const bars=[];
  for (const p of parts) {
    if (!p.rectangular || ignored.has(point(p).join())) continue;
    const [l,t,r,b]=p.bbox;
    const horizontal=r-l>b-t;
    const length=([x,y,u,v])=>horizontal?u-x+1:v-y+1;
    const width=horizontal?b-t+1:r-l+1;
    if (length(p.bbox)<3*width) continue;
    const matches=later.filter(q=>{
      if (q.color!==p.color || !q.rectangular) return false;
      const [x,y,u,v]=q.bbox;
      return horizontal ? y===t && v===b && (x===l || u===r) :
        x===l && u===r && (y===t || v===b);
    });
    if (matches.length!==1) continue;
    const from=length(p.bbox),to=length(matches[0].bbox);
    const [x,y]=matches[0].bbox;
    const fixedEdge=horizontal ? (x===l?'left/'+l:'right/'+r) : (y===t?'top/'+t:'bottom/'+b);
    const track=[p.color,fixedEdge,horizontal?t:l,width].join('/');
    if (from!==to) bars.push({box:p.bbox,track,from,to,delta:to-from,
      unit:'pixels',resourcePerCommand:null,interpretation:'possible indicator'});
  }
  return {regions,bars};
}

export function reviewTransition(before,after) {
  if (before.level!==after.level) return {status:'level change'};
  const tick=Number(before.ticket.split('/')[1]);
  const plan=projection(before.frame,tick);
  const evidence=compareLanding(before,after);
  const motion=evidence.length===1 ? evidence[0] : null;
  // Read the marked group independently of the displacement law under test.
  // Unexpected sites must not be discarded by a geometric match.
  const mark=motion && geometricComponents(before.frame).find(p=>p.rectangular &&
    samePoint(point(p),motion.destination));
  const final=geometricComponents(after.frame);
  const sites=mark ? final.filter(p=>invitation(p,final) &&
    p.color===mark.color && extent(p)===extent(mark)).map(point) : [];
  const local=plan && motion?.observedOffset ? [plan.anchor,motion.destination,
    ...plan.choices.map(c=>c.site),...sites] : [];
  return {evidence,redistribution:plan && assessRedistribution(plan,motion,sites),
    indirect:indirectChanges(before.frame,after.frame,local)};
}

export function reviewPrefix(boards) {
  const current=boards.at(-1);
  const plan=projection(current.frame,current.step);
  if (!plan || boards.length<2) return;
  const reviews=boards.slice(1).map((b,i)=>reviewTransition(boards[i],b));
  return {geometry:forecastRecord(reviews),resource:resourceScenario(reviews,plan.route.path?.length)};
}
